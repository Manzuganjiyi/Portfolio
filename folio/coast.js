/* View distance is measured in work, not in slides.
   A section owns its original DOM, including while moving. Nothing paints
   a second, unclickable copy of the work on top of the reading surface. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,dom,stage,items,quiet,pad}=F;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const series=[...items,{id:'contact'}];
// First number = room for the actual activity; second = distance to the
// adjoining work. One continuous coordinate, reversible down to the pixel.
const span={report:[.91,.43],editorial:[.58,.45],posters:[0,.43],
 video:[1.31,.45],bili:[1.36,.43],story:[1.68,.41],mv:[1.26,.43],film:[1.18,.40],class:[.84,.43],center:[.46,.41],activities:[.54,.43],
 emotion:[.54,.39],product:[.78,.46],game:[1.88,.45],music:[.18,.44],contact:[0,0]};
let startAt=0;
const track=series.map(({id},i)=>{
 const [range,gap]=span[id],a=startAt,b=a+range;startAt=b+gap;
 return {id,i,a,b,gap,range}
});
const end=track.at(-1).a,at=id=>track.find(s=>s.id===id);
const locate=x=>{
 for(const s of track){
  if(x<=s.b+.000001||s.i===track.length-1)return {l:s,r:s,near:s,k:0};
  const r=track[s.i+1];
  if(x<r.a){const k=(x-s.b)/s.gap;return {l:s,r,near:k<.5?s:r,k}}
 }
};
const bound=(v,a=0,b=1)=>clamp(v,a,b);
const measure=(entry,value)=>entry.range?clamp((value-entry.a)/entry.range):0;
const leadPrints={report:['image-00','voice-1'],editorial:['moon','voice-1','ttc-book-a4'],posters:['ttc-final-roadshow'],mv:['image27','image26','image25'],film:['image33','image34'],product:['tide']};
const marks=['M20 63 42 17 64 63ZM23 48h38','M30 13a24 24 0 1 0 25 39A27 27 0 0 1 30 13Z','M42 10l7 21L70 38 49 45 42 66 35 45 14 38 35 31Z','M42 7 67 37 42 68 17 37ZM42 24l10 13-10 14-10-14Z','M16 36c10-18 42-18 52 0-10 18-42 18-52 0Z M36 36a6 6 0 1 0 12 0 6 6 0 0 0-12 0','M10 31q10-9 21 0t21 0 21 0 M10 41q10-9 21 0t21 0 21 0','M42 8v56M14 36h56M24 18l36 36M60 18 24 54'];
F.nightMark=i=>'<svg viewBox="0 0 84 76" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="'+marks[i-1]+'"/></svg>';
const cuts={video:['ttc-final-roadshow',0,5,15,23,33,42,7,24,36],mv:['best-to-you',0,28,56,80,104,136,148,184,20,100,168,4,32,44,120,192,196,200],film:['twenty',0,20,55,105,90,125,175,260,65,160,270]};
F.frameFor=(id,t)=>cuts[id]?.includes(+t)?'assets/cuts/'+cuts[id][0]+'-'+t+'.webp':undefined;
F.makeCoast=({mount,activate,position})=>{
 const panes=new Map(),shown=new Set();
 let frame=0,live=false,x=0,goal=0,prev=0,velocity=0,flight=null,dragging=false,mapping=false,impulse=0,timer=0,startX=0,last=0,lastDir=0;
 let compact=stage.clientWidth<700;
 let stoppedX=0,settlingHand=false;
 let entryDebt=0,lastNudge=0;
 const focus=id=>{
   if(!panes.has(id)){
     const el=mount(id);panes.set(id,el);el.classList.add('coastal');el.readyPlot?.();
     if(id==='bili'&&!$('.watch-bili',el))el.loadFilm?.();
     el.dataset.near='still';el.style.setProperty('--sail',1);el.style.setProperty('--range',0);el.style.setProperty('--offset',0);
   }
   return panes.get(id)
 };
 function isolate(el,keep){
   if(el!==keep){el.inert=true;el.hidden=true;el.onShelve?.()}
   for(const k of ['opacity','transform','will-change','z-index'])el.style.removeProperty(k);
   el.removeAttribute('data-passing');
   shown.delete(el)
 }
 const here=(s,params)=>{
   const preset=F.startView[s.id]?.(params);
   if(Number.isFinite(preset))return clamp(preset);
   return 0
 };
 const point=(id,params=F.params)=>{const p=at(id);return p?p.a+here(p,params)*p.range:0};
 function exhibit(s,k,amount,progress,stopped,leading){
   const el=focus(s.id);
   if(el.hidden)el.hidden=false;
   shown.add(el);
   const active=s.id===F.id;
   const inert=!active||mapping;
   if(el.inert!==inert)el.inert=inert;
   // In transit the visitor is still looking at the current live player,
   // proof or reader. Its margins slide away, then the adjoining work enters.
   const d=Math.abs(k);
   const depth=quiet()?0:amount;
   const small=compact;
   const scale=1-(small?.027:.054)*depth;
   const pan=quiet()?100:small?100:98;
   const opacity=1-smooth((d-.63)/.37);
   const xPct=(k*pan).toFixed(3);
   el.style.opacity=String(opacity);
   if(d>0||depth>.001){
     el.style.transform='translate3d('+xPct+'%,0,0) scale('+scale.toFixed(4)+')';
     if(!el.hasAttribute('data-passing'))el.dataset.passing='true';
   }else if(el.hasAttribute('data-passing')){
     el.style.removeProperty('transform');delete el.dataset.passing
   }
   el.style.setProperty('--depth',depth.toFixed(4));
   el.style.setProperty('--travel',k.toFixed(4));
   el.style.zIndex=active?'2':'1';
   if(active&&!mapping&&(!flight||flight.hand||d<.95)){
     el.flowAt?.(progress,{moving:!stopped,interactive:!flight||flight.hand,settled:stopped,k,hand:settlingHand||!!impulse||dragging||!!flight?.hand,dir:lastDir});
   }else el.approach?.(progress,k);
 }
 function paint(){
   if(!live)return;
   const loc=locate(x),{l,r,k,near}=loc,wide=flight?.wide;
   if(!mapping&&(!flight||flight.hand)&&near.id!==F.id)activate(near.id);
   const stopped=!flight&&!dragging&&!mapping&&!impulse&&Math.abs(goal-x)<.00015;
   stage.classList.toggle('moving',!stopped);
   const visible=new Set();
   const add=(s,k,z,u,side)=>{visible.add(s.id);exhibit(s,k,z,u,stopped,side)};
   if(wide){
     const t=flight.t,sign=flight.sign,from=flight.origin,to=at(F.id);
     const motion=Math.sin(Math.PI*t);
     add(from,-sign*t,motion,measure(from,flight.startX),false);
     add(to,sign*(1-t),motion,measure(to,goal),true)
   }else if(l===r){
     add(l,0,0,measure(l,x),false)
   }else{
     const travel=smooth(k)*.48+.52*k,depth=Math.sin(Math.PI*travel);
     add(l,-travel,depth,1,false);add(r,1-travel,depth,0,true)
   }
   for(const el of shown)if(!visible.has(el.id))isolate(el);
   if(stopped){stoppedX=x;settlingHand=false}
   const value=wide?lerp(flight.startX,goal,flight.t):x;
   const n=wide?locate(value).l.i:l.i,j=Math.min(track.length-1,n+1);
   position(n,j,clamp((value-track[n].a)/Math.max(.01,track[j].a-track[n].a)));
 }
 function next(){if(!frame)frame=requestAnimationFrame(tick)}
 function tick(now){
   frame=0;if(!live)return;
   const dt=prev?clamp(now-prev,5,50):16.67;prev=now;
   if(flight){
     const f=flight,u=clamp((now-f.start)/f.ms);
     const t=f.hand?1-(1-u)**3:smooth(u);
     f.t=t;velocity=0;
     if(!f.wide)x=lerp(f.startX,goal,t);
     if(u>=1||quiet()){x=goal;flight=null}
   }else if(quiet()||Math.abs(x-goal)<.00024&&Math.abs(velocity)<.00001){
      x=goal;velocity=0
   }else if(dragging){
      x=lerp(x,goal,1-Math.exp(-dt/21));velocity=0
   }else{
      const omega=1/52,gap=x-goal;
      if(velocity*gap>0)velocity*=.28;
      const c=velocity+omega*gap,decay=Math.exp(-dt*omega);
      const value=goal+(gap+c*dt)*decay;
      velocity=(velocity-omega*c*dt)*decay;
      if((value-goal)*gap<0){x=goal;velocity=0}
      else x=clamp(value,0,end)
   }
   paint();
   if(flight||x!==goal)next();else prev=0
 }
 function stop(){
   entryDebt=0;settlingHand=false;clearTimeout(timer);cancelAnimationFrame(frame);frame=0;velocity=prev=impulse=0;
   if(flight?.wide&&flight.t>.43)x=goal;
   flight=null;dragging=mapping=false;
 }
 function start(id){stop();x=goal=point(id);live=true;stage.classList.add('unbound');paint()}
 function leave(keep){
   live=false;stop();stage.classList.remove('unbound','moving','crossing');
   for(const el of shown)isolate(el,keep);
 }
 function seek(id,instant=false){
   const dest=point(id),target=at(id);
   if(!target)return;
   if(!live||instant||quiet()||Math.abs(x-dest)<.002){start(id);return}
   stop();goal=dest;
   const cursor=locate(x),origin=cursor.near,d=target.i-origin.i;
   // Clicking an adjacent title should immediately close the work, even
   // when the visitor has only read the first of its seven letters.
   const wide=d!==0&&(cursor.l===cursor.r||Math.abs(d)>1);
   flight={start:performance.now(),startX:x,t:0,origin,wide,sign:Math.sign(d),ms:wide?584:clamp(260+380*Math.abs(dest-x),280,770)};
   next()
 }
 function finish(){
   if(!live)return;stop();x=goal=point(F.id);paint()
 }
 function interact(){
    clearTimeout(timer);
    if(flight){if(flight.wide||!flight.hand){x=goal;flight=null;velocity=0;paint()}else flight=null;goal=x}
 }
 function rest(drag=false){
   clearTimeout(timer);if(!live||dragging||mapping||flight)return;
   const {l,r,k}=locate(goal);
   const travel=goal-startX,dir=Math.sign(travel);
   // Stay at any readable position. Only a narrow gutter or a partially
   // folded leaf resolves to one of its two adjacent physical surfaces.
   if(l!==r){
     const leaning=dir>0?k:1-k;
     const fromEdge=dir>0?startX>=l.b-.06:startX<=r.a+.06;
     const nudge=fromEdge&&Math.abs(travel)>(drag?.062:.048);
     const goForward=leaning>(drag?.345:.33)||nudge;
     const prior=goal;
     goal=(goForward?dir>0:dir<0)?r.a:l.b;
     // Finish a small, already-started turn. Some touchpads deliver the
     // tail of the same gesture after the new print has been decoded.
     // Count that distance once. A new whole notch always goes through.
     entryDebt=!drag&&(goal-prior)*dir>0?goal-prior:0;
     lastNudge=performance.now();
   }else{
     const m=measure(l,goal);
     const position=panes.get(l.id)?.restAt?.(m,dir,measure(l,startX));
     if(Number.isFinite(position))goal=l.a+l.range*clamp(position);
     else{
       const divisions={editorial:2,bili:5,mv:5,activities:2,emotion:2,game:7}[l.id];
       const here=panes.get(l.id);
       if(divisions&&!(l.id==='mv'&&!here?.matching?.())&&!(l.id==='game'&&!here?.inMap?.())){
         const k=Math.round(m*divisions);
         const from=Math.round(measure(l,startX)*divisions);
         let to=k;
         if(Math.abs(travel)>.092&&k===from)to+=dir;
         if(k!==from||(k===0||k===divisions)||Math.abs(travel)>.092)goal=l.a+l.range*clamp(to/divisions);
       }
     }
   }
   impulse=0;settlingHand=true;
   if(drag&&Math.abs(x-goal)>.117&&!quiet()){
     flight={hand:true,start:performance.now(),startX:x,t:0,ms:clamp(196+350*Math.abs(goal-x),225,450)}
   }
   next()
 }
 function delta(v,horizontal,when=performance.now()){
   if(!live||!v)return;
   const dir=Math.sign(v),now=performance.now(),ticks=Math.abs(v);
   const fresh=now-last>210||dir!==lastDir||!impulse;
    let move=horizontal?ticks/Math.min(880,Math.max(530,stage.clientWidth*.62)):ticks/420;
    if(entryDebt){
       if(dir*entryDebt>0&&now-lastNudge<376&&ticks<54){
          const overlap=Math.min(move,Math.abs(entryDebt));
          entryDebt-=dir*overlap;move-=overlap;
          if(move<.00001){last=now;return}
       }
       entryDebt=0
    }
    interact();
    if(fresh){if(impulse&&dir!==lastDir)goal=x;startX=goal}
    goal=clamp(goal+dir*clamp(move,0,.69),0,end);
   last=now;lastDir=impulse=dir;timer=setTimeout(()=>rest(false),162);next()
 }
 function begin(){entryDebt=0;interact();dragging=true;impulse=0;startX=x;goal=x;velocity=0;return x}
 function dragTo(origin,d){
   if(!dragging)return;
   const target=clamp(origin+d*.93,0,end);
   lastDir=Math.sign(target-goal)||lastDir;goal=target;next()
 }
 function release(speed,cancel=false){
   if(!dragging)return;
   dragging=false;
   if(cancel){goal=startX;impulse=0;next();return}
   if(Math.sign(speed)===Math.sign(goal-startX)&&Math.abs(goal-startX)>.038){
     goal=clamp(goal+clamp(speed*.074,-.19,.19),0,end)
   }
   rest(true)
 }
 function stepStop(dir){
   const s=at(F.id),next=s&&track[s.i+dir];
   if(!next)return false;
   F.resume(next.id);return true
 }
 function map(v){
   if(!live)return;
   interact();mapping=true;impulse=0;
   const i=clamp(Math.floor(v),0,track.length-2);
   x=goal=lerp(track[i].a,track[i+1].a,v-i);paint()
 }
 function unmapped(){mapping=false}
 function setLocal(id,u=0,glide=false){
   if(!live||id!==F.id||mapping)return;
   const s=at(id);if(!s)return;
   stop();goal=s.a+clamp(u)*s.range;
   if(glide&&!quiet()&&Math.abs(x-goal)>.003){
     flight={start:performance.now(),startX:x,t:0,ms:clamp(290+480*Math.abs(goal-x),285,680),hand:true}
   }else x=goal;
   next()
 }
 function homeward(){return x<.022&&goal<.025}
 function selectPrint(i){F.go('posters',i?{print:F.prints[i]}:{},true)}
 const cache=new Map();let job=0;
 function warm(id){
   const token=++job;
   if(document.hidden||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return;
   const run=()=>{
     if(token!==job)return;
     for(const name of leadPrints[id]||[]){
       if(cache.has(name))continue;
       const img=new Image();img.fetchPriority='low';img.decoding='async';img.src='assets/leaf/'+name+'.webp';
       cache.set(name,img)
     }
     const next=at(id);if(!next)return;
     // Allow the four stills to decode while people read the preceding work.
     // Do not start a movie or request its audio when browsing the report.
     if(id==='report'||id==='editorial'||id==='posters'){
       for(const sec of [5,15,23,33]){
         const src=F.frameFor('video',sec);
         if(!src||cache.has(src))continue;
         const im=new Image();im.decoding='async';im.fetchPriority=id==='report'?'low':'auto';
         im.onerror=()=>cache.delete(src);cache.set(src,im);im.src=src;
         if(im.decode)im.decode().catch(()=>{})
       }
       if(id!=='report')F.preflight(cuts.video[0])
     }
     const following=track[next.i+1];
     if(following&&live&&['editorial','posters','product'].includes(following.id)&&!panes.has(following.id)){
       focus(following.id)
     }
     if(live&&id==='game')panes.get('game')?.prepareCards?.();
     for(const s of track.slice(next.i,next.i+2))if(cuts[s.id])F.preflight(cuts[s.id][0]);
   };
   if('requestIdleCallback' in window)requestIdleCallback(run,{timeout:1350});else setTimeout(run,430)
 }
 document.addEventListener('project-opened',e=>warm(e.detail));
 document.addEventListener('motion-changed',finish);
 new ResizeObserver(entries=>{compact=entries[0].contentRect.width<700;if(live)next()}).observe(stage);
 return {start,leave,go:seek,stop,finish,restore:()=>false,unfold:()=>false,delta,begin,dragTo,release,homeward,selectPrint,stepStop,map,unmapped,setLocal,
    enabled:()=>live,active:id=>!!at(id),sweeping:()=>!!flight?.wide,
    get position(){return x},get target(){return goal},get unsettled(){return !!(frame||flight||impulse||Math.abs(x-goal)>.0003)},track}
};
})();
