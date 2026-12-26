/* A single physical position drives the live work. No separate gallery between entries. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,dom,stage,items,icon,quiet,pad,esc}=F;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const lerp=(a,b,k)=>a+(b-a)*k;
const TAU=Math.PI*2;
const list=[...items,{id:'contact',short:'联系',title:'联系任颢天',img:'folio/mark.svg'}];
const dx={report:1.18,editorial:.99,posters:1.06,culture:.90,book:1.10,video:.98,bili:.94,mv:1.06,film:.95,class:.91,activities:.92,emotion:1.04,product:1.08,game:1.18,music:1};
const perPrint=.316;let offset=0;
const track=list.map((w,i)=>{
 const a=offset,b=a+(w.id==='posters'?(F.prints.length-1)*perPrint:0);
 offset=b+(dx[w.id]||1);
 return {i,w,a,b,id:w.id}
});
const end=track.at(-1).a,at=id=>track.find(s=>s.id===id);
const anchors=track.flatMap(s=>s.id==='posters'?F.prints.map((k,i)=>s.a+perPrint*i):[s.a]);
const films={video:['ttc-final-roadshow',1,51],mv:['best-to-you',4,56],film:['twenty',5,64]};
const tracks=window.portfolioTracks51;
const asset=k=>k.startsWith('/')?k.slice(1):'assets/'+k;
const paper=(k,cap,route)=>({img:asset(k),cap,route});
const filmstrip=(id,frames)=>frames.map(i=>{
 const [file,gap,total]=films[id];i=clamp(i,0,total);
 const t=gap*i;
 return {file,i,img:'assets/cuts/'+file+'-'+t+'.webp',cap:pad(Math.floor(t/60))+':'+pad(t%60),route:id+'?t='+t}
});
const bWorks=F.featuredFilms;
const bili=(i)=>({img:bWorks[i].image,cap:bWorks[i].name,route:'bili?clip='+bWorks[i].id});
const pict=(name,query,cap)=>paper('atelier/'+name+'.webp',cap,query);
const txt=(str,cap,route)=>({str,cap,route});
const letter=(day)=>({day,cap:'第'+'一二三四五六七'[day-1]+'夜',route:'game?mode=reader&person=0000018&night='+day});
/* During a crossing these are real destinations: a numbered page, cut,
   alternate poster, part of a working demo or track. */
