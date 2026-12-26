/* The five channels follow the ordered data series on p.7.
   On the cover they are decorative strokes. Only the labelled plot encodes the actual percentages. */
(() => {
 const F=window.Folio,{$, $$, quiet, animate}=F;
 const intro=$('#home'),canvas=$('.tides'),ctx=canvas.getContext('2d',{alpha:true});
 const cover=$('.volume'), book=$('.floating-object');
 let width=0,height=0,pixel=1,frame=0,start=0,previous=0,shown=1,idle=0;
 const cursor={x:.5,y:.5},pos={x:.5,y:.5};
 const styles=getComputedStyle(document.documentElement);
 const color=name=>styles.getPropertyValue('--'+name).trim();
 const colors=['green','green','rust','green','muted'].map(color);
 const density=[42,26,12,9,8];
 const clamp=a=>Math.min(1,Math.max(0,a));
 function resize(){
   const rect=canvas.getBoundingClientRect();
   if(rect.width<2||rect.height<2)return;
   pixel=Math.min(devicePixelRatio||1,1.8);
   width=rect.width;height=rect.height;
   canvas.width=Math.round(width*pixel);canvas.height=Math.round(height*pixel);
   ctx.setTransform(pixel,0,0,pixel,0,0);
   paint(performance.now());schedule();
 }
 const ro=new ResizeObserver(resize);ro.observe(canvas);
 function path(k,t,phase){
   const y0=.46+.22*Math.sin(k*1.19+1.9)+t*.26,
    y1=.51+.29*Math.sin(k*1.32+3.6)+t*.22,
    dip=.048*Math.cos(phase+1.3*k+1.2*t),x=(pos.x-.5)*.12,y=(pos.y-.5)*.29;
   return [-.02*width,(y0+dip)*height,
    width*(.22+x),height*(.69-.15*k+.5*t+dip+y),width*(.31+x),height*(.23+.16*k-.34*t+y),width*.51,height*(.5+.02*k+.033*t),
    width*(.64+x),height*(.64-.14*k+.39*t+y),width*(.74+x),height*(.10+.16*k-.30*t-dip+y),width*1.02,height*(y1-dip)]
 }
 function linePath(a){
   const p=new Path2D();
   p.moveTo(a[0],a[1]);
   p.bezierCurveTo(a[2],a[3],a[4],a[5],a[6],a[7]);
   p.bezierCurveTo(a[8],a[9],a[10],a[11],a[12],a[13]);
   return p
 }
 function paint(now){
  if(!width||intro.hidden)return;
  const phase=quiet()?0:now*.00032;
  ctx.clearRect(0,0,width,height);
  ctx.save();
  if(shown<1){ctx.beginPath();ctx.rect(width*(.5-shown*.53),0,width*shown*1.06,height);ctx.clip()}
  for(let k=0;k<density.length;k++){
   const count=width<640?Math.ceil(density[k]*.58):density[k];
   ctx.strokeStyle=colors[k];
   for(let i=0;i<count;i++){
     const t=i/(count-1)-.5;
     ctx.globalAlpha=(i===0?.63:k===2?.25:.22)*(width<500?.73:1);
     ctx.lineWidth=i===0?.98:.65;
     ctx.stroke(linePath(path(k,t,phase)))
   }
   ctx.globalAlpha=.85;ctx.lineWidth=1.4;ctx.lineDashOffset=-phase*370-120*k;
   ctx.setLineDash([2,1,3,210,15,660]);ctx.stroke(linePath(path(k,-.5,phase)));ctx.setLineDash([]);
  }
  ctx.restore();
 }
 function tick(now){
  frame=0;
  if(intro.hidden||document.hidden)return;
  if(!start) start=now;
  const reduced=quiet(),delta=Math.min(75,now-(previous||now));previous=now;
  const change=reduced?1:1-Math.exp(-delta/155);
  pos.x+=(cursor.x-pos.x)*change;pos.y+=(cursor.y-pos.y)*change;
  if(!shown||shown<1)shown=reduced?1:1-(1-clamp((now-start)/1400))**3;
  if(now-idle>30||reduced){
   intro.style.setProperty('--rx',reduced?'0deg':((.5-pos.y)*12+Math.sin(now*.001)*.8)+'deg');
   intro.style.setProperty('--ry',reduced?'0deg':((pos.x-.5)*19+Math.sin(now*.00063)*1.4)+'deg');
   book.style.setProperty('--gloss',(100-pos.x*94)+'%');
   paint(now);idle=now;
  }
  if(!reduced)schedule()
 }
 function schedule(){if(!frame&&!intro.hidden&&!document.hidden)frame=requestAnimationFrame(tick)}
 function move(e){
  if(quiet()||e.pointerType==='touch')return;
  cursor.x=clamp(e.clientX/window.innerWidth);cursor.y=clamp(e.clientY/window.innerHeight);
  schedule()
 }
 intro.addEventListener('pointermove',move);
 intro.addEventListener('pointerleave',()=>{cursor.x=cursor.y=.5});
 document.addEventListener('visibilitychange',schedule);
 document.addEventListener('motion-changed',schedule);
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',schedule);
 function finishOpening(){document.documentElement.removeAttribute('data-first-open')}
 cover.addEventListener('animationend',e=>{if(e.animationName==='open-book')finishOpening()});
 if(quiet())finishOpening();
 document.addEventListener('motion-changed',()=>{if(quiet())finishOpening()});
 function exposeInserts(){
  for(const img of $$('.volume img[data-print]')){img.src=img.dataset.print;delete img.dataset.print}
 }
 cover.addEventListener('pointerdown',exposeInserts,{once:true});
 cover.addEventListener('focus',exposeInserts,{once:true});
 F.enter.home=({initial})=>{
  F.leafAngle=0;feature('report',false);shown=initial?0:1;start=0;resize();schedule();
  // The cover has priority on the first visit. Reveal the inner pages once
  // the front jacket has loaded, or sooner on a deliberate page turn.
  const jacket=$('.leaf-front img');
  if(jacket.complete)exposeInserts();
  else{
   jacket.addEventListener('load',exposeInserts,{once:true});
   jacket.addEventListener('error',exposeInserts,{once:true})
  }
 };
 /* On the cover a scrub through the binding lifts the actual object into view. */
 const proof=$('.cover-proof'),action=$('.callout'),tag=$('.side-note span'),num=$('.folio-year'),explain=$('.edge-note>span');
 const proofDetails={
   report:['翻开图鉴','整理数据、制作图表','行业图鉴　/　TTC'],
   editorial:['读公众号','选题、写作与排版','公众号　/　TTC','page'],
   posters:['看节日海报','中秋与国庆的视觉方案','节日海报　/　TTC','poster'],
   culture:['看企业文化','从六格漫画到四句提问','企业文化　/　TTC','poster'],
   video:['看路演短片','剪辑与字幕包装','路演视频　/　TTC','film'],
   book:['看宣传物料','从 A4 单页到易拉宝','新书宣传　/　TTC','print'],
   product:['打开笔搭子','试读、批注与作者匹配','独立产品　/　网站','demo'],
   game:['进入三符契','一段七夜来信的故事','独立产品　/　叙事','demo'],
   bili:['看 B 站创作','从填词到剪辑','独立影像　/　B 站','film'],
   mv:['看音乐影像','两支非官方 MV','独立影像　/　MV','film'],
   film:['看科普短片','二十而已，我正要长大','应用心理　/　短片','film'],
   class:['走进课堂','友谊动物农场','应用心理　/　教学','demo'],
   activities:['看活动策划','校园推送与培训','应用心理　/　组织','print'],
   emotion:['看评测方法','情绪理解与语料标注','腾讯云雀　/　评测','type'],
   music:['听潮信','止焰息流的四首歌','独立创作　/　音乐','lp']
 };
 let pending=0;
 function feature(id,motion=true){
  clearTimeout(pending);
  if(intro.dataset.focus===id||!proofDetails[id])return;
  const w=F.items.find(w=>w.id===id),[text,line,title,type]=proofDetails[id];
  const item=F.items.indexOf(w);
  intro.dataset.focus=id;
  const first=id==='report';
  proof.hidden=first;book.inert=!first;
  if(!first){
   proof.href=F.url(id);proof.ariaLabel=text;
   proof.innerHTML='<figure class="mini-'+type+'">'+F.art(w)+'</figure>';
   const image=$('img',proof);if(image)image.onerror=()=>{const figure=image.parentElement;if(figure)figure.innerHTML='<b class="fallback-title">'+w.title+'</b>'}
  }
  action.href=F.url(id);action.innerHTML='<span class="point"></span>'+text+F.icon('out');
  explain.textContent=line;tag.textContent=title;num.textContent=F.pad(item+1)+' / '+F.items.length;
  $$('[data-peek]').forEach(a=>a.classList.toggle('echo',a.dataset.peek===id&&!first));
  $$('[data-tick]').forEach(a=>a.classList.toggle('showing',a.dataset.tick===id&&!first));
  if(motion){
   const node=first?cover:proof;
   node.getAnimations().forEach(a=>a.cancel());
   animate(node,[{translate:'0 4%',rotate:'3deg',opacity:.18,scale:.91},{translate:'0 -1%',rotate:'-.7deg',opacity:1,offset:.74,scale:1.01},{translate:'0 0',rotate:'0deg',opacity:1,scale:1}],{duration:535});
   animate($('.edge-note'),[{opacity:.15,translate:'-6px 0'},{opacity:1,translate:'0 0'}],{duration:320});
  }
 }
 // Only the binding previews. Passing over a text link must not replace
 // the object that the pointer is travelling towards.
 F.cancelPreview=()=>clearTimeout(pending);
 F.previewCover=(id,now=false,delay=100)=>{
   F.cancelPreview();if(F.id!=='home'||drag)return;
   if(now)feature(id);else pending=setTimeout(()=>{if(F.id==='home'&&!drag)feature(id)},delay)
 };
 F.routes.home=()=>F.previewCover('report',true);
 F.leave.home=()=>{finishOpening();clearTimeout(pending);cancelAnimationFrame(frame);frame=0;$$('.showing').forEach(t=>t.classList.remove('showing'))};
 /* The same five curves untie into the five labelled bands on page seven.
    Both halves come from actual screen geometry, including after a resize. */
 F.bindReport=(holder,report)=>{
  if(intro.dataset.focus!=='report'||!width)return;
  const plot=$$('.band svg',report);if(plot.length!==5)return;
  const outer=F.stage.getBoundingClientRect(),inside=canvas.getBoundingClientRect();
  const layer=F.dom('canvas','thread-shift');holder.append(layer);
  const px=Math.min(devicePixelRatio||1,1.5);
  layer.style.cssText='width:100%;height:100%';
  layer.width=Math.round(outer.width*px);layer.height=Math.round(outer.height*px);
  const c=layer.getContext('2d');c.setTransform(px,0,0,px,0,0);
  const phase=idle*.00032;
  const traces=[];
  const mix=(a,b,k)=>a+(b-a)*k;
  plot.forEach((svg,k)=>{
   const rect=svg.getBoundingClientRect(),x=rect.x-outer.x,y=rect.y-outer.y,w=rect.width,h=rect.height;
   const paths=$$('path:not([class])',svg);
   const dest=svg.closest('.band').getAttribute('aria-pressed')==='true'?color('rust'):color('green');
   paths.forEach((pathEl,i)=>{
    const q=i/(paths.length-1),u=path(k,q-.5,phase).map((v,i)=>v+(i%2?inside.top-outer.top:inside.left-outer.left));
    const p0=pathEl.getPointAtLength(0),p1=pathEl.getPointAtLength(pathEl.getTotalLength());
    const yl=y+h*p0.y/100,yr=y+h*p1.y/100;
    const a=345/800,b=440/800;
    const v=[x,yl,x+w*a*.5,yl,x+w*(2*a+b)/4,mix(yl,yr,.25),x+w*(3*(a+b)+1)/8,mix(yl,yr,.5),x+w*(a+2*b+1)/4,mix(yl,yr,.75),x+w*(b+1)/2,yr,x+w,yr];
    traces.push({u,v,k,q,origin:colors[k],dest,width:i%20===0?1.13:.68});
   })
  });
  canvas.style.visibility='hidden';
  plot.forEach(s=>s.style.visibility='hidden');
  return {draw(p){
   c.clearRect(0,0,outer.width,outer.height);
   const strength=clamp(p/.16+.33)*(1-clamp((p-.89)/.11));
   if(p>.89)plot.forEach(s=>s.style.visibility='');else plot.forEach(s=>s.style.visibility='hidden');
   for(const {u,v,k,q,origin,dest,width} of traces){
    let m=clamp((p-.025*k-.02*q)/.78);
    m=m*m*(3-2*m);
    const curve=u.map((t,i)=>mix(t,v[i],m)+(i%2?Math.sin(m*Math.PI)*(q-.5)*22:0));
    c.globalAlpha=strength*(q===0||q===1?.82:.31);
    c.strokeStyle=m<.54?origin:dest;c.lineWidth=width;c.stroke(linePath(curve));
   }
  },restore(){canvas.style.visibility='';plot.forEach(s=>s.style.visibility='');layer.remove()}}
 };
 let drag=null;
 const front=$('.leaf-front');
 const angle=()=>Math.max(0,Math.asin(new DOMMatrixReadOnly(getComputedStyle(front).transform).m13)*180/Math.PI)||0;
 for(const node of [cover,proof]){
  const isBook=node===cover;
  let suppress=false;
  node.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||drag)return;
   F.cancelPreview();suppress=false;
   drag={node,x:e.clientX,y:e.clientY,dx:0,id:e.pointerId,work:intro.dataset.focus,angle:isBook?angle():0};
   node.setPointerCapture(e.pointerId)
  });
  node.addEventListener('dragstart',e=>e.preventDefault());
  node.addEventListener('pointermove',e=>{
   if(drag?.node!==node||drag.id!==e.pointerId)return;
   const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
   if(!drag.moved&&(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*1.25))return;
   drag.dx=dx;drag.moved=true;
   if(quiet())return;
   if(isBook){
    drag.open=Math.min(111,Math.max(-8,drag.angle+dx/node.clientWidth*108));
    front.style.transition='none';front.style.transform='rotateY('+(-drag.open)+'deg)';
   }else{
    node.getAnimations().forEach(a=>a.cancel());
    node.style.translate=-Math.sign(dx)*Math.min(90,Math.sqrt(Math.abs(dx))*4.5)+'px 0'
   }
  });
  function settle(e){
   if(drag?.node!==node||drag.id!==e.pointerId)return;
   const {work,dx,open,moved}=drag;drag=null;suppress=!!moved;
   const commit=moved&&e.type==='pointerup'&&dx>Math.min(55,node.clientWidth*.2)&&F.id==='home'&&work===intro.dataset.focus;
   if(isBook){
    if(commit)F.leafAngle=open||0;
    front.style.transition='';front.style.transform=''
   }
   const offset=node.style.translate;
   if(commit)F.go(work);
   node.style.translate='';
   if(offset&&!commit)animate(node,[{translate:offset},{translate:'0 0'}],{duration:285})
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])node.addEventListener(event,settle);
  node.addEventListener('click',e=>{if(suppress&&e.detail)e.preventDefault();suppress=false})
 }
})();
