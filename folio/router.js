(() => {
'use strict';
const F=window.Folio,{$,$$,dom,items,groups,pad,root,stage,icon,esc,url,art,quiet,animate}=F;
const index=$('#overview'),panel=$('#detail'),zoom=$('#lightbox'),dock=$('.binding'),rail=$('.timeline'),hint=$('.preview');
const mediaMotion=matchMedia('(prefers-reduced-motion: reduce)');
const routes=['home',...items.map(x=>x.id),'contact'];
const find=id=>items.find(x=>x.id===id);
const order=id=>routes.indexOf(id);
const cover=$('#home');
Object.defineProperty(root,'open',{get:()=>F.id==='music'});
let current=null,busyUntil=0,transition=null,light=null;
const paramFor=hash=>new URLSearchParams(hash.split('?')[1]);
const historical={ttc:'report',practice:'class',psychology:'class',experience:'about',works:'index','selected-work52':'index',tidings:'music',bidazi:'product',sanfu:'game',content:'bili',videos:'mv','music-videos':'mv','ttc-report':'report','ttc-editorial':'editorial','ttc-video':'video','ttc-book':'book'};
const idFor=hash=>{
 const id=hash.split('?')[0].replace(/^#(project\/)?/,'')||'home';
 if(hash==='#video')return 'film';
 return Object.hasOwn(historical,id)?historical[id]:id
};
const pageName=id=>find(id)?.title||({about:'经历',contact:'联系',home:'市场内容与项目协作'})[id]||'作品集';
const stageLink=(id,txt,cls='')=>'<a class="'+cls+'" href="'+url(id)+'">'+txt+'</a>';
const motion=$('[data-motion]');
try{document.documentElement.classList.toggle('still',localStorage.getItem('ren-motion')==='still')}catch{}
function setMotion(){
 const state=quiet();
 motion.setAttribute('aria-pressed',state);motion.title=motion.ariaLabel=mediaMotion.matches?'已跟随系统减弱动效':state?'开启动效':'减弱动效';
 document.dispatchEvent(new Event('motion-changed'));
 if(state)transition?.finish()
}
motion.onclick=()=>{
 if(mediaMotion.matches)return F.announce('已跟随系统减弱动效');
 document.documentElement.classList.toggle('still');
 try{localStorage.setItem('ren-motion',quiet()?'still':'full')}catch{}
 setMotion();F.announce(quiet()?'已减弱动效':'已开启动效')
};
mediaMotion.addEventListener('change',setMotion);setMotion();
const folder=groups.map(([title,rows],g)=>'<div class="part" data-part="'+g+'">'+
 stageLink(rows[0][0],title,'part-name')+'<div class="ticks">'+rows.map(([id,label])=>
 '<a draggable="false" data-tick="'+id+'" aria-label="'+esc(label)+'" href="'+url(id)+'"></a>').join('')+'</div></div>').join('');
rail.innerHTML=folder+'<button class="mobile-index" data-index></button>';
const ticks=$$('[data-tick]');
const pointer=dom('i','reading-marker');pointer.setAttribute('aria-hidden','true');rail.append(pointer);
function placeMarker(){
 const tick=ticks.find(t=>t.dataset.tick===F.id);
 if(!tick||!tick.offsetWidth){pointer.style.opacity=0;return}
 const box=tick.getBoundingClientRect(),base=rail.getBoundingClientRect();
 pointer.style.transform='translate3d('+(box.left-base.left+box.width/2-1)+'px,0,0)';
 pointer.style.opacity='1'
}
new ResizeObserver(placeMarker).observe(rail);
document.fonts.ready.then(placeMarker);
$$('.part-name').forEach((p,i)=>{
 const id=groups[i][1][0][0];
 p.onpointerenter=e=>{if(e.pointerType==='mouse'&&!grab&&F.id==='home')F.previewCover(id,false,155)};
 p.onpointerleave=()=>{if(!grab)F.cancelPreview()};
 p.onfocus=()=>{if(p.matches(':focus-visible')&&F.id==='home')F.previewCover(id,true)}
});
function closeHint(){F.cancelPreview();hint.hidden=true;ticks.forEach(t=>t.classList.remove('seeking'))}
function preview(i){
 let w=items[i];if(!w)return;
 if(F.id==='home'&&F.previewCover){F.previewCover(w.id,Boolean(grab));return}
 const r=ticks[i].getBoundingClientRect(),d=dock.getBoundingClientRect();
 if(hint.hidden||hint.dataset.id!==w.id){
  hint.dataset.id=w.id;hint.innerHTML=art(w)+'<div><span>'+pad(i+1)+'　'+w.group+'</span><b>'+w.title+'</b></div>';
  hint.hidden=false;animate(hint,[{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:190});
 }
 hint.style.left=Math.max(0,Math.min(d.width-hint.offsetWidth,r.left+r.width/2-d.left-hint.offsetWidth/2))+'px';
 ticks.forEach((t,j)=>t.classList.toggle('seeking',j===i))
}
let grab=null,ignoreClick=0;
ticks.forEach((el,i)=>{
 el.onpointerenter=e=>{if(!grab&&e.pointerType!=='touch')preview(i)};
 el.onpointerleave=()=>{if(!grab)closeHint()};
 el.onfocus=()=>{if(el.matches(':focus-visible'))preview(i)};
 el.onblur=closeHint;
 el.onpointerdown=e=>{if(e.button||e.ctrlKey||e.metaKey)return;
  grab={x:e.clientX,idx:i,id:e.pointerId,moved:false};el.setPointerCapture(e.pointerId);preview(i)};
 el.onpointermove=e=>{
  if(!grab||e.pointerId!==grab.id)return;
  if(!grab.moved&&Math.abs(grab.x-e.clientX)<4)return;
  grab.moved=true;
  let nearest=Infinity;
  ticks.forEach((t,k)=>{const r=t.getBoundingClientRect(),dist=Math.abs(r.x+r.width/2-e.clientX);if(dist<nearest){grab.idx=k;nearest=dist}});
  preview(grab.idx)
 };
 el.onpointerup=e=>{
  if(!grab)return;
  if(grab.moved){ignoreClick=performance.now()+400;go(items[grab.idx].id)}
  grab=null;closeHint()
 };
 el.onpointercancel=()=>{grab=null;closeHint()};
 el.onclick=e=>{if(performance.now()<ignoreClick)e.preventDefault()};
});
function sync(){
 closeHint();const id=F.id,pos=order(id),item=find(id);
 root.dataset.case39=id;root.dataset.chapter=item?.gi??-1;
 $('#reader-title').textContent=pageName(id);
 document.title=id==='home'?'任颢天 · 市场内容与项目协作':pageName(id)+' · 任颢天';
 $$('.topbar a').forEach(el=>{if(el.hash===url(id))el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
 const prev=pos>0?routes[pos-1]:id==='about'?'home':'about';
 const next=pos===routes.length-1?'home':pos<0?'contact':routes[pos+1];
 const titleFor=x=>find(x)?.short||({home:'首页',about:'经历',contact:'联系'})[x];
 for(const [selector,dest] of [['.prev',prev],['.next',next]]){
   const el=$(selector,dock);
   el.dataset.dest=dest;el.ariaLabel=(selector==='.next'?'向后浏览，':'向前浏览，')+pageName(dest);
   $('span',el).textContent=id==='home'&&dest==='about'?'我的经历':id==='home'&&dest==='report'?'从图鉴开始':id==='contact'&&dest==='home'?'回到首页':titleFor(dest)
 }
 $$('.part',rail).forEach((p,i)=>p.classList.toggle('active',i===item?.gi));
 ticks.forEach((t,i)=>{if(t.dataset.tick===id)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current')});
 placeMarker();
 $('.mobile-index').innerHTML=item?item.group+' <span>'+pad(pos)+' / '+items.length+'</span>':'作品索引 <span>'+items.length+'</span>';
}
function step(dir){
 const el=$(dir>0?'.next':'.prev',dock);
 if(el.dataset.dest)go(el.dataset.dest)
}
$$('.step').forEach(el=>el.onclick=()=>step(+el.dataset.step));
F.step=step;
function groupLinks(){
 return groups.map(([title,rows],g)=>'<section><h3>'+title+'</h3><div>'+rows.map(([id])=>{
  const x=find(id);
  return '<a href="'+url(id)+'" data-choice="'+id+'"><small>'+pad(order(id))+'</small><span>'+x.title+'</span>'+icon('arrow')+'</a>'
 }).join('')+'</div></section>').join('')
}
index.innerHTML='<header class="drawer-top"><h2>作品索引 <sup>'+items.length+'</sup></h2><label class="catalog-search">'+icon('zoom')+'<input type="search" aria-label="搜索标题、方向或关键词" placeholder="搜索作品或关键词" spellcheck="false" autocomplete="off"></label><button data-dismiss>返回'+icon('close')+'</button></header><div class="cabinet"><div class="sample"></div><div class="catalog">'+groupLinks()+'<p hidden class="no-result" role="status">没有找到相关作品。<button>查看全部</button></p></div></div>';
function updateIndex(id){
 const sample=$('.sample',index),w=find(id);if(!w)return;
 $$('.catalog a').forEach(el=>el.classList.toggle('lit',el.dataset.choice===id));
 if(sample.dataset.id===id)return;
 sample.dataset.id=id;sample.innerHTML=stageLink(id,art(w)+'<span>'+w.desc+icon('out')+'</span>');
 animate(sample.firstChild,[{opacity:.1,transform:'translateY(12px) rotate(-1deg)',clipPath:'inset(0 0 80% 0)'},{opacity:1,transform:'none',clipPath:'inset(0)'}],{duration:345})
}
$$('.catalog a').forEach(el=>{
 el.onpointerenter=e=>{if(e.pointerType!=='touch')updateIndex(el.dataset.choice)};
 el.onfocus=()=>updateIndex(el.dataset.choice)
});
const finder=$('.catalog-search input');
const aliases={
 report:'数据分析 产业地图 九城 薪资 白皮书 图表 人才研究 158',
 editorial:'人工智能 技术报道 选题工具 文章 推文 稿件 编辑 公众号写作 Jev GPT-6 Astra',
 product:'文风分析 产品设计 AI 工具 朱自清 写作 网站',
 game:'恐怖游戏 互动叙事 角色卡 许愿 三符咒 人物卡 PLESHOSE',
 video:'路演 剪辑 字幕 团队 ChatCut 剪映 短片',
 book:'印刷 制作 设计 书籍 海报 A4 单页 新书',
 bili:'像我这样的人 嘉宾 AR AR Chalice Dota 2 填词 音频 Bilibili 剪辑',
 mv:'剪辑 视频 音乐 MV Frank Ocean Blood Orange',
 film:'应用心理 设计 短片 剪辑 成人初显期 心理科普',
 class:'教师 教案 教学 苏州 宜昌 初中 个体辅导 主题团辅',
 activities:'南京 夷陵 实习 绘本 教师 培训 组织策划',
 emotion:'情绪模型训练员 AI 数据标注 人工评测 大模型',
 music:'网易云 音乐作品 止焰息流 AI 音乐 歌曲 Suno Tidings Tide Fish Curse'
};
const searchable=items.map(w=>[w.title,w.group,w.desc,w.short,aliases[w.id]].join(' ').toLowerCase());
const choices=$$('.catalog a');
function filterIndex(){
 const terms=finder.value.toLowerCase().trim().split(/\s+/);
 choices.forEach((el,i)=>el.hidden=!terms.every(t=>searchable[i].includes(t)));
 $$('.catalog section').forEach(s=>s.hidden=!$('a:not([hidden])',s));
 const hits=choices.filter(el=>!el.hidden);
 $('.no-result',index).hidden=hits.length>0;
 $('.sample',index).classList.toggle('empty',!hits.length);
 $('.drawer-top sup',index).textContent=hits.length;
 if(hits.length)updateIndex(hits[0].dataset.choice);
 $('.catalog',index).scrollTop=0
}
finder.addEventListener('input',filterIndex);
finder.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 const match=choices.find(a=>!a.hidden);
 if(e.key==='Enter'&&match){e.preventDefault();match.click()}
 if(e.key==='ArrowDown'&&match){e.preventDefault();match.focus()}
 if(e.key==='Escape'&&finder.value){e.preventDefault();finder.value='';filterIndex()}
});
$('.no-result button',index).onclick=()=>{finder.value='';filterIndex();finder.focus()};
function openIndex(){
 if(index.open)return;
 if(idFor(location.hash)!=='index')overlay('index');
 closeHint();finder.value="";filterIndex();
 const dismiss=$("[data-dismiss]",index);
 dismiss.autofocus=matchMedia("(pointer:coarse)").matches;
 index.showModal();
 if(matchMedia("(pointer:coarse)").matches){$("[data-dismiss]",index).focus({preventScroll:true})}
 const active=find(F.id)?F.id:'report';updateIndex(active);
 const selected=$('[data-choice="'+active+'"]');
 $$('.catalog a').forEach(el=>{if(el===selected&&F.id===active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
 selected.scrollIntoView({block:'nearest'});
 rise(index);
}
index.addEventListener('close',()=>{
 if(index.open||idFor(location.hash)!=='index')return;
 if(history.state?.layer==='index'){history.back();return}
 history.replaceState({folio:F.id},'',url(F.id))
});
function rise(el){
 animate(el,[{opacity:.15,translate:'0 3%'},{opacity:1,translate:'0 0'}],{duration:370})
}
let beforeDetail=null;
function detail(title,html,meta='',kind=''){
 closeHint();if(!panel.open)beforeDetail=document.activeElement;
 panel.className='drawer '+kind;
 panel.innerHTML='<header class="drawer-top"><div><span class="label">'+meta+'</span><h2 id="detail-title">'+title+'</h2></div><button data-dismiss>返回'+icon('close')+'</button></header><div class="detail-body">'+html+'</div>';
 if(!panel.open)panel.showModal();
 $('.detail-body',panel).scrollTop=0;rise(panel);
 $('[data-dismiss]',panel).focus({preventScroll:true});
}
F.detail=detail;
panel.addEventListener('close',()=>{
 $$('.detail-body video,.detail-body audio',panel).forEach(el=>el.pause());
 if(!panel.open&&history.state?.layer==='detail'&&history.state.folio===F.id){history.back()}
 else if(!panel.open&&Object.keys(Object.fromEntries(F.params)).some(k=>sections.includes(k))){
  const q=new URLSearchParams(F.params);sections.forEach(k=>q.delete(k));F.query(q)
 }
 if(beforeDetail?.isConnected&&!beforeDetail.closest('[hidden]')&&!panel.open)beforeDetail.focus({preventScroll:true})
});
function zoomTo(images,i=0){
 if(!images.length)return;
 light={images,i};
 if(!zoom.open)zoom.showModal();
 const [src,caption]=images[i];
 zoom.innerHTML='<div class="zoom-top"><span>'+caption+'</span><button data-scale>放大原件 '+icon('zoom')+'</button><button data-dismiss aria-label="关闭原件">'+icon('close')+'</button></div>'+
 '<div class="zoom-scroll"><img alt="'+esc(caption)+'" src="'+esc(src)+'"></div>'+
 (images.length>1?'<footer><button data-zdir="-1" aria-label="上一张">'+icon('arrow')+'</button><span>'+pad(i+1)+' / '+pad(images.length)+'</span><button data-zdir="1" aria-label="下一张">'+icon('arrow')+'</button></footer>':'');
 const pane=$('.zoom-scroll'),button=$('[data-scale]');
 pane.onclick=button.onclick=()=>{const big=pane.classList.toggle('big');button.innerHTML=(big?'适应屏幕':'放大原件')+icon('zoom');if(big)pane.scrollLeft=(pane.scrollWidth-pane.clientWidth)/2};
 $$('[data-zdir]').forEach(b=>b.onclick=()=>zoomTo(images,(i+Number(b.dataset.zdir)+images.length)%images.length));
 animate($('img',pane),[{opacity:0,scale:.96},{opacity:1,scale:1}],{duration:260});
 $('[data-dismiss]',zoom).focus({preventScroll:true})
}
F.zoom=zoomTo;
function clearDialogs(){
 for(const d of [zoom,panel,index])if(d.open)d.close()
}
function pathOf(id,params){
 const s=typeof params==='string'?params:new URLSearchParams(params||{}).toString();
 return url(id)+(s?'?'+s:'')
}
const sections=['article','notes','archive','draft'];
function overlay(sub){
 const catalog=sub==='index',q=new URLSearchParams(F.params);
 sections.forEach(k=>q.delete(k));
 if(!catalog)Object.entries(sub).forEach(([k,v])=>q.set(k,v));
 const hash=catalog?'#index':pathOf(F.id,q);
 if(!catalog)F.params=q;
 if(location.hash===hash)return;
 const mode=history.state?.layer||(!catalog&&sections.some(k=>paramFor(location.hash).has(k)))?'replaceState':'pushState';
 const state={folio:F.id};
 if(mode==='pushState'||history.state?.layer)state.layer=catalog?'index':'detail';
 history[mode](state,'',hash)
}
F.overlay=overlay;
function go(id,params={},replace=false){
 if(!routes.includes(id)&&id!=='about')return;
 const path=pathOf(id,params);
 clearDialogs();
 if(location.hash!==path)history[replace||history.state?.layer?'replaceState':'pushState']({folio:id},'',path);
 render()
}
F.go=go;
F.query=(params={})=>{
 if(index.open||panel.open||zoom.open)return;
 F.params=new URLSearchParams(params);
 history.replaceState({folio:F.id},'',pathOf(F.id,params))
};
function openCase(id){
 let scene=document.getElementById(id);
 if(!scene&&F.views[id])scene=F.views[id]();
 if(!scene)throw Error('Missing view: '+id);
 return scene
}
function clearScene(node){
 if(!node)return;
 node.hidden=true;node.inert=true;
 for(const k of ['z-index','will-change','clip-path','transform','opacity'])node.style.removeProperty(k)
}
function turnBook(from,to){
 const fwd=from.id==='home',report=fwd?to:from;
 const edge=dom('div','folio-edge');stage.append(edge);
 const threads=F.bindReport?.(edge,report);
 if(!threads){edge.remove();return false}
 const book=$('.volume'),front=$('.leaf-front'),inner=$('.leaf-a'),back=$('.leaf-b');
 const moving=[book,front,inner,back];
 const angleAtRelease=fwd?F.leafAngle||Math.max(0,Math.asin(new DOMMatrixReadOnly(getComputedStyle(front).transform).m13)*180/Math.PI)||0:0;
 F.leafAngle=0;
 const keep=moving.map(el=>el.style.cssText);
 moving.forEach(el=>{el.getAnimations().forEach(a=>a.cancel());el.style.transition='none'});
 const start=performance.now(),duration=fwd?915:700;
 edge.style.zIndex=3;
 from.inert=true;
 from.style.zIndex=1;to.style.zIndex=2;
 for(const el of [from,to])el.style.willChange='opacity';
 let frame;
 const finish=()=>{
  cancelAnimationFrame(frame);
  moving.forEach((el,i)=>el.style.cssText=keep[i]);
  threads.restore();edge.remove();clearScene(from);to.style.cssText='';transition=null
 };
 transition={finish};
 function ease(x){const a=Math.min(1,Math.max(0,x));return a*a*(3-2*a)}
 function draw(now){
  const t=Math.min(1,(now-start)/duration),p=fwd?t:1-t;
  const angle=ease(p/.57);
  const slide=ease(p/.76);
  front.style.transform='rotateY('+(-angleAtRelease-(153-angleAtRelease)*angle)+'deg) translateZ(3px)';
  front.style.backfaceVisibility='hidden';
  inner.style.transform='translate3d(1%,0,-4px) rotate('+(8*(1-slide))+'deg)';
  back.style.transform='translate3d(2%,0,-8px) rotate('+(17*(1-slide))+'deg)';
  book.style.transform='translate3d('+(-13*slide)+'%,'+(-7*slide)+'%,'+(130*slide)+'px) rotateZ('+(7*slide)+'deg) rotateY('+(12*slide)+'deg)';
  cover.style.opacity=1-ease((p-.19)/.36);
  report.style.opacity=ease((p-.4)/.49);
  threads.draw(p);
  if(t>=1){finish();return}
  frame=requestAnimationFrame(draw)
 }
 draw(start);
 return true
}
function carryArtwork(from,to,edge){
 if(from!==cover||cover.dataset.focus!==to.id)return;
 const img=$('.cover-proof img'),selector=({editorial:'.ed-mobility .ed-clip',book:'.sheet-0 .original-print',product:'.real-app',game:'.real-app',video:'.moving-picture',mv:'.moving-picture',film:'.moving-picture',bili:'.player-host',music:'.music-cover',activities:'.notices',class:'.blackboard'})[to.id];
 if(!img||!selector||!img.naturalWidth)return;
 const dest=$(selector,to);if(!dest)return;
 const a=img.getBoundingClientRect(),b=dest.getBoundingClientRect(),area=stage.getBoundingClientRect();
 if(a.width<8||!b.width)return;
 const picture=img.cloneNode();picture.className='passing-art';
 picture.style.cssText='position:absolute;pointer-events:none;object-fit:cover;object-position:top;left:'+(b.left-area.left)+'px;top:'+(b.top-area.top)+'px;width:'+b.width+'px;height:'+b.height+'px;max-width:none;transform-origin:0 0';
 edge.append(picture);
 const sx=a.width/b.width,sy=a.height/b.height;
 const start='translate3d('+(a.left-b.left)+'px,'+(a.top-b.top)+'px,0) scale('+sx+','+sy+')';
 img.style.visibility='hidden';
 animate(picture,[{transform:start,opacity:1},{opacity:1,offset:.55},{transform:'none',opacity:0}],{duration:570});
 return ()=>img.style.visibility=''
}
function turn(from,to,d,initial){
 if(!from||initial||quiet()||from===to){if(from!==to)clearScene(from);return}
 const fold=(from.id==='home'&&to.id==='report')||(from.id==='report'&&to.id==='home');
 const hinge=fold&&cover.dataset.focus==='report';
 if(hinge&&turnBook(from,to))return;
 const edge=dom('div','folio-edge');
 stage.append(edge);
 from.style.zIndex=1;to.style.zIndex=2;from.inert=true;
 to.style.willChange='clip-path';from.style.willChange='transform';edge.style.zIndex=3;
 const w=stage.clientWidth,h=stage.clientHeight,begin=performance.now();
 edge.innerHTML='<svg width="'+w+'" height="'+h+'"><path stroke="var(--rust)" stroke-width="1" fill="none"/></svg>';
 const stroke=$('path',edge);
 const change=carryArtwork(from,to,edge);
 const trails=[.3,.55,.87].map((value,i)=>{
  const t=stroke.cloneNode();
  t.setAttribute('stroke','var(--green)');
  t.setAttribute('stroke-width',i===0?'1.3':'.7');
  stroke.parentNode.prepend(t);return t
 });
 const duration=hinge?730:change?610:520;
 let frame=0;
 const fwd=d>0;
 const finish=()=>{
  cancelAnimationFrame(frame);change?.();edge.remove();
  clearScene(from);to.style.cssText='';transition=null;
 };
 transition={finish};
 function draw(now){
  const t=Math.max(0,Math.min(1,(now-begin)/duration));
  const k=t*t*(3-2*t),p=1-Math.pow(1-k,1.45);
  const arc=Math.sin(p*Math.PI);
  const x=w*(fwd?1-p:p);
  const bow=d*arc*Math.min(90,w*.087),a=x+bow*.35,c=x-bow*1.6;
  const curve='M '+a+' 0 Q '+c+' '+h*.4+' '+x+' '+h;
  to.style.clipPath='path("'+curve+' L '+(fwd?w:0)+' '+h+' L '+(fwd?w:0)+' 0 Z")';
  from.style.transform='translate3d('+(-d*p*5)+'%,0,0) scale('+(1-p*.04)+')';
  from.style.opacity=1-p*.62;
  stroke.setAttribute('d',curve);stroke.style.opacity=.65*arc;
  trails.forEach((s,i)=>{
   const off=d*arc*(i+1);
   s.style.opacity=(.46-i*.12)*arc;
   s.setAttribute('d','M '+(a+off*5)+' 0 Q '+(c+off*30)+' '+h*(.28+i*.05)+' '+(x+off*3)+' '+h)
  });
  if(t>=1){finish();return}frame=requestAnimationFrame(draw);
 }
 draw(begin);
 if(hinge){
   const v=$('.volume');
   animate(v,[{transform:fwd?'none':'rotateY(-65deg) scale(.85)'},{transform:fwd?'rotateY(-65deg) scale(.85)':'none'}],{duration:720});
   animate($('.leaf-front'),[{transform:fwd?'rotateY(-10deg)':'rotateY(-128deg)'},{transform:fwd?'rotateY(-128deg)':'rotateY(0deg)'}],{duration:650});
 }
}
function showNotes(){
 const n=F.notes[F.id];
 if(n){overlay({notes:1});detail(n[0],n[1],n[2]||pageName(F.id),'notes')}
}
function readRoute(id){
 F.routes[id]?.();
 if(F.params.get('notes')==='1')showNotes();
 else if(F.params.get('archive')==='1'&&id==='bili')F.actions.archive();
 else if(F.params.get('draft')==='jev'&&id==='editorial')F.actions.jev()
}
function render(){
 const hash=location.hash;
 let id=idFor(hash);
 if(id==='index'||id==='selected-work52'){if(current)return openIndex();id='home'}
 if(!routes.includes(id)&&id!=='about')id='home';
 const initial=!current,prev=F.id;F.params=paramFor(hash);
 if(initial&&id!=='home')clearScene(cover);
 if(prev===id&&current){clearDialogs();readRoute(id);return}
 transition?.finish();clearDialogs();
 const next=openCase(id);
 if(!initial){
  F.leave[prev]?.();
  $$('video,audio',current).forEach(m=>m.pause());
  if(prev==='bili')$('.player-host iframe',current)?.remove()
 }
 F.id=id;F.at=order(id)-1;sync();
 next.inert=false;next.hidden=false;next.scrollTop=0;
 stage.dataset.active=id;
 document.documentElement.removeAttribute('data-deep-link');
 const from=current;current=next;
 if(!initial&&(!document.activeElement.closest('.topbar,.binding'))){stage.focus({preventScroll:true})}
 F.enter[id]?.({initial,prev});readRoute(id);
 document.dispatchEvent(new CustomEvent('project-opened',{detail:id}));
 let d=(id==='about'||prev==='contact'&&id==='home'||order(id)>order(prev))?1:-1;
 turn(from,next,d,initial);
 busyUntil=performance.now()+(prev==='home'&&id==='report'?890:520);
 if(idFor(hash)==='index')openIndex()
}
window.addEventListener('hashchange',render);
panel.addEventListener('click',e=>{
 if(e.target!==panel)return;
 const r=panel.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
});
document.addEventListener('click',async e=>{
 if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button>0)return;
 const el=e.target.closest('a,button');if(!el)return;
 if(el.hasAttribute('data-dismiss')){el.closest('dialog').close();return}
 if(el.hasAttribute('data-copy')){
   try{await navigator.clipboard.writeText('rhtpsy@163.com');F.announce('邮箱已复制')}
   catch{const sel=getSelection();sel.selectAllChildren(el.previousElementSibling);F.announce('已选中邮箱地址')}
   return
 }
 if(el.hasAttribute('data-index'))return openIndex();
 if(el.hasAttribute('data-notes')){showNotes();return}
 if(el.dataset.action&&F.actions[el.dataset.action]){F.actions[el.dataset.action](el);return}
 if(el.dataset.zoom){zoomTo([[el.dataset.zoom,el.dataset.caption||pageName(F.id)]]);return}
 if(el.matches('a[href^="#"]')&&!el.classList.contains('skip')){
  const s=el.getAttribute('href');e.preventDefault();
  if(s==='#index')openIndex();else go(idFor(s),paramFor(s))
 }
});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey)return;
 if(zoom.open){
  if(['ArrowLeft','ArrowRight'].includes(e.key)&&light.images.length>1&&!$('.zoom-scroll').classList.contains('big')){
   e.preventDefault();zoomTo(light.images,(light.i+(e.key==='ArrowRight'?1:-1)+light.images.length)%light.images.length)
  }return
 }
 if(panel.open||index.open)return;
 if(e.target.closest('input,textarea,select,[contenteditable],video,audio,iframe,[role=slider]'))return;
 if(e.key==='Escape'&&current.classList.contains('expanded')){e.preventDefault();$('.enlarge',current)?.click();return}
 if(e.key==='Escape'){e.preventDefault();if(F.id==='home')F.previewCover('report',true);else go('home');return}
 if(e.key==='i'||e.key==='I'){e.preventDefault();openIndex();return}
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();if(!e.repeat)step(e.key==='ArrowRight'?1:-1)
 }
});
let last=0,sum=0,latched=false;
function wheel(e){
 if(e.ctrlKey||e.metaKey||e.defaultPrevented||index.open||panel.open||zoom.open||e.target.closest('input,textarea,select,iframe,video,[data-keep-wheel]'))return;
 const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY)*1.45;
 let dy=(horizontal?e.deltaX:e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
 if(!dy)return;
 if(horizontal&&e.target.closest('.tabs,.horizontal'))return;
 const now=performance.now();
 if(now-last>240){sum=0;latched=false}last=now;
 const inRail=dock.contains(e.target);
 if(!inRail&&!horizontal){
   for(let a=e.target;a&&a!==stage;a=a.parentElement){
     if(a.scrollHeight>a.clientHeight+3&&/(scroll|auto)/.test(getComputedStyle(a).overflowY)){
       if(dy<0?a.scrollTop>2:a.scrollTop+a.clientHeight<a.scrollHeight-3){latched=true;return}
     }
   }
 }
 if(!e.cancelable)return;
 e.preventDefault();
 if(latched||now<busyUntil)return;
 if(sum*dy<0)sum=0;sum+=dy;
 if(Math.abs(sum)<65)return;
 latched=true;
 if(F.id==='home'&&sum<0&&!inRail)return;
 if((F.id==='contact'&&sum>0||F.id==='about')&&!inRail)return;
 step(Math.sign(sum))
}
root.addEventListener('wheel',wheel,{passive:false});
let pan=null;
stage.addEventListener('pointerdown',e=>{
 if(e.button!==0||e.target.closest('a,button,summary,input,video,iframe,select,textarea,[data-interactive],.tabs,.horizontal'))return;
 pan={x:e.clientX,y:e.clientY,id:e.pointerId,time:performance.now(),moved:false}
});
stage.addEventListener('pointermove',e=>{
 if(!pan||e.pointerId!==pan.id)return;
 const dx=e.clientX-pan.x,dy=e.clientY-pan.y;
 if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)*.65){pan=null;return}
 if(Math.abs(dx)>14&&Math.abs(dx)>Math.abs(dy)*1.6&&!pan.moved){
  if(e.pointerType==='mouse'&&getSelection()?.toString()){pan=null;return}
  pan.moved=true;stage.setPointerCapture(e.pointerId)
 }
 if(pan.moved&&!quiet())current.style.translate=(Math.sign(dx)*Math.min(65,Math.sqrt(Math.abs(dx))*3.6))+'px 0';
});
function endPan(e){
 if(!pan||e.pointerId!==pan.id)return;
 const dx=e.clientX-pan.x,ok=pan.moved&&e.type==='pointerup'&&(Math.abs(dx)>70||(Math.abs(dx)>36&&performance.now()-pan.time<300));
 const tx=current.style.translate;current.style.translate='';
 if(ok)step(dx<0?1:-1);
 else if(tx)animate(current,[{translate:tx},{translate:'0 0'}],{duration:260});
 pan=null;
}
stage.addEventListener('pointerup',endPan);stage.addEventListener('pointercancel',endPan);
render()
})();
