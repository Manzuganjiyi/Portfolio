/* One continuous, reversible coordinate drives the paper, the contact
   sheets, a section's internal motion and the position of the brass mark.
   Travel is in viewport units so dragging a screen has the same weight
   on different devices. Nothing advances on a timer while reading. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,dom,stage,items,icon,quiet,pad,esc}=F;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const lerp=(a,b,k)=>a+(b-a)*k;
const TAU=Math.PI*2;
const list=[...items,{id:'contact',short:'联系',title:'联系任颢天',img:'folio/mark.svg'}];
const dx={report:1.18,editorial:.99,posters:1.06,culture:.90,book:1.10,video:.98,bili:.94,mv:1.06,film:.95,class:.91,activities:.92,emotion:1.04,product:1.08,game:1.18,music:1};
const perPrint=.316;
let offset=0;
const track=list.map((w,i)=>{
 const a=offset,b=a+(w.id==='posters'?(F.prints.length-1)*perPrint:0);
 offset=b+(dx[w.id]||1);
 return {i,w,a,b,id:w.id}
});
const end=track.at(-1).a,at=id=>track.find(s=>s.id===id);
const anchors=track.flatMap(s=>s.id==='posters'?F.prints.map((k,i)=>s.a+perPrint*i):[s.a]);
const films={video:['ttc-final-roadshow',1,51],mv:['best-to-you',4,56],film:['twenty',5,64]};
const tracks=window.portfolioTracks51;
const poses={
 report:['.source-paper img:nth-child(2)','.plot-field'],
 editorial:['.news-object .paper-clip','.news-launch .paper-clip'],
 posters:['.hanging[aria-pressed=true]'],culture:['.rewrite','.wall-strip'],
 book:['.lecture-slide img','.sheet-0 .original-print','.sheet-1 .original-print'],
 video:['.moving-picture'],bili:['.player-host'],mv:['.moving-picture','.self-stage'],film:['.moving-picture'],
 class:['.slide-media'],activities:['.notices img'],emotion:['.proofreading blockquote'],
 product:['.real-app'],game:['.real-app'],music:['.music-cover'],contact:['.fold-mail']
};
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
 book:()=>[paper('atelier/talk.webp','演讲末页','book@talk'),...filmstrip('video',[5,15,23,33,42,0])],
 video:()=>[...filmstrip('video',[7,15,24,36]),bili(0),bili(1),bili(2)],
 bili:()=>[bili(3),bili(0),bili(1),...filmstrip('mv',[7,14,20,26,34,37,46,0])],
 mv:()=>[...filmstrip('mv',[5,14,25,42]),...filmstrip('film',[4,11,21,0])],
 film:()=>[...filmstrip('film',[18,25,35,52]),paper('image27.webp','同伴交往','class'),paper('image26.webp','介绍自己','class?part=1'),paper('image25.webp','回应同伴','class?part=2')],
 class:()=>[paper('image27.webp','动物农场','class'),paper('image25.webp','友谊黄牌','class?part=2'),paper('image34.webp','校园活动','activities?issue=1'),paper('image33.webp','学生推送','activities?issue=2'),paper('image32.webp','心理气象站','activities?issue=3')],
 activities:()=>[paper('image34.webp','活动策划','activities'),paper('image33.webp','校园推送','activities'),txt('终于同意','情绪文案','emotion'),txt('又不想走','模型回复','emotion?response=2')],
 emotion:()=>[txt('终于同意','评测例句','emotion'),txt('又不想走','联系上下文','emotion?response=2'),txt('盼望着','原句批注','product?mode=read'),txt('脚步近了','查看作者','product?mode=authors')],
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
function findingParts(i){
 const [label,p]=F.motives[i];
 return [paper('articles38/image-02.jpg','跳槽动机原图','report@finding'),
  {finding:{label,p},cap:label+' · 跳槽动机提及率',route:'report@finding'},
  paper('articles38/image-00.jpg','跳槽专题','editorial?reason='+i+'&article=mobility')]
}
const joinsName={
 report:'从图鉴到推送',editorial:'中秋与国庆',posters:'企业文化 · 公开可接受',culture:'新书宣传',
 book:'PICK ME 最终路演',video:'B 站视频创作',bili:'粉笔城市 · Best to You',mv:'二十而已，我正要长大',film:'同伴交往课',
 class:'从课堂到校园',activities:'情绪语料与模型评测',emotion:'笔搭子 · 原句批注',product:'三符契 · 逐利贾的七夜来信',game:'潮信 · Tidings',music:'联系任颢天'
};
const emblems=['M20 63 42 17 64 63ZM23 48h38','M30 13a24 24 0 1 0 25 39A27 27 0 0 1 30 13Z','M42 10l7 21L70 38 49 45 42 66 35 45 14 38 35 31Z','M42 7 67 37 42 68 17 37ZM42 24l10 13-10 14-10-14Z','M16 36c10-18 42-18 52 0-10 19-42 19-52 0ZM42 28a8 8 0 1 0 .1 0','M13 44c8-9 17-9 26 0s19 9 30 0M13 32c8-9 17-9 26 0s19 9 30 0','M28 52a19 19 0 1 0 28-26 19 19 0 1 0-28 26ZM42 8v60M12 37h60'];
F.nightMark=day=>'<svg viewBox="0 0 84 76" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="'+emblems[day-1]+'"/></svg>';
function markup(d){
 if(d.finding)return '<span class="stat-plate"><i>图 4.2　/　提及率</i><b>'+d.finding.p.toFixed(1)+'<em>%</em></b><span>'+esc(d.finding.label)+'</span></span>';
 if(d.mail)return '<span class="mailing"><i></i><b></b></span>';
 if(d.day)return '<span class="folded-leaf">'+F.nightMark(d.day)+'<b>'+d.cap+'</b></span>';
 if(d.str)return '<strong>'+d.str+'</strong>';
 if(d.file)return '<span class="negative" style="background-image:url('+d.img+');background-size:cover;background-position:center"></span>';
 return '<img draggable="false" referrerpolicy="no-referrer" decoding="async" src="'+esc(F.leaf(d.img))+'" alt="">'
}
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
 const water=dom('canvas','print-current'),seam=dom('div','splice'),atlas=dom('div','sweep');
 for(const el of [water,atlas]){el.setAttribute('aria-hidden','true');stage.prepend(el)}
 stage.append(seam);
 seam.setAttribute('role','group');
 let parked='';
 function showJoint(pair){
   const key=pair?pair[0]+'|'+pair[1]:'';
   if(parked===key)return;
   parked=key;
   const liveJoint=!!key;
   seam.setAttribute('aria-label',pair?joinsName[pair[0]]||'作品细节':'作品细节');
   seam.querySelectorAll('button').forEach(el=>el.tabIndex=liveJoint?0:-1);
   if(liveJoint&&w<780){
     for(const b of trail.parts){
       const r=b.getBoundingClientRect();if(r.right<12||r.left>w-12)b.tabIndex=-1
     }
   }
   onSpread?.(pair)
 }
 const ctx=water.getContext('2d');
 const css=getComputedStyle(document.documentElement),color=name=>css.getPropertyValue('--'+name).trim();
 const green=color('green'),rust=color('rust'),paperInk=color('ink');
 let w=0,h=0,px=1,frame=0,x=0,goal=0,prev=0;
 let live=false,flight=null,dragging=false,settle=0,heading=0,mapping=false;
 let activeSeam='',trail=[],shown=new Set();
 let gestureX=0,coarse=false,wheeling=0,hover=-1,lensFrame=0;
 let wheelGoal=0,glidingDirection=0,spread=0;
 const panes=new Map(),passages=new Map();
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
   const peak=tracks[player?.index||0].peaks;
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
 function phase(st,d,layer,keep=true){
   const el=focus(st.id);
   const dist=Math.abs(d),sign=Math.sign(d),outer=smooth((dist-.01)/.48);
   const soften=smooth((dist-.012)/.185);
   if(el.hidden)el.hidden=false;
   el.inert=!(st.id===F.id&&dist<.29&&!mapping);
   el.dataset.near=dist<.02?'still':d<0?'before':'after';
   const depth=quiet()?0:outer;
   el.style.transform=dist<.00001&&!layer?'none':'translate3d('+pos(w*d*(.14+outer*.82+.31*layer),2)+'px,'+pos((Math.sin(st.i*3.4)*.1+.016)*h*depth,2)+'px,0) scale('+pos((1-.31*depth)*(1-layer*.47))+')';
   el.style.opacity=String(pos((1-smooth((dist-.09)/.235))*(1-layer)));
   prop(el,'--offset',d);prop(el,'--sail',1-soften);prop(el,'--range',depth);
   if(st.id==='posters')el.expose(clamp((x-st.a)/perPrint,0,F.prints.length-1));
   if(st.id==='culture')el.reveal(d);
   if(el.pose)el.pose(d,depth);
   if(keep)shown.add(el);
   return el
 }
 // A print's hit region stays where it was before the lens arrived.
 // Crossing a line of shots cannot make the neighbour chase the pointer.
 let strengths=[],restBoxes=[],lastLens=0;
 function resetLens(){
    hover=-1;lastLens=0;strengths=[];
    if(lensFrame){cancelAnimationFrame(lensFrame);lensFrame=0}
 }
 function magnify(now){
    lensFrame=0;
    if(!live||quiet()||seam.hidden||dragging||flight||!parked){resetLens();return}
    const dt=lastLens?clamp(now-lastLens,5,50):16;lastLens=now;
    let changed=false;
    for(let i=0;i<trail.parts.length;i++){
      const aim=hover===i?1:0,v=lerp(strengths[i]||0,aim,1-Math.exp(-dt/79));
      strengths[i]=Math.abs(v-aim)<.01?aim:v;
      if(strengths[i]!==aim)changed=true
    }
    if(changed)lensFrame=requestAnimationFrame(magnify);else lastLens=0;
    if(!frame)paint()
 }
 function pointAt(i){
   if(i===hover)return;
   hover=i;
   if(!lensFrame)lensFrame=requestAnimationFrame(magnify)
 }
 function pick(e){
   if(!parked||!live||dragging||flight||seam.inert||seam.hidden||e.target.closest('.join-label'))return -1;
   const bounds=stage.getBoundingClientRect(),cx=e.clientX-bounds.left,cy=e.clientY-bounds.top;
   let candidate=-1,score=Infinity;
   for(const [i,r] of restBoxes.entries()){
     if(!r)continue;
     const dx=cx-r.x,dy=cy-r.y,c=Math.cos(r.a),s=Math.sin(r.a);
     const u=(dx*c+dy*s)/r.w,v=(dy*c-dx*s)/r.h;
     if(Math.abs(u)>.535||Math.abs(v)>.545)continue;
     const d=u*u+v*v;
     if(d<score){candidate=i;score=d}
   }
   if(candidate>=0)return candidate;
   return trail.parts.indexOf(e.target.closest('.imprint'))
 }
 stage.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'&&parked&&!e.buttons)pointAt(pick(e))
 });
 stage.addEventListener('pointerleave',()=>{if(hover!==-1)pointAt(-1)});
 seam.addEventListener('focusin',e=>{
   if(e.target.matches(':focus-visible'))pointAt(trail.parts.indexOf(e.target))
 });
 seam.addEventListener('focusout',()=>pointAt(-1));
 stage.addEventListener('click',e=>{
   if(e.defaultPrevented||e.target!==stage||!e.detail||e.pointerType!=='mouse')return;
   const i=pick(e);
   if(i!==-1)openBridge(trail.ds[i].route,i)
 });
 function openBridge(path,index){
  const [id,action]=path.split('@');
  if(action==='finding'){F.actions.motiveProof();return}
  if(action){if(F.id!==id)F.go(id);
    if(action==='comic')F.actions.comic();else if(action==='talk')F.zoom([['assets/atelier/talk.webp','演讲末页']]);else F.actions.spread({dataset:{page:action}});return}
  const [k,q]=id.split('?'),data=trail.ds[index];
  const lift=parked&&!quiet()&&!data.str&&!data.finding&&!(q||'').includes('article=')&&
   ['posters','culture','book','video','bili','mv','film','class','activities','game','music'].includes(k);
  let shot;
  if(lift){
    const b=trail.parts[index],r=b.getBoundingClientRect(),area=stage.getBoundingClientRect();
    const angle=Number(/rotateZ\(([-\d.]+)/.exec(b.style.transform)?.[1]||0);
    shot={index,data,scene:k,cross:activeSeam,x:r.x+r.width*.5-area.left,y:r.y+r.height*.5-area.top,
          w:r.width,h:r.height,angle,opacity:trail.parts.map(p=>Number(p.style.opacity||1))};
  }
  F.go(k,new URLSearchParams(q));
  if(shot&&flight&&!flight.wide){
     flight.shot=shot;flight.ms=clamp(flight.ms+95,660,1030)
  }
 }
 function bindJoin(id,into){
  const finding=id==='report'&&(F.reportView==='move'||(F.id==='editorial'&&F.params.has('reason')));
  const key=finding?'finding-'+F.moveReason:id;
  if(activeSeam===key)return;
  if(!passages.has(key)){
   const ds=finding?findingParts(F.moveReason):joins[id](),strip=!!ds.find(d=>d.file);
   const run=dom('div','imprints'+(strip?' strip':''));
   run.dataset.cross=id;
   if(finding)run.dataset.transfer='reason';
   for(const [i,d] of ds.entries()){
    const b=dom('button','imprint'+(d.day?' letter-shape':'')+(d.str?' ink-word':'')+(d.file?' frame-art':''),markup(d)+'<small>'+esc(d.cap||'')+'</small>');
    b.tabIndex=-1;b.setAttribute('aria-label',d.cap||into.short);b.dataset.chase='';
    b.onclick=e=>{
      const idx=e.detail&&e.pointerType==='mouse'?pick(e):-1;
      openBridge(idx>=0?ds[idx].route:d.route,idx>=0?idx:i)
    };run.append(b);
   }
   const more=dom('button','join-label','<span>'+(finding?'第四章的跳槽专题':joinsName[id])+'</span>'+icon('arrow'));
   more.tabIndex=-1;more.onclick=()=>F.go(into.id);run.append(more);
   passages.set(key,{run,ds,strip,parts:$$('.imprint',run),more,finding});
  }
  activeSeam=key;resetLens();restBoxes=[];const obj=passages.get(key);
  seam.replaceChildren(obj.run);trail=obj;
 }
 /* As an issue opens, its first sheet is temporarily carried by the
    binding. Rectangles are read from the actual edition, so a mobile
    or a landscape proof ends in the same place that it started. */
 const lead={
   report:[1,3],editorial:[0,2],posters:[0,3],culture:[1,2],
   book:[0,6],video:[2,4],bili:[1,10],mv:[2,7],film:[1,4],
   class:[0,2],activities:[0,2],emotion:[0,2],product:[0,6],game:[1,2],music:[0,1]
 };
 function envelope(src,finding=false){
  const node=panes.get(src);
  if(!node||node.hidden)return;
  let e;
  const origins=finding?[src==='report'?'.reason[aria-pressed=true] b':'.pull-proof b',...poses[src]]:poses[src];
  for(const selector of origins){
   const a=$(selector,node);
   if(a&&a.offsetWidth&&a.offsetHeight){e=a;break}
  }
  if(!e)return;
  const box=e.getBoundingClientRect(),r=stage.getBoundingClientRect();
  return {x:box.x+box.width/2-r.left,y:box.y+box.height/2-r.top,w:box.width,h:box.height}
 }
 /* At rest the strip opens to the aspect ratio of the screen. On a
    phone the same pieces fold into two arcs or a vertical cutting table.
    Their centres stay on-screen so every original remains a tap target. */
 function table(mode,i,count,finding){
   const portrait=w<710||w/h<.95;
   const u=i-(count-1)/2;
   let ix=0,iy=0,size=0,r=.70,az=0,cap=1;
   const row=(a,x,y,gap,bend=0)=>{ix=x+a*gap;iy=y+Math.abs(a)*bend};
   if(portrait){
    const t=Math.min(1,h/w*.67);
    if(finding){
      if(i===1){ix=.50;iy=.645;size=.67*t;r=1.39;cap=0}
      else{ix=i===0?.263:.737;iy=i===0?.278:.241;size=.426*t;az=i===0?-7:7;r=.704}
    }else if(mode==='book'||mode==='video'||mode==='mv'||mode==='film'){
      const single=count%2;
      if(single&&i===0){ix=.5;iy=.124;size=.49*t;az=-2}
      else{
        const slot=i-single,rank=Math.floor(slot/2),col=slot%2;
        ix=col?.732:.268;iy=.123+single*.203+rank*.203+(col?.013:-.013);
        size=.426*t;az=1.9*Math.sin(3*rank+col*3)
      }
      r=16/9
    }else if(mode==='bili'){
      if(i<3){
        row(i-1,.5,.128,.307,.017);size=.305;r=1.49;az=(i-1)*6
      }else{
        const c=i-3;
        ix=.5+(c%4-1.5)*.237;iy=.378+Math.floor(c/4)*.292+.021*Math.sin(c*1.6);
        size=.222;r=.222*w/(h*.248)
      }
    }else if(mode==='product'){
      const a=i<3?i-1:i-4.5;
      row(a,.5,i<3?.227:.603,i<3?.30:.239,.028);
      r=.672;size=(i<3?.31:.254)*t;az=a*8;cap=0
    }else if(mode==='game'){
      if(i<2){ix=i?.68:.32;iy=.228;size=.316*t;r=.685;az=i?8:-8;cap=0}
      else{const a=i-3.5;ix=.5+a*.234;iy=.623+.045*Math.sin(a*3);size=.228;r=1;az=a*5.5}
    }else if(mode==='emotion'){
      ix=i%2?.635:.345;iy=.118+i*.193;size=.57;r=2.14
    }else if(mode==='activities'){
      row(i%2-.5,.5,i<2?.257:.637,.437);
      if(i<2){size=.359*t;az=i?6:-6;r=.73}
      else{size=.424;r=1.48;iy+=i===3?.056:-.019}
    }else{
     const start=mode==='report'?3:2;
     const first=i<start,col=first?i:i-start,num=first?start:count-start;
     const a=col-(num-1)*.5;
     row(a,.5,first?.211:.593,num===3?.316:.445,.035);
     size=(num===3?.28:.38)*t;az=a*7+(first?-2:3);
     if(mode==='class'&&first){r=16/9;size=.43;iy=.184}
     if(mode==='class'&&!first){iy=.531;r=.592}
     if(mode==='report'&&i===3)r=.633;
     if(mode==='posters'||mode==='editorial'||mode==='culture'){
      r=mode==='culture'&&i===3?.422:mode==='culture'&&i===2?.713:mode==='posters'&&i===1?.67:mode==='editorial'&&i<2?.70:.564
     }
    }
    const width=Math.min(w*size,h*(finding?.342:mode==='product'?.298:mode==='game'?.284:mode==='emotion'?.167:mode==='bili'?.254:r>1.4?.148:.304)*r);
    return {x:w*(ix-.5),y:h*(iy-.436),width,height:width/r,az,cap}
   }
   if(['book','video','mv','film'].includes(mode)){
     const size=Math.min(w*(.201+.021*Math.cos(u*1.3)),h*.475);
     const angle=u*(mode==='film'?.8:1.07)+(mode==='video'?.25:0);
     return {x:u*w*(.786/(count-1)),y:h*.148*Math.sin(angle),width:size,height:size*9/16,az:Math.cos(angle)*7,cap:1}
   }
   if(mode==='bili'){
      return {x:u*w*.088,y:h*.088*Math.sin(u*.72+.5),width:w*.079,height:h*(i<3?.286:.438),az:0,cap:1}
   }
   if(mode==='game'){
     const a=i<2?w*.136:w*.163,b=Math.min(a,h*(i<2?.208:.329));
     return {x:u*w*.153,y:h*.12*Math.sin(u*1.3),width:b,height:b*(i<2?1.45:1),az:Math.sin(u*.84)*7,cap:i<2?0:1}
   }
   if(mode==='activities'){
     return {x:u*w*.219,y:h*.095*Math.sin(u*2.75),width:w*.202,height:h*.43,az:i<2?i?4:-5:0,cap:1}
   }
   return null
 }
 // Lift the exact shot, proof or letter the reader picked, including its
 // current magnification. Only its neighbours fade back into the binding.
 function placeShot(shot,t){
    const {index,data,scene}=shot;
    const b=trail.parts[index];
    const fade=smooth(t/.39),finish=smooth((t-.26)/.674);
    let target=envelope(scene);
    if(scene==='book'&&data.img){
      const sel=data.img.endsWith('banner.png')?'.sheet-1 .original-print':'.sheet-0 .original-print';
      const el=$(sel,panes.get('book')||stage);
      if(el?.offsetWidth){
        const r=el.getBoundingClientRect(),a=stage.getBoundingClientRect();
        target={x:r.x-a.left+r.width*.5,y:r.y-a.top+r.height*.5,w:r.width,h:r.height}
      }
    }
    const middle={x:lerp(shot.x,w*.50,.57),y:lerp(shot.y,h*.46,.57),w:Math.max(shot.w,Math.min(.55*w,h*.81)),h:shot.h};
    middle.h=Math.min(middle.w*shot.h/shot.w,h*.78);
    if(data.day){middle.w=middle.h*.72;middle.y=h*.49}
    if(!target||!target.w||!target.h)target=middle;
    if(data.day){
       target.h=Math.min(target.h,h*.85);target.w=Math.min(target.w,target.h*.84)
    }
    const a=smooth(t/.46);
    const coord=key=>lerp(lerp(shot[key],middle[key],a),target[key],finish);
    const cx=coord('x'),cy=coord('y'),bw=Math.max(2,coord('w')),bh=Math.max(2,coord('h'));
    seam.inert=true;seam.hidden=false;seam.style.opacity='1';
    trail.more.style.opacity=String(1-fade);
    for(const [j,p] of trail.parts.entries()){
      prop(p,'--reveal',0);
      if(j!==index)p.style.opacity=String((1-fade)*shot.opacity[j])
    }
    b.style.width=pos(bw,1)+'px';b.style.height=pos(bh,1)+'px';
    b.style.zIndex='128';
    b.style.transform='translate3d('+pos(cx-bw*.5,1)+'px,'+pos(cy-bh*.5,1)+'px,0) perspective(1400px) rotateZ('+pos(shot.angle*(1-a))+'deg) rotateY('+(data.day?pos(-78*finish):0)+'deg)';
    b.style.opacity=String(1-smooth((t-(data.day?.44:.62))/(data.day?.36:.32)));
 }
 function bridge(l,r,k,alpha){
  if(flight?.shot&&flight.shot.cross===activeSeam){
    placeShot(flight.shot,flight.t);
    return
  }
  if(l===r||alpha<.001||quiet()){
    seam.hidden=true;resetLens();return
  }
  const mode=l.id,left=k<=.5,side=left?l.id:r.id;
  const n=Math.min(k,1-k);
  bindJoin(mode,r);seam.hidden=false;
  const {parts,ds,strip,more,finding}=trail;
  const source=n<.29?envelope(side,finding):null;
  const count=parts.length,m=(count-1)*.5,thin=w<710||w/h<.95;
  const unfold=spread*smooth((n-.167)/.26);
  trail.run.classList.toggle('leaf-table',unfold>.7);
  trail.run.classList.toggle('portrait',thin);
  const u=(k-.5)*2,opening=smooth((n-.075)/.296);
  const centerX=w*(.5-u*.424);
  const centerY=h*(thin?.436:.445);
  const focusIndex=finding?1:lead[mode][left?0:1];
  const line=strip?Math.min(w*(thin?.45:.252),h*.56):Math.min(w*(thin?.36:.189),h*.375);
  const full=Math.min(h*(thin?.51:.619),w*(thin?.76:.356));
  const origin=source||{x:w*(left?.35:.65),y:h*.49,w:w*.35,h:h*.5};
  const px=lerp(origin.x,centerX,smooth((n-.135)/.164));
  const py=lerp(origin.y,centerY,smooth((n-.135)/.174));
  seam.style.opacity=String(pos(alpha));
  seam.inert=alpha<.78||n<.255;seam.dataset.kind=strip?'film':'print';
  for(let i=0;i<count;i++){
    const data=ds[i],b=parts[i],j=i-m;
    const shifted=i-(m+u*count*.28),ad=Math.abs(shifted),sign=Math.sign(shifted);
    const spreadScale=thin?.81:1;
    let y=-Math.cos(shifted*.91)*h*.08;
    let x=j*line;
    let z=1/(1+.13*ad*ad);
    let az=sign*9*Math.min(1,ad*.7),ay=sign*-21;
    let height=full,width=height*(data.img?.includes('banner')?.41:.702);
    let level=68-Math.round(ad*10);
    let opacity=1;
    let cap=0;
    switch(mode){
     case 'report':{
      if(finding){
       x=j*(thin?w*.575:Math.min(w*.319,h*.69));
       y=j*full*-.07;az=j*9;ay=-j*17;
       z=i===1?1:.86;
       if(i===1){width=Math.min(w*.548,h*.55);height=width*.717;az=ay=0;cap=0;level=102}
       else{width=full*.706;cap=thin?0:1}
       break
      }
      // A reader's fan. At its widest the chapter chart is nearest.
      const a=shifted*.272;
      x=Math.sin(a)*line*3.68+u*line*1.19;
      y=(1-Math.cos(a))*h*.96-h*.014;
      az=shifted*10;ay=-shifted*15;z=1.05-.092*ad;
      width=full*(i===3?.591:.707);
      if(i===3)height=full;
      cap=clamp(1-ad);
      break
     }
     case 'editorial':{
       x=j*line*.9;az=7*Math.sin(j*1.5+u);ay=-44*Math.sin(shifted);
       y=Math.sin(j*1.6-u)*full*.18;
       width=full*(i===1?2/3:9/16);z=1.08-.115*ad;
       if(i===0)width=full*.7;
       break
     }
     case 'posters':{
       x=j*line*.888+line*Math.sin(j)*.28;
       y=(i%2?-.087:.135)*full;
       width=full*(i<2?2/3:9/16);
       z=i===1||i===3?1.0:.69;
       if(i%2)level+=10;
       az=i%2?(i===1?-7:5):i===2?0:j*6;ay=-shifted*12;
       break
     }
     case 'culture':{
       x=j*line*1.11;
       y=full*Math.sin(shifted*1.65)*.105;
       width=full*[.562,.562,.706,.403][i];az=7*Math.sin(i*2.7);ay=i%2?-18:21;
       z=1.03-.095*ad;cap=0;
       break
     }
     case 'book':{
       // The vertical roll-up opens onto the horizontal edit.
       const angle=(shifted*.75-u);
       width=line*1.28;height=width*9/16;
       if(i===0){width=line*1.28;height=width*.5625}
       x=shifted*line*1.04+u*line*1.48+.26*line*Math.tanh(shifted);
       y=-Math.cos(angle)*.097*h+.028*h;
       az=8*Math.sin(angle);ay=-Math.sin(shifted*.72)*32;
       z=1.22-.18*Math.min(2.2,ad);cap=ad<2?1:0;
       break
     }
     case 'video':{
       // The final cut is joined to the first independent post.
       width=line*1.28;height=width*.5625;
       x=j*line; y=h*Math.sin(shifted*.89)*.145;az=Math.cos(shifted*.89)*10;
       ay=-22*Math.sin(shifted*1.1);
       z=1.13-.16*Math.min(1.65,ad);cap=data.file?1:0;
       break
     }
     case 'bili':{
       // A contact sheet fans out into tall frames of the chalk city.
       const t=clamp((k-.2)*1.78);
       x=j*w*(thin?.206:.102);
       height=full*(i<3?.62:1);
       width=w*(thin?.198:.097);
       y=full*.129*Math.sin(shifted*.72+u+.5);
       az=0;ay=-16*Math.sin(shifted*.63);z=1-.04*Math.abs(shifted);
       b.style.setProperty('--reel-cut',pos(.54+.42*t));
       break
     }
     case 'mv':{
       const a=(shifted+.6)*.61;
       width=line*1.27;height=width*9/16;
       x=j*line*.88;
       y=Math.sin(a-u*1.5)*.21*h;
       az=11*Math.cos(a-u*1.5);ay=-22*Math.sin(shifted);
       z=1.17-.14*Math.min(2.4,ad);cap=1;
       break
     }
     case 'film':{
       width=line*1.48;height=width*9/16;
       x=j*line*.83;az=6*Math.sin(i*2.5+u);ay=-24*Math.sin(shifted*.72);
       const wobble=Math.sin(i*1.76);
       y=wobble*full*.15;z=1.12-.21*Math.min(2.1,ad);
       if(data.file&&ad<1.1)cap=1;
       break
     }
     case 'class':{
       x=j*line*1.035;
       y=full*.128*Math.sin(j*2.4+u);az=j*7;
       width=full*(i<2?1.18:.68);height=i<2?width*.5625:full;
       z=1-.137*ad;ay=-11*shifted;
       break
     }
     case 'activities':{
       x=full*(j*.66)*spreadScale;
       y=full*(i===1?.055:i===2?-.16:.125);
       az=(i===1?3:i<=1?-9:0);ay=i<=1?-j*10:0;
       z=i<=1?.75:1;cap=0;
       break
     }
     case 'emotion':{
       width=line; x=j*line*1.17;
       y=h*(.11*Math.sin(shifted*2.2));
       az=0;ay=0;z=1+Math.sin(i*2.27)*.12;
       cap=thin?0:1;break
     }
     case 'product':{
       const span=Math.min(.136*w,full*.393);
       width=span*1.35;height=width*1.52;
       if(thin){width=.26*w;height=width*1.54}
       x=Math.sin(j*.20)*span*(thin?6.32:4.92);
       y=(1-Math.cos(shifted*.34))*height*.48-height*.1;
       z=1-.06*ad;az=shifted*9;ay=-shifted*8;
       break
     }
     case 'game':{
       x=j*line*1.1; y=h*(.088*Math.sin(shifted*1.19));
       width=height*(data.day?.56:.92);az=Math.sin(shifted*.85-.5)*10;ay=-shifted*16;
       z=1.05-.15*ad;break
     }
     case 'music':{
       const fold=smooth((k-.18)/.48);
       const h0=full*(thin?.82:.91);
       x=0;y=0;az=-8+fold*13;
       height=i?h0*.64:h0;width=h0;
       ay=i?(1-fold)*123:-fold*144;
       z=1-.14*Math.sin(fold*Math.PI);opacity=i?(fold>=.57?1:0):(fold<.57?1:0);
       level=i?65:60;
       break
     }
    }
    if(unfold>.0001&&mode!=='music'){
       const v=table(mode,i,count,finding);
       if(v){
         x=lerp(x,v.x+u*w*.424,unfold);y=lerp(y,v.y,unfold);
         width=lerp(width,v.width,unfold);height=lerp(height,v.height,unfold);
         ay*=1-unfold;az=lerp(az,v.az,unfold);z=lerp(z,1,unfold);cap=lerp(cap,v.cap,unfold)
       }
    }
    restBoxes[i]={x:px+x,y:py+y,w:Math.max(1,width*z),h:Math.max(1,height*z),a:az*Math.PI/180};
    if(strengths.length&&mode!=='music'&&!dragging&&!flight){
      const boost=strengths[i]||0;
      let push=0;
      for(let m=0;m<strengths.length;m++){
        const dist=i-m;
        if(dist)push+=Math.sign(dist)*Math.exp(-Math.abs(dist)*.38)*strengths[m]
      }
      x+=push*line*.46;
      if(boost>.001){
        z=lerp(z,Math.max(z,strip&&!thin?(mode==='bili'?1.13:1.65):1.14),boost);
        ay*=1-boost;az*=1-boost;
        if(mode==='bili'&&!thin){width=lerp(width,w*.251,boost);height=lerp(height,w*.146,boost)}
        y*=1-boost*.37;level=i===hover?124:level+boost*43;cap=Math.max(cap,boost);
        x+=boost*clamp(-(px+x-w*.5)*.178,-width*.3,width*.3);
        if(unfold>.55&&strip)x=clamp(px+x,width*z*.5+8,w-width*z*.5-8)-px;
      }
    }
    const isHero=i===focusIndex;
    const part=smooth((n-.067-Math.min(3,Math.abs(i-focusIndex))*.023)/.243);
    const progress=isHero?smooth((n-.113)/.213):part;
    const ow=finding&&isHero?Math.max(24,origin.w*1.17):origin.w;
    const oh=finding&&isHero?ow*height/width:origin.h;
    const rw=isHero?lerp(ow,width*z,progress):width*z*(.48+.52*part);
    const rh=isHero?lerp(oh,height*z,progress):height*z*(.48+.52*part);
    if(finding&&isHero)prop(b,'--print-grown',smooth((n-.2)/.135));
    const angle=lerp(isHero?0:30*sign*(left?1:-1),az,part);
    const yaw=lerp(isHero?0:sign*(left?44:-44),ay,part);
    const cx=px+x*(isHero?progress:part);
    const cy=py+y*(isHero?progress:part);
    const depth=n<.29&&isHero?100:level;
    // Rasterise each print once at its open size. Position and magnification
    // change together without forcing image layout on every wheel event.
    const bw=Math.max(1,width),bh=Math.max(1,height);
    b.style.width=pos(bw,1)+'px';b.style.height=pos(bh,1)+'px';
    b.style.zIndex=String(Math.round(depth));
    b.style.transform='translate3d('+pos(cx-bw/2,2)+'px,'+pos(cy-bh/2,2)+'px,0) perspective('+Math.max(900,w*1.37)+'px) rotateZ('+pos(angle,2)+'deg) rotateY('+pos(yaw,2)+'deg) scale('+pos(rw/bw)+','+pos(rh/bh)+')';
    b.style.opacity=String(pos(clamp(opacity*(isHero?1:smooth((part-.11)/.81)))));
    b.style.pointerEvents=n<.254||opacity<.41?'none':'';
    prop(b,'--reveal',cap*smooth((n-.28)/.19));
  }
  more.style.opacity=String(pos(smooth((n-.295)/.145)));
  more.style.translate=pos(-u*111,2)+'px 0px'
 }
 /* A long jump pulls out to the same objects, never loading video players
    or embedded apps just because they pass the centre for one frame. */
 let objects=[];
 function glide(alpha){
   if(alpha<.001){atlas.hidden=true;return}
   if(!objects.length){
    objects=track.map(({w:item,id})=>{
      const btn=dom('div','drift-object',id==='contact'?'<img src="folio/mark.svg" alt="">':F.art(item));
      atlas.append(btn);return btn
    })
   }
   atlas.hidden=false;atlas.style.opacity=String(alpha);
   const thin=w<740;
   objects.forEach((o,i)=>{
     const s=track[i],distance=x<s.a?s.a-x:x>s.b?s.b-x:0;
     const d=distance===0?0:Math.sign(distance)*(Math.abs(distance)**.78);
     if(Math.abs(d)>3.4){o.hidden=true;return}
     o.hidden=false;
     const q=Math.abs(d),cx=w*(.5+d*(thin?.394:.238)),cy=h*(.50+.128*Math.sin(1.71*d+i*.66)-.04*Math.cos(d*3.6));
     const edge=Math.min(w*(thin?.58:.298),h*.61);
     const m=1.02/(1+.38*q*q);
     o.style.height=edge+'px';o.style.width=edge+'px';
     o.style.zIndex=String(Math.round(85-q*15));
     o.style.transform='translate3d('+pos(cx-edge*.5,1)+'px,'+pos(cy-edge*.5,1)+'px,0) perspective(1200px) rotateY('+pos(-d*16,1)+'deg) rotateZ('+pos(6*Math.sin(2.81*i)+3*d,1)+'deg) scale('+pos(m)+')';
     o.style.opacity=String(clamp(1.06-.18*q))
   })
 }
 function paint(){
   if(!live)return;
   const {l,r,k,near}=locate(x);
   const depth=quiet()?0:flight?.wide?smooth(Math.min(flight.t,1-flight.t)*4.6):0;
   const keep=shown;shown=new Set();
   const midway=quiet()?0:smooth((Math.min(k,1-k)-.06)/.163)*(1-depth);
   const present=(!flight?.wide||depth<1);
   if(present){
     if(k<.391)phase(l,-k,depth);
     if(r!==l&&k>.609)phase(r,1-k,depth)
   }
   for(const el of keep)if(!shown.has(el))isolate(el);
   stage.classList.toggle('crossing',midway>.04||depth>.4);
   stage.classList.toggle('moving',Math.abs(x-goal)>.001||!!flight||dragging);
   bridge(l,r,k,midway);
   glide(depth);
   const idle=l.id==='posters'?.32:l.id==='culture'?.115:l.id==='editorial'?.145:l.id==='emotion'?.18:l.id==='music'?(F.vinyl?.()?.playing ? .29:.105):l.id==='class'?.1:l.id==='activities'?.14:0;
   drawFlow(k,Math.max(midway*.83,idle*(1-k),depth*.92),l.id,l.i);
   if((!flight||flight.hand)&&near.id!==F.id)activate(near.id);
   if(near.id==='posters'&&(!flight||flight.hand)&&F.id==='posters'&&x>=near.a&&x<=near.b){
     const print=F.prints[clamp(Math.round((x-near.a)/perPrint),0,F.prints.length-1)];
     if((F.params.get('print')||F.prints[0])!==print)F.query(print===F.prints[0]?{}:{print})
   }
   const stopped=!flight&&!dragging&&!mapping&&Math.abs(goal-x)<.00001;
   showJoint(stopped&&!quiet()&&l!==r&&k>.36&&k<.64?[l.id,r.id]:null);
   position(l.i,r.i,k);
 }
 function nextFrame(){if(!frame)frame=requestAnimationFrame(tick)}
 function tick(time){
  frame=0;if(!live)return;
  const dt=prev?clamp(time-prev,5,56):16.67;
  prev=time;
  const candidate=locate(goal),liveOpen=flight?.unfold||(!flight&&!dragging&&!mapping&&!heading&&candidate.k>.36&&candidate.k<.64);
  const aim=liveOpen?1:0;
  spread=lerp(spread,aim,1-Math.exp(-dt/68));
  if(Math.abs(spread-aim)<.008)spread=aim;
  if(flight){
   let u=clamp((time-flight.start)/flight.ms);
   const t=flight.hand?(1-flight.impulse)*smooth(u)+flight.impulse*(1-(1-u)**2):flight.wide?smooth(u):u<.4?u*u*3.125:1-.5*((1-u)/.6)**3;
   x=lerp(flight.startX,goal,t);flight.t=t;
   if(u>=1||quiet()){x=goal;flight=null}
  }else if(quiet()||Math.abs(x-goal)<.00011)x=goal;
  else x=lerp(x,goal,1-Math.exp(-dt/(dragging?26:84)));
  paint();
  if(flight||x!==goal||spread!==aim)nextFrame();else{prev=0;stage.classList.remove('moving')}
 }
 function stop(){
  clearTimeout(settle);resetLens();cancelAnimationFrame(frame);frame=0;flight=null;dragging=false;prev=0;heading=0;glidingDirection=0;
 }
 function start(id){
   stop();spread=0;x=goal=getPoint(id);live=true;stage.classList.add('unbound');paint()
 }
 function leave(keep){
   stop();live=false;showJoint(null);stage.classList.remove('unbound','moving','crossing');
   for(const el of shown){
    el.style.removeProperty('opacity');el.style.removeProperty('transform');
    for(const k of ['--sail','--offset','--range'])el.style.removeProperty(k);
    if(el!==keep)isolate(el)
   }
   shown.clear();seam.hidden=atlas.hidden=true;ctx.clearRect(0,0,w,h)
 }
 function seek(id,instant=false){
   const dest=getPoint(id);
   if(!live||instant||quiet()||Math.abs(x-dest)<.002){start(id);return}
   stop();goal=dest;
   const dist=Math.abs(x-goal),pair=locate(x).near;
   const wide=Math.abs(at(id).i-pair.i)>1||dist>2.14;
   flight={start:performance.now(),startX:x,t:0,ms:wide?clamp(810+dist*51,900,1380):clamp(350+451*dist,425,1070),wide};
   nextFrame()
 }
 function stopByHand(){
   clearTimeout(settle);resetLens();
   if(flight){flight=null;goal=x;paint()}
 }
 function finish(){
   if(!live)return;
   stop();
   spread=0;if(quiet()||parked)goal=getPoint(F.id);
   x=goal;paint()
 }
 function hold(dir){
   if(!live||quiet()||parked||dragging||mapping||flight)return false;
   const s=at(F.id),l=dir<0?track[s.i-1]:s,r=dir<0?s:track[s.i+1];
   if(!l||!r)return false;
   stop();
   goal=lerp(l.b,r.a,dir<0?.51:.49);
   const distance=Math.abs(goal-x);
   flight={start:performance.now(),startX:x,t:0,ms:clamp(300+425*distance,445,965),hand:true,unfold:true,impulse:.25};
   nextFrame();return true
 }
 function rest(byDrag=false){
   clearTimeout(settle);
   if(!live||dragging||flight)return;
   const {l,r,k}=locate(goal),gap=Math.min(k,1-k);
   const travel=goal-gestureX,start=nearest(gestureX);
   const heading2=Math.sign(travel);
   const held=byDrag&&!quiet()&&w>=780&&gap>.384&&l.id!=='music';
   const origin=locate(gestureX),wasHalf=Math.min(origin.k,1-origin.k)>.33;
   if(held&&!wasHalf){
     goal=lerp(l.b,r.a,clamp(k,.432,.568))
   }else{
     let dest=nearest(goal);
     if(wasHalf&&Math.abs(travel)>.02&&origin.l===l&&origin.r===r)dest=heading2>0?r.a:l.b;
     if(start===dest&&!wasHalf&&Math.abs(travel)>(byDrag?.123:coarse?.062:.123)){
       const next=heading2>0?anchors.find(v=>v>start+.001):[...anchors].reverse().find(v=>v<start-.001);
       if(next!=null)dest=next
     }
     goal=dest;
   }
   // Finish on the same curve a visitor was following. A single mouse notch
   // should give time to read the joint, with no lock if input resumes.
   const distance=Math.abs(goal-x);
   if(!quiet()&&distance>.055){
     const impulse=byDrag?.74:Math.min(.62,Math.max(.08,Math.abs(wheelGoal-x)*1.8));
     flight={hand:true,unfold:held&&!wasHalf,start:performance.now(),startX:x,t:0,impulse,
      ms:byDrag?clamp(191+422*distance,230,599):clamp(190+446*distance,255,724)}
   }
   glidingDirection=byDrag?0:heading;
   coarse=false;heading=0;nextFrame()
 }
 function delta(pxInput,horizontal){
  if(!live)return;
  const t=performance.now(),abs=Math.abs(pxInput),mult=horizontal?1.18:1.58;
  const resume=flight?.hand&&t-wheeling<308&&glidingDirection===Math.sign(pxInput);
  stopByHand();
  if(resume){
    heading=glidingDirection;
    goal=heading>0?Math.max(wheelGoal,x):Math.min(wheelGoal,x);
  }
  const movement=clamp(pxInput*mult/clamp(w*.75,700,1090),-.45,.45);
  const sign=Math.sign(movement);
  if(!resume&&(t-wheeling>230||!heading||heading!==sign)){
    if(heading&&sign!==heading)goal=x;
    gestureX=goal;coarse=false
  }
  wheeling=t;coarse||=abs>=52;heading=sign;
  wheelGoal=goal=clamp(goal+movement,0,end);
  if(!dragging){settle=setTimeout(rest,158);nextFrame()}
 }
 function begin(){
   stopByHand();dragging=true;gestureX=x;goal=x;heading=0;glidingDirection=0;coarse=false;
   return x
 }
 function dragTo(startX,d,velocity=0){
   if(!dragging)return;
   let target=clamp(startX+d*1.115,0,end);
   heading=Math.sign(target-goal)||heading;goal=target;nextFrame()
 }
 function release(speed,cancel=false){
   if(!dragging)return;dragging=false;
   if(!cancel)goal=clamp(goal+clamp(speed*.218,-.71,.71),0,end);
   if(cancel){goal=nearest(x);nextFrame();return}
   if(w<780&&Math.abs(speed)>.6){
      let tar=nearest(goal);
      if(Math.abs(tar-x)<.05)tar=speed>0?anchors.find(t=>t>x+.05):anchors.filter(t=>t<x-.05).pop();
      if(tar!=null)goal=tar
   }
   rest(true)
 }
 function selectPrint(i){
   F.go('posters',i?{print:F.prints[i]}:{},true)
 }
 function homeward(){return x<.02&&goal<.02}
 function stepStop(dir){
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
 // Warm only the adjoining bindings, after first paint. Never start a
 // video, app or third-party request on behalf of a passing frame.
 const buffer=new Map();
 let plan=0;
 function prime(id){
   const token=++plan;
   if(quiet()||document.hidden||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return;
   const s=at(id==='home'?'report':id);
   if(!s)return;
   const warm=()=>{
     if(token!==plan||document.hidden)return;
     const ps=[s,track[s.i-1]].filter(Boolean);
     for(const p of ps)for(const d of joins[p.id]?.()||[]){
       const src=F.leaf(d.img);
       if(!src?.startsWith('assets/')||buffer.has(src))continue;
       const im=new Image();im.fetchPriority='low';im.decoding='async';im.src=src;buffer.set(src,im);
       if(buffer.size>28)buffer.delete(buffer.keys().next().value)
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
 resize();atlas.hidden=seam.hidden=true;
 return {start,leave,go:seek,stop,finish,hold,delta,begin,dragTo,release,homeward,selectPrint,stepStop,map,unmapped,
  enabled:()=>live,active:id=>!!at(id),sweeping:()=>!!flight?.wide,
  get position(){return x},get target(){return goal},get unsettled(){return !!(frame||flight||Math.abs(x-goal)>.0003)},track}
};
})();