const joins={
 report:()=>[
  paper('ttc-contents.webp','图鉴目录','report@1'),paper('ttc-data.webp','招聘结构','report@3'),
  paper('ttc-numbers.webp','薪资分位','report@4'),paper('articles38/image-03.jpg','白皮书发布','editorial?article=report'),
  paper('articles38/image-00.jpg','跳槽专题','editorial?article=mobility')],
 editorial:()=>[paper('articles38/image-00.jpg','跳槽专题','editorial?article=mobility'),pict('meet','posters?print=meet','月有圆时'),pict('moon','posters?print=moon','中秋月明'),pict('way','posters?print=way','向新而行'),pict('axis','posters?print=axis','山河正好')],
 posters:()=>[pict('meet','posters?print=meet','月有圆时'),pict('comic','culture@comic','六格漫画'),pict('draft-2','culture?voice=2&split=100','事实与判断'),pict('voice-2','culture?voice=2','事实与揣测'),pict('voice-3','culture?voice=3','责任与结果')],
 culture:()=>[pict('voice-1','culture?voice=1','对人的评价'),pict('voice-4','culture?voice=4','对外表达'),paper('ttc-book-a4.png','宣传单页','book'),paper('ttc-book-banner.png','易拉宝','book')],
 book:()=>[paper('atelier/talk.webp','演讲末页','book@talk'),...filmstrip('video',[0,5,15,23,33,42])],
 video:()=>[...filmstrip('video',[7,15,24,36]),bili(0),bili(1),bili(2)],
 bili:()=>[bili(3),bili(0),bili(1),...filmstrip('mv',[0,7,14,20,26,34,37,46])],
 mv:()=>[...filmstrip('mv',[5,14,25,42]),...filmstrip('film',[0,4,11,21])],
 film:()=>[...filmstrip('film',[18,25,35,52]),paper('image27.webp','同伴交往','class?part=0'),paper('image26.webp','介绍自己','class?part=1'),paper('image25.webp','回应同伴','class?part=2')],
 class:()=>[paper('image27.webp','动物农场','class?part=0'),paper('image25.webp','友谊黄牌','class?part=2'),paper('image34.webp','校园活动','activities?issue=1'),paper('image33.webp','学生推送','activities?issue=2'),paper('image32.webp','心理气象站','activities?issue=3')],
 activities:()=>[paper('image34.webp','活动策划','activities?issue=1'),paper('image33.webp','校园推送','activities?issue=2'),txt('终于同意','情绪文案','emotion?response=1'),txt('又不想走','模型回复','emotion?response=2')],
 emotion:()=>[txt('终于同意','评测例句','emotion?response=1'),txt('又不想走','联系上下文','emotion?response=2'),txt('盼望着','原句批注','product?mode=read'),txt('脚步近了','查看作者','product?mode=authors')],
 product:()=>[1,2,3,4,5,6,7].map(letter),
 game:()=>[letter(6),letter(7),...window.portfolioTracks51.slice(0,4).map((s,i)=>paper(s.cover,s.title.split(' · ')[0],'music?track='+(i+1)))],
 music:()=>[paper(window.portfolioTracks51[0].cover,'潮信','music?track=1'),{mail:1,cap:'rhtpsy@163.com',route:'contact'}]
};
// These time codes have matching, server-local film stills. Keep the
// same frame on screen while a cold media stream seeks to the shot.
const stills=new Map();
for(const id of ['book','video','bili','mv','film']){
 for(const d of joins[id]())if(d.file)stills.set(d.route,d.img)
}
F.frameFor=(id,t)=>stills.get(id+'?t='+t);
const joinsName={
 report:'从图鉴到推送',editorial:'中秋与国庆',posters:'企业文化 · 公开可接受',culture:'新书宣传',
 book:'PICK ME 最终路演',video:'B 站视频创作',bili:'粉笔城市 · Best to You',mv:'二十而已，我正要长大',film:'同伴交往课',
 class:'从课堂到校园',activities:'情绪语料与模型评测',emotion:'笔搭子 · 原句批注',product:'三符契 · 逐利贾的七夜来信',game:'潮信 · Tidings',music:'联系任颢天'
};
const emblems=['M20 63 42 17 64 63ZM23 48h38','M30 13a24 24 0 1 0 25 39A27 27 0 0 1 30 13Z','M42 10l7 21L70 38 49 45 42 66 35 45 14 38 35 31Z','M42 7 67 37 42 68 17 37ZM42 24l10 13-10 14-10-14Z','M16 36c10-18 42-18 52 0-10 19-42 19-52 0ZM42 28a8 8 0 1 0 .1 0','M13 44c8-9 17-9 26 0s19 9 30 0M13 32c8-9 17-9 26 0s19 9 30 0','M28 52a19 19 0 1 0 28-26 19 19 0 1 0-28 26ZM42 8v60M12 37h60'];
F.nightMark=day=>'<svg viewBox="0 0 84 76" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="'+emblems[day-1]+'"/></svg>';
function locate(x){
 for(const st of track){
  if(x<=st.b+.000001||!track[st.i+1])return {l:st,r:st,k:0,near:st};
  const n=track[st.i+1];if(x<n.a){const k=(x-st.b)/(n.a-st.b);return {l:st,r:n,k,near:k<.5?st:n}}
 }
}
function getPoint(id,params=F.params){
 const st=at(id);if(!st)return 0;
 return st.a+(id==='posters'?Math.max(0,F.prints.indexOf(params.get('print')))*perPrint:0)
}
const nearest=x=>anchors.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);
const pos=(n,dec=4)=>Number(n.toFixed(dec));
const prop=(el,k,v)=>el.style.setProperty(k,typeof v==='number'?pos(v):v);
F.makeCoast=({mount,activate,position,onSpread})=>{
 const water=dom('canvas','print-current'),seam=dom('div','exposure');
 water.setAttribute('aria-hidden','true');stage.prepend(water);stage.append(seam);
 seam.setAttribute('role','group');
  // The same physical bundle remains in the binding after a direct
 // navigation. It can be opened with one tap, including in reduced motion.
 const bundles={
   report:['图鉴与推送',0,2,4],editorial:['节日海报',1,3,2],posters:['漫画与改稿',1,2,3],
   culture:['新书宣传稿',2,3,1],book:['路演镜头',1,4,2],video:['视频选段',0,2,4],
   bili:['粉笔城市',4,8,6],mv:['两支短片',1,3,5],film:['同伴交往课',2,4,6],
   class:['校园活动',2,3,4],activities:['情绪语料',0,1,2],emotion:['读回原句',0,1,2],
   product:['七夜来信',0,1,2],game:['来信与唱片',0,3,2]
 };
 const bundle=dom('button','bound-sample');
 bundle.hidden=true;
 const ribbon=$('.timeline'),header=$('.topbar');
 let boundTo=null;
 const dockBundle=()=>{
   const slot=matchMedia('(min-width: 901px)').matches?header:ribbon;
   if(bundle.parentNode!==slot)slot.append(bundle)
 };
 dockBundle();window.addEventListener('resize',dockBundle);
 function sampleFor(id){
   const point=at(id),key=!point||id==='contact'?'':point.i?track[point.i-1].id:'report';
   const spec=bundles[key];
   if(boundTo===id)return;
   boundTo=id;bundle.hidden=!spec;
   if(!spec){bundle.replaceChildren();return}
   const [title,...chosen]=spec,source=joins[key]();
   const view=chosen.map((i,j)=>{
     const d=source[i];
     const image=d.day?F.nightMark(d.day):d.str?'<b>'+d.str[0]+'</b>':'<img alt="" decoding="async" draggable="false" src="'+esc(F.leaf(d.img))+'">';
     return '<i class="'+(d.file?'wide':d.str?'character':d.day?'fold':'print')+'" style="--side:'+(j===2?0:j===0?-1:1)+'">'+image+'</i>'
   }).join('');
   bundle.dataset.leaf=key;
   bundle.innerHTML='<span class="specimen" aria-hidden="true">'+view+'</span><span class="sample-title">'+esc(title)+'</span>';
   bundle.setAttribute('aria-label','展开'+title);
   bundle.onclick=()=>{
     const dir=id===key?1:-1;
     if(unfold(dir)){
       stage.focus({preventScroll:true});
       if(flight)flight.bundle=true
     }
   }
 }
 document.addEventListener('project-opened',e=>sampleFor(e.detail));

 let parked='';
 function showJoint(pair){
   const key=pair?pair[0]+'|'+pair[1]:'';
   if(parked===key)return;
   parked=key;
   const liveJoint=!!key;bundle.inert=liveJoint;
   if(liveJoint){
     const leaving=panes.get(F.id);
     if(leaving){
       $$('video,audio',leaving).forEach(v=>{if(!v.paused)v.pause()});
       if(F.id==='bili')F.leave.bili?.()
     }
   }
   seam.setAttribute('aria-label',pair?joinsName[pair[0]]||'作品细节':'作品细节');

   onSpread?.(pair)
 }
 const ctx=water.getContext('2d');
 const css=getComputedStyle(document.documentElement),color=name=>css.getPropertyValue('--'+name).trim();
 const green=color('green'),rust=color('rust'),paperInk=color('ink');
 let w=0,h=0,px=1,frame=0,x=0,goal=0,prev=0;
 let live=false,flight=null,dragging=false,settle=0,heading=0,mapping=false;
 let shown=new Set();
 let gestureX=0,wheeling=0,pulseAt=0;
 let wheelGoal=0,glidingDirection=0,velocity=0;
 const panes=new Map();
 function resize(){
  w=stage.clientWidth;h=stage.clientHeight;px=Math.min(devicePixelRatio||1,1.65);
  water.width=Math.max(1,Math.round(w*px));water.height=Math.max(1,Math.round(h*px));
  ctx.setTransform(px,0,0,px,0,0);
  if(live)paint()
 }
 function drawFlow(n,amp,kind,source){
  ctx.clearRect(0,0,w,h);
  if(quiet()||amp<.002)return;
  const a=kind==='game'||kind==='music',isFilm=['video','bili','book','mv','film'].includes(kind);
  const scale=Math.min(w/1160,h/690,1.6),s=(source+x)*.8;
  const curve=(u,i)=>{
   const m=.5+i*.016+Math.sin(u*TAU*.88+s+i*.208)*(.115+.035*Math.cos(n*TAU))+.04*Math.cos(5*i+u*2)+.04*Math.sin(x*2.8+u*4);
   return h*lerp(m,.505+.055*Math.sin(3*u+n*1.2)+i*.01,isFilm?.78:a?.42:0)
  };
  for(let i=-2;i<=2;i++){
   const power=i===0?.74:.53;
   ctx.strokeStyle=i===0?rust:green;
   const rows=w<600?4:8;
   for(let j=0;j<rows;j++){
     const q=j/(rows-1)-.5;
     ctx.globalAlpha=power*amp*(j===0?.84:.41);ctx.lineWidth=(j===0?.95:.65)*Math.max(.9,scale);
     ctx.beginPath();
     for(let k=0;k<=60;k++){
       const u=k/60,v=curve(u,i)+(Math.sin(x*2+u*7+i*.8)+1.04)*q*(isFilm?7:31)*scale;
       k?ctx.lineTo(u*w,v):ctx.moveTo(0,v)
     }ctx.stroke();
   }
  }
  if(a){
   const player=F.vinyl?.();
   const selection=player?.index||0;
   const peak=tracks[selection].peaks;
   const playing=player?.playing&&F.id==='music';
   const progress=playing?Math.round(player.progress*peak.length):0;
   for(let i=0;i<peak.length;i++){
    const t=i/(peak.length-1),line=curve(t,0),v=h*(playing?.195:.175)*peak[(i+progress)%peak.length]*(.4+.6*Math.abs(Math.sin(i*2.8+n+(playing?player.t*.92:0))));
    ctx.globalAlpha=amp*(.87-.5*Math.abs(t-.5));ctx.fillStyle=playing?Math.abs(i-peak.length*.52)<3?rust:green:i%20===0?rust:green;
    ctx.fillRect(t*w,line-v/2,Math.min(2.5,w/peak.length*.52),v)
   }
  }
  ctx.globalAlpha=1
 }
 function focus(id){
  if(!panes.has(id)){
    const el=mount(id);panes.set(id,el);el.classList.add('coastal');
    el.readyPlot?.();
    if(id==='bili'&&!$('.watch-bili',el))el.loadFilm?.()
  }
  return panes.get(id)
 }
 function isolate(el){
   el.hidden=true;el.inert=true;el.removeAttribute('data-near');
 }
 const reel=F.score({stage,seam,focus});
 function phase(st){
    const el=focus(st.id);
    if(el.hidden)el.hidden=false;
    if(el.dataset.near!=='still'){
      el.dataset.near='still';el.style.setProperty('--sail',1);
      el.style.setProperty('--range',0);el.style.setProperty('--offset',0)
    }
    el.inert=st.id!==F.id||mapping;
    if(st.id==='posters')el.expose(clamp((x-st.a)/perPrint,0,F.prints.length-1));
    shown.add(el);return el
 }
 const low=.18,high=1-low,isRun=a=>a.l!==a.r&&a.l.id!=='music';
 const inSpread=a=>isRun(a)&&a.k>.132&&a.k<.868;
 function paint(){
   if(!live)return;
   const loc=locate(x),{l,r,k,near}=loc,part=Math.min(k,1-k);
   const wide=flight?.wide;
   const owner=(l===r||k<(F.pivot[l.id]||.5))?l:r;
   if((!flight||flight.hand)&&owner.id!==F.id&&!mapping)activate(owner.id);
   const keep=shown;shown=new Set();
   const stopped=!flight&&!dragging&&!mapping&&Math.abs(goal-x)<.00012;
   const reading=inSpread(loc)&&(!flight||flight.hand)&&!mapping;
   stage.classList.toggle('moving',Math.abs(x-goal)>.001||!!flight||dragging);
   // Pause a running player before measuring a restored frame. A direct
   // history jump may paint once with no intervening animation frame.
   showJoint(reading?[l.id,r.id]:null);
   if(wide){
     const from=flight.origin,to=at(F.id),ratio=flight.t;
     if(from&&to&&to!==from){
        reel.skip(phase(from),phase(to),ratio,Math.sign(to.i-from.i))
     }else if(to){reel.end();phase(to)}
   }else if(l===r||part<.00025){
     reel.end();
     phase(near)
   }else{
     const a=phase(l),b=phase(r);
     reel.run(l.id,a,b,k,w,h,stopped,quiet());
   }
   for(const el of keep)if(!shown.has(el))isolate(el);
   const idle={report:.04,posters:.14,culture:.085,editorial:.085,emotion:.155,music:F.vinyl?.()?.playing?.29:.105,class:.08,activities:.085}[l.id]||0;
   drawFlow(k,wide?.38:Math.max(Math.sin(k*Math.PI)*(l.id==='game'?(.072+.62*Math.exp(-((k-.568)**2)/.005)):.21),idle*(1-k)),l.id,l.i);
   if(near.id==='posters'&&(!flight||flight.hand)&&F.id==='posters'&&x>=near.a&&x<=near.b){
     const print=F.prints[clamp(Math.round((x-near.a)/perPrint),0,F.prints.length-1)];
     if((F.params.get('print')||F.prints[0])!==print)F.query(print===F.prints[0]?{}:{print})
   }


   if(stopped&&!mapping&&!dragging&&!heading)F.rememberCurrent?.(parked?{from:l.id,p:+k.toFixed(4)}:null);
   position(l.i,r.i,k);
 }
 function nextFrame(){if(!frame)frame=requestAnimationFrame(tick)}
 function tick(time){
   frame=0;if(!live)return;
   const dt=prev?clamp(time-prev,5,57):16.67;
   prev=time;
   if(flight){
      velocity=0;
      const u=clamp((time-flight.start)/flight.ms);
      const f=flight;
      let t;
      if(f.shot)t=smooth(u);
      else if(f.hand)t=lerp(smooth(u),1-(1-u)**2,f.impulse||0);
      else if(f.wide)t=smooth(u);
      else if(f.through){
         // Read at the centre, turn faster at the edges. Reversing the
         // same path uses the same poses, including the active paper.
         t=u-Math.sin(4*Math.PI*u)*.0272
      }else t=smooth(u);
      x=f.arc?f.arc(t):lerp(f.startX,goal,t);f.t=t;
      if(u>=1||quiet()){x=goal;flight=null}
   }else if(quiet()||Math.abs(x-goal)<.00038&&Math.abs(velocity)<.000014){
     x=goal;velocity=0
   }else if(dragging){
     x=lerp(x,goal,1-Math.exp(-dt/26));velocity=0
   }else{
     // Analytical critically damped travel. Each wheel pulse adds distance,
     // not a new transition, so a slow reversal remains continuous.
     const omega=1/58,gap=x-goal;
     if(velocity*gap>0)velocity*=.32;
     const c=velocity+omega*gap,decay=Math.exp(-dt*omega);
     const next=goal+(gap+c*dt)*decay;
     velocity=(velocity-omega*c*dt)*decay;
     if((next-goal)*gap<0){x=goal;velocity=0}
     else x=clamp(next,0,end)
   }
   paint();
   if(flight||x!==goal)nextFrame();else{prev=0;stage.classList.remove('moving')}
 }
 function stop(){
   clearTimeout(settle);cancelAnimationFrame(frame);frame=0;flight=null;velocity=0;dragging=false;prev=0;heading=0;glidingDirection=0;mapping=false;
 }
 function start(id){
   stop();x=goal=getPoint(id);live=true;stage.classList.add('unbound');paint()
 }
 function leave(keep){
   live=false;stop();showJoint(null);reel.end();stage.classList.remove('unbound','moving','crossing');
   for(const el of shown){
     el.style.removeProperty('opacity');el.style.removeProperty('transform');
     for(const k of ['--sail','--offset','--range'])el.style.removeProperty(k);
     if(el!==keep)isolate(el)
   }
   shown.clear();seam.hidden=true;ctx.clearRect(0,0,w,h)
 }
 function seek(id,instant=false){
   const dest=getPoint(id);
   if(!live||instant||quiet()||Math.abs(x-dest)<.001){start(id);return}
   stop();goal=dest;
   const dist=Math.abs(x-goal),pair=locate(x),s=pair.near,t=at(id);
   const wide=Math.abs(t.i-s.i)>1;
   const through=!wide&&pair.k<.03&&s.id!==id&&Math.abs(t.i-s.i)===1;
   const posX=x;
   let arc;
   if(through&&s.id==='posters'&&t.i>s.i&&s.b-x>.01){
      const stop=s.b;
      arc=u=>u<.23?lerp(posX,stop,smooth(u/.23)):lerp(stop,dest,(u-.23)/.77)
   }
   if(through&&t.id==='posters'&&s.i>t.i&&t.b-dest>.01){
      const stop=t.b;
      arc=u=>u<.77?lerp(posX,stop,u/.77):lerp(stop,dest,smooth((u-.77)/.23))
   }
   flight={start:performance.now(),startX:x,t:0,
     origin:s,ms:wide?585:through?(arc?1680:s.id==='music'?920:1220):clamp(251+455*dist,330,810),
     through,wide,arc};
   nextFrame()
 }
 function stopByHand(){
   clearTimeout(settle);
   if(flight){flight=null;goal=x;paint()}
 }
 function finish(){
   if(!live)return;const wasOpen=!!parked;
   stop();if(!wasOpen)goal=getPoint(F.id);
   x=goal;paint()
 }
 const readingMark={report:.478,editorial:.278,posters:.684,culture:.469,book:.54,video:.263,bili:.314,mv:.498,film:.382,class:.49,activities:.28,emotion:.491,product:.637,game:.405};
 function unfold(dir,k,instant=false){
   if(!live)return false;
   const s=at(F.id),l=dir<0?track[s.i-1]:s,r=dir<0?s:track[s.i+1];
   if(!l||!r||l.id==='music')return false;
   if(!Number.isFinite(k))k=readingMark[l.id]??.5;
   stop();goal=lerp(l.b,r.a,clamp(k,low,high));
   if(instant||quiet()){x=goal;paint();return true}
   const distance=Math.abs(goal-x);
   flight={start:performance.now(),startX:x,t:0,ms:clamp(310+473*distance,425,1010),hand:true,impulse:.28};
   nextFrame();return true
 }
 function restore(anchor){
   if(!anchor||!live)return false;
   const l=at(anchor.from),r=l&&track[l.i+1];
   if(!l||!r||![l.id,r.id].includes(F.id)||!Number.isFinite(anchor.p))return false;
   return unfold(F.id===l.id?1:-1,anchor.p,true)
 }
 function margin(x0,dir){
   const a=locate(x0);
   if(a.r!==a.l)return a;
   if(dir>0&&Math.abs(x0-a.l.b)<.0001&&track[a.l.i+1])return {l:a.l,r:track[a.l.i+1],k:0};
   if(dir<0&&Math.abs(x0-a.l.a)<.0001&&track[a.l.i-1])return {l:track[a.l.i-1],r:a.l,k:1};
   return a
 }
 // Put a little weight on a sheet's crease. If you release just past
 // a work, the page is already there under your finger. A longer sweep
 // carries on through; the raw distance is never thrown away mid-gesture.
 function traverse(from,raw){
   const a=locate(from),d=raw-from;
   let point=raw;
   if(a.l===a.r&&a.l.id==='posters'){
     const fromSheet=a.l;if(d>.02&&from<fromSheet.b-.024&&raw>fromSheet.b)return fromSheet.b;
     if(d<-.02&&from>fromSheet.a+.024&&raw<fromSheet.a)return fromSheet.a
   }
   if(inSpread(a)){
     const edge=d>0?a.r.a:a.l.b;
     if((raw-edge)*d>0){
       const beyond=Math.abs(raw-edge);
       const follow=smooth((beyond-.163)/.398);
       point=lerp(edge,raw,follow)
     }
   }
   return clamp(point,0,end)
 }
 function rest(byDrag=false){
   clearTimeout(settle);
   if(!live||dragging||flight)return;
   const {l,r,k}=locate(goal),travel=goal-gestureX,dir=Math.sign(travel);
   const distance=Math.abs(travel),home=locate(gestureX);
   if(l===r){
     if(l.id==='posters'){
       goal=nearest(goal);
       if(!byDrag&&home.l===l&&home.r===l&&Math.abs(gestureX-goal)<.0005&&distance>.041)goal=clamp(goal+dir*perPrint,l.a,l.b)
     }
   }else if(l.id==='music'){
     const commit=distance>(byDrag?.091:.064);
     goal=commit&&home.l.id==='music'&&home.k===0&&dir>0?r.a:commit&&home.l.id==='contact'&&dir<0?l.b:nearest(goal)
   }else{
     let u=k;
     if(u<low||u>high){
       const fromHere=home.l===l&&home.r===r&&inSpread(home);
       const edge=dir>0?u>high:u<low;
       const opening=home.l===home.r&&!edge&&distance>.036&&!byDrag;
       const bias=opening?.015:edge&&fromHere?.208:.154;
       if(u<bias)u=0;
       else if(u>1-bias)u=1;
       else u=u<.5?low:high;
     }
     if(distance<.038&&byDrag&&home.k===0)u=k>.5?1:0;
     // At a settled work the locator reports k=0 in both directions. When
     // going back, the end of the preceding passage may still be fading.
     // Pick the last readable position instead of snapping to the same work.
     const reopening=dir<0&&home.l===r&&home.r===r&&distance>(byDrag?.086:.038);
     if(reopening&&u>.79)u=.758;
     if(isRun({l,r})&&u>0&&u<1){
       // Avoid leaving the reader on a half-replaced sentence, but do not
       // quantise the scroll: a detail, image or movie stays wherever read.
       const gaps={
        report:[[.249,.43],[.511,.7]],editorial:[[.322,.503],[.626,.81]],posters:[[.274,.397],[.451,.638],[.715,.831]],
        culture:[[.235,.432],[.483,.772]],book:[[.116,.286],[.331,.47],[.62,.84]],video:[[.334,.574],[.65,.859]],
        bili:[[.151,.296],[.38,.586],[.703,.845]],mv:[[.523,.659],[.754,.86]],film:[[.41,.647],[.745,.849]],
        class:[[.272,.468],[.523,.685],[.729,.846]],activities:[[.318,.506],[.548,.656],[.685,.836]],
        emotion:[[.24,.462],[.553,.839]],product:[[.25,.403],[.462,.602],[.697,.831]],game:[[.44,.699],[.741,.846]]
       }[l.id]||[];
       for(const [min,max] of gaps)if(u>min&&u<max){
         const back=dir>0?min:max,next=dir>0?max:min;
         const near=Math.abs(u-min)<Math.abs(max-u)?min:max;
         const leaveEdge=reopening&&max>.79;
         const continuing=Math.abs(back-home.k)<.014&&distance>(byDrag?.056:.038);
         u=leaveEdge||continuing?next:near;
         break
       }
     }
     if(u>.79)u=1;
     if(u<.125)u=dir>0&&distance>.042&&home.l===l&&home.r===l?.286:0;
     goal=lerp(l.b,r.a,u)
   }
   const jump=Math.abs(goal-x);
   if(!quiet()&&jump>.091&&byDrag){
      const overshot=Math.sign(goal-x)!==dir;
      flight={hand:true,start:performance.now(),startX:x,t:0,
       impulse:overshot?.12:byDrag?.63:.32,ms:clamp(145+385*jump,210,492)}
   }
   heading=0;nextFrame()
 }
 function delta(pxInput,horizontal,eventAt=performance.timeOrigin+performance.now()){
   if(!live||!pxInput)return;
   const t=performance.now(),abs=Math.abs(pxInput),sign=Math.sign(pxInput);
   // DOM delivery may be delayed while a newly visible editor paints. All
   // packets from one finger stroke keep the same distance origin.
   const queued=glidingDirection===sign&&eventAt-pulseAt<199&&eventAt>=pulseAt;
   const tail=!flight&&!heading&&abs<=25&&glidingDirection===sign&&Math.abs(x-goal)>.075;
   const fresh=!queued&&!tail&&(t-wheeling>206||heading!==sign);
   pulseAt=eventAt;
   const resume=flight?.hand&&t-wheeling<221&&glidingDirection===sign;
   stopByHand();
   if(fresh){if(heading&&sign!==heading)goal=x;gestureX=wheelGoal=goal}
   if(resume)gestureX=wheelGoal=x;
   // Mouse wheels and finger-driven trackpads share the same distance,
   // with a soft cap on the large, discrete wheel reports.
   const mag=horizontal?abs/493:abs<=67?abs/352:67/352+(abs-67)/353;
   const base=margin(wheelGoal,sign);
   const long=['report','bili','video','book','film','mv','product','game','posters','class'].includes(base.l.id);
   const stride=base.l===base.r?perPrint/.328:(base.r.a-base.l.b)*(long?.846:base.l.id==='music'?1.42:1);
   const speed=clamp(mag,0,.83)*sign;
   const slide=base.l===base.r?clamp(speed*stride,-.44,.44):speed*stride;
   wheelGoal=clamp(wheelGoal+slide,0,end);goal=traverse(gestureX,wheelGoal);
   wheeling=t;heading=sign;glidingDirection=sign;
   settle=setTimeout(rest,187);nextFrame()
 }
 function begin(){
   stopByHand();dragging=true;gestureX=x;goal=x;heading=0;glidingDirection=0;
   return x
 }
 function dragTo(startX,d,speed=0){
   if(!dragging)return;
   const measured=w<780&&['mv','class','product'].includes(margin(startX,Math.sign(d)).l.id);
   const target=traverse(startX,startX+d*(measured?.773:.887));
   heading=Math.sign(target-goal)||heading;goal=target;nextFrame()
 }
 function release(speed,cancel=false){
   if(!dragging)return;dragging=false;
   if(cancel){goal=gestureX;heading=0;nextFrame();return}
   const delta=goal-gestureX;
   if(Math.sign(speed)!==Math.sign(delta)||Math.abs(delta)<.038)speed=0;
   const light=w<780?['mv','class','product'].includes(margin(gestureX,Math.sign(delta)).l.id)?.042:.052:.111;
   goal=traverse(gestureX,goal+clamp(speed*light,-.215,.215));
   rest(true)
 }
 function selectPrint(i){F.go('posters',i?{print:F.prints[i]}:{},true)}
 function homeward(){return x<.017&&goal<.016}
 function stepStop(dir,art=false){
   const state=locate(goal);
   if(art&&!flight&&!dragging&&!inSpread(state)){
      const a=margin(x,dir);
      if(isRun(a)&&unfold(dir))return true
   }
   const dest=(dir>0?anchors.find(n=>n>goal+.001):[...anchors].reverse().find(n=>n<goal-.001));
   if(dest==null)return false;
   const s=locate(dest).near;
   if(s.id==='posters')selectPrint(Math.round((dest-s.a)/perPrint));
   else F.go(s.id);
   return true
 }
 function map(t){
   if(!live)return;
   stopByHand();clearTimeout(settle);mapping=true;
   const i=clamp(Math.floor(t),0,track.length-2),s=track[i],r=track[i+1];
   x=goal=lerp(s.a,r.a,t-i);paint()
 }
 function unmapped(){mapping=false}
 // A tap on an unfolding piece takes precedence over the sweep.
 stage.addEventListener('pointerdown',e=>{
    if(!live||quiet()||!e.isPrimary||e.button||!e.target.closest('.exposure button'))return;
    if(!inSpread(locate(x)))return;
    if(flight||frame||heading){
       stop();goal=x;paint()
    }
 },true);

 // Warm the small prints one interval before the reader reaches them.
 // Leave the full files, external links and actual players out of this pass.
 const leadPrints={
   report:['image-00','meet','moon'],
   editorial:['comic','draft-2','voice-2','join'],
   posters:['voice-4','ttc-book-a4','ttc-book-banner','talk'],
   mv:['image27','image26','image25'],
   film:['image33','image34'],
   product:['tide']
 };
 const buffer=new Map();
 function queueImage(src){
   if(!src?.startsWith('assets/')||buffer.has(src))return;
   const im=new Image();im.fetchPriority='low';im.decoding='async';im.src=src;buffer.set(src,im);
   if(buffer.size>32)buffer.delete(buffer.keys().next().value)
 }
 let plan=0;
 function prime(id){
   const token=++plan;
   if(quiet()||document.hidden||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return;
   const s=at(id==='home'?'report':id);
   if(!s)return;
   const warm=()=>{
     if(token!==plan||document.hidden)return;
     for(const key of leadPrints[s.id]||[])queueImage('assets/leaf/'+key+'.webp');
     const ps=[s,track[s.i-1]].filter(Boolean);
     for(const p of ps)for(const d of joins[p.id]?.()||[]){
       if(d.file)reel.warm(d.file);
       queueImage(F.leaf(d.img))
     }
   };
   if('requestIdleCallback' in window)requestIdleCallback(warm,{timeout:1850});else setTimeout(warm,560)
 }
 document.addEventListener('project-opened',e=>prime(e.detail));
 document.addEventListener('motion-changed',finish);
 document.addEventListener('sleeve-progress',()=>{
   if(!live||F.id!=='music'||document.hidden||frame||flight||quiet())return;
   drawFlow(0,F.vinyl?.()?.playing ? .30:.105,'music',at('music').i)
 });
 new ResizeObserver(resize).observe(stage);
 resize();seam.hidden=true;
 return {start,leave,go:seek,stop,finish,unfold,restore,delta,begin,dragTo,release,homeward,selectPrint,stepStop,map,unmapped,
  enabled:()=>live,active:id=>!!at(id),sweeping:()=>!!flight?.wide,
  get position(){return x},get target(){return goal},get unsettled(){return !!(frame||flight||heading||Math.abs(x-goal)>.0003)},track}
};
})();
