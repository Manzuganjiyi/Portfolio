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
let current=null,busyUntil=0,transition=null,light=null,coast;
const paramFor=hash=>new URLSearchParams(hash.split('?')[1]);
const historical={ttc:'report',practice:'class',psychology:'class',experience:'about',works:'index','selected-work52':'index',tidings:'music',bidazi:'product',sanfu:'game',content:'bili',videos:'mv','music-videos':'mv','ttc-report':'report','ttc-editorial':'editorial','ttc-video':'video','ttc-book':'book','ttc-poster':'posters','ttc-culture':'culture',poster:'posters',brand:'culture'};
const idFor=hash=>{
 const id=hash.split('?')[0].replace(/^#(project\/)?/,'')||'home';
 if(hash==='#video')return 'film';
 if(id==='bili'&&paramFor(hash).get('clip')==='BV1s32HzMEy2')return 'story';
 return Object.hasOwn(historical,id)?historical[id]:id
};
const pageName=id=>find(id)?.title||({about:'经历',contact:'联系',home:'市场内容与项目协作'})[id]||'作品集';
const stageLink=(id,txt,cls='')=>'<a class="'+cls+'" href="'+url(id)+'">'+txt+'</a>';
const motion=$('[data-motion]');
try{document.documentElement.classList.toggle('still',localStorage.getItem('ren-motion')==='still')}catch{}
function setMotion(){
 const state=quiet();
 motion.setAttribute('aria-pressed',state);motion.title=motion.ariaLabel=mediaMotion.matches?'已跟随系统减弱动效':state?'开启动效':'减弱动效';
 motion.dataset.hint=state?'已减弱动效':'减弱动效';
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
const folder=groups.map(([title,rows],g)=>'<div class="part" data-part="'+g+'" role="group" aria-label="'+esc(title)+'"><div class="ticks">'+rows.map(([id,label])=>
 '<a draggable="false" data-tick="'+id+'" aria-label="'+esc(label)+'" href="'+url(id)+'"></a>').join('')+'</div></div>').join('');
rail.innerHTML=folder+'<button class="mobile-index" data-index aria-label="作品索引"></button>';
const ticks=$$('[data-tick]');
const tutor=dom('span','rail-intro','<span>滚动或拖动浏览</span><span>滑动浏览</span>');
tutor.setAttribute('aria-hidden','true');dock.append(tutor);
function understood(){tutor.classList.add('used')}
const pointer=dom('i','reading-marker');pointer.setAttribute('aria-hidden','true');rail.append(pointer);
let centers=[];
function makeScale(){
 const base=rail.getBoundingClientRect();
 centers=ticks.map(t=>{const box=t.getBoundingClientRect();return box.left-base.left+box.width/2-1});
 placeMarker()
}
function position(i,j=i,k=0){
 if(i<0||i>=centers.length||!centers.length){pointer.style.opacity=0;return}
 const x=centers[i]+((centers[j]??centers[i])-centers[i])*k;
 pointer.style.transform='translate3d('+x.toFixed(2)+'px,0,0)';
 pointer.style.opacity=String(j>=centers.length?1-k:1);

}
function placeMarker(){position(items.findIndex(t=>t.id===F.id))}
new ResizeObserver(makeScale).observe(rail);
document.fonts.ready.then(makeScale);
makeScale();
function closeHint(){bloom();F.cancelPreview();hint.hidden=true;ticks.forEach(t=>t.classList.remove('seeking'))}
function preview(i){
 let w=items[i];if(!w)return;bloom(i);
 if(F.id==='home'&&F.previewCover){F.previewCover(w.id,Boolean(grab));return}
 const r=ticks[i].getBoundingClientRect(),d=dock.getBoundingClientRect();
 if(hint.hidden||hint.dataset.id!==w.id){
  hint.dataset.id=w.id;
  hint.innerHTML='<div class="atlas-peek">'+art(w)+'</div><div><b>'+esc(w.title)+'</b></div>';
  hint.hidden=false;animate(hint,[{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:190});
 }
 hint.style.left=Math.max(0,Math.min(d.width-hint.offsetWidth,r.left+r.width/2-d.left-hint.offsetWidth/2))+'px';
 ticks.forEach((t,j)=>t.classList.toggle('seeking',j===i))
}
let grab=null,ignoreClick=0;
function bloom(at=-30){
 for(const [n,mark] of ticks.entries()){
   const d=n-at,base=6+4*(.5+.5*Math.cos(n*3.64+.4))+(n%3);
   const v=base+Math.exp(-d*d/2.92)*12;
   mark.style.setProperty('--height',v.toFixed(1)+'px')
 }
}
bloom();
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
  if(!grab.moved)rememberGesture=true;
  grab.moved=true;
  let nearest=Infinity;
  ticks.forEach((t,k)=>{const r=t.getBoundingClientRect(),dist=Math.abs(r.x+r.width/2-e.clientX);if(dist<nearest){grab.idx=k;nearest=dist}});
  if(coast?.enabled()&&centers.length){
    let client=e.clientX-rail.getBoundingClientRect().left-1;
    let t=centers.findIndex(n=>n>=client);if(t<0)t=centers.length-1;
    const n=t<1?0:t-1+Math.min(1,(client-centers[t-1])/Math.max(1,centers[t]-centers[t-1]));
    coast.map(n);
  }
  preview(grab.idx)
 };
 el.onpointerup=e=>{
  if(!grab)return;
  if(grab.moved){coast?.unmapped();ignoreClick=performance.now()+400;openPrint(items[grab.idx].id)}
  grab=null;closeHint()
 };
 el.onpointercancel=()=>{if(grab?.moved&&coast?.enabled()){coast.unmapped();coast.go(F.id)}grab=null;closeHint()};
 el.onclick=e=>{if(performance.now()<ignoreClick)e.preventDefault()};
});
let parked=null;
const stepName=x=>find(x)?.short||({home:'首页',about:'经历',contact:'联系'})[x];
function edgeTargets(id,prev,next){
 for(const [selector,dest] of [['.prev',prev],['.next',next]]){
   const el=$(selector,dock),forward=selector==='.next',label=$('span',el);
   el.dataset.dest=dest;
   el.ariaLabel=(forward?'向后浏览，':'向前浏览，')+pageName(dest);
   label.textContent=id==='home'&&dest==='about'?'我的经历':id==='home'&&dest==='report'?'翻开图鉴':id==='contact'&&dest==='home'?'回到首页':stepName(dest)
 }
}
const stitch=dom('div','drift-context','<span></span><svg viewBox="0 0 68 16" aria-hidden="true"><path d="M0 8Q13 -3 34 8T68 8"/><path d="M0 8Q13 19 34 8T68 8"/><circle cx="34" cy="8" r="3"/></svg><span></span>');
stitch.setAttribute('aria-hidden','true');
$('.topbar').append(stitch);
function setSpread(pair){
 parked=pair;dock.classList.toggle('spread-open',!!pair);
 root.classList.toggle('open-water',!!pair);
 if(pair){
    edgeTargets(F.id,...pair);
    stitch.firstChild.textContent=stepName(pair[0]);stitch.lastChild.textContent=stepName(pair[1])
 }else if(current)sync()
}
function rememberedAt(hash){
 const p=paramFor(hash);
 if(!p.get('spread')||!p.has('at'))return null;
 return {from:p.get('spread'),p:Number(p.get('at'))/1000}
}
let restoring=false;
F.rememberCurrent=anchor=>{
 if(restoring||!current||F.id!==idFor(location.hash)||history.state?.layer||index.open||panel.open||zoom.open)return;
 const saved=rememberedAt(location.hash);
 if(!saved&&!anchor||saved&&anchor&&saved.from===anchor.from&&Math.abs(saved.p-anchor.p)<.001)return;
 const p=new URLSearchParams(F.params);
 if(anchor){p.set('spread',anchor.from);p.set('at',Math.round(anchor.p*1000))}
 const path=pathOf(F.id,p);
 if(path===location.hash)return;
 history[anchor&&!saved&&!history.state?.drift?'pushState':'replaceState']({folio:F.id},'',path);
};
function sync(){
 closeHint();const id=F.id,pos=order(id),item=find(id);
 root.dataset.case39=id;root.dataset.chapter=item?.gi??-1;
 $('#reader-title').textContent=pageName(id);
 document.title=id==='home'?'任颢天 · 市场内容与独立创作':pageName(id)+' · 任颢天';
 $$('.topbar a').forEach(el=>{if(el.hash===url(id))el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
 const prev=pos>0?routes[pos-1]:id==='about'?'home':'about';
 const next=pos===routes.length-1?'home':pos<0?'contact':routes[pos+1];
 edgeTargets(id,...(parked||[prev,next]));
 if(id==='home')F.coverTarget(cover.dataset.focus||'report');
 $$('.part',rail).forEach((p,i)=>p.classList.toggle('active',i===item?.gi));
 ticks.forEach((t,i)=>{if(t.dataset.tick===id)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current')});
 placeMarker();
 const badge=$('.mobile-index');
 badge.textContent=item?pad(pos)+' / '+items.length:'作品索引';
 badge.setAttribute('aria-label',item?'第 '+pos+' 项，共 '+items.length+' 项，打开作品索引':'作品索引');
}
F.coverTarget=id=>{
 if(F.id!=='home'||!find(id))return;
 edgeTargets('home','about',id);
 dock.dataset.picking=id==='report'?'no':'yes';
};
function step(dir){
 const el=$(dir>0?'.next':'.prev',dock);
 if(el.dataset.dest)resume(el.dataset.dest)
}
$$('.step').forEach(el=>{
 // A quick tap after panning does not always dispatch a compatibility click.
 // Commit at touchend, keep keyboard and mouse activation native.
 let point=null,tapTime=-1000;
 el.addEventListener('touchstart',e=>{
   const p=e.touches[0];
   point=e.touches.length===1?{x:p.clientX,y:p.clientY,to:el.dataset.dest,id:p.identifier}:null
 },{passive:true});
 const release=()=>{point=null};
 el.addEventListener('touchcancel',release,{passive:true});
 el.addEventListener('touchmove',e=>{
   const p=e.touches[0];
   if(point&&(e.touches.length!==1||Math.hypot(p.clientX-point.x,p.clientY-point.y)>11))release()
 },{passive:true});
 el.addEventListener('touchend',e=>{
   const p=e.changedTouches[0],at=point;release();
   if(e.defaultPrevented||!at||!p||e.touches.length||at.id!==p.identifier||!at.to||Math.hypot(p.clientX-at.x,p.clientY-at.y)>11)return;
   if(e.cancelable)e.preventDefault();
   tapTime=performance.now();understood();resume(at.to)
 },{passive:false});
 el.onclick=e=>{
   if(e.detail&&performance.now()-tapTime<425)return;
   understood();step(+el.dataset.step)
 }
});
document.addEventListener('motion-changed',()=>{if(current)sync()});
F.step=step;
function openPrint(id){
 const selected=F.chosenPrint(id);
 if(!selected)return go(id);
 go(id,selected.params)
}
function groupLinks(){
 return groups.map(([title,rows],g)=>'<section><h3>'+title+'</h3><div>'+rows.map(([id])=>{
  const x=find(id);
  return '<a href="'+url(id)+'" data-choice="'+id+'"><small>'+pad(order(id))+'</small><span>'+x.title+'</span>'+icon('arrow')+'</a>'
 }).join('')+'</div></section>').join('')
}
index.innerHTML='<header class="drawer-top"><h2>作品索引 <sup>'+items.length+'</sup></h2><label class="catalog-search">'+icon('zoom')+'<input type="search" aria-label="搜索标题、方向或关键词" placeholder="搜索作品或关键词" spellcheck="false" autocomplete="off"></label><button data-dismiss>返回'+icon('close')+'</button></header><div class="cabinet"><div class="sample"></div><div class="catalog">'+groupLinks()+'<p hidden class="no-result" role="status">没有找到相关作品。<button>查看全部</button></p></div></div>';
$('.drawer-top [data-dismiss]',index).before(motion);
motion.hidden=false;
function updateIndex(id){
 const sample=$('.sample',index),w=find(id);if(!w)return;
 $$('.catalog a').forEach(el=>el.classList.toggle('lit',el.dataset.choice===id));
 const chosen=id==='mv'&&movieSearch()?movieSearch():F.chosenPrint(id),target=chosen?.href||url(id);
 if(sample.dataset.id===id&&sample.dataset.to===target)return;
 sample.dataset.id=id;sample.dataset.to=target;
 const picture=chosen?.src?'<img draggable="false" alt="" referrerpolicy="no-referrer" src="'+esc(F.leaf(chosen.src))+'">':art(w);
 const caption=chosen?(chosen.hint?'':'接着看　')+esc(chosen.label):w.desc;
 sample.innerHTML='<a href="'+esc(target)+'">'+picture+'<span>'+caption+icon('out')+'</span></a>';
 animate(sample.firstChild,[{opacity:.1,transform:'translateY(12px) rotate(-1deg)',clipPath:'inset(0 0 80% 0)'},{opacity:1,transform:'none',clipPath:'inset(0)'}],{duration:345})
}
$$('.catalog a').forEach(el=>{
 el.onpointerenter=e=>{if(e.pointerType!=='touch')updateIndex(el.dataset.choice)};
 el.onfocus=()=>updateIndex(el.dataset.choice)
});
const finder=$('.catalog-search input');
const aliases={
 report:'数据分析 产业地图 九城 薪资 白皮书 图表 人才研究 158',
 posters:'企业视觉 海报 品牌 中秋 国庆 TTC 节日 文案 公开可接受 企业文化 插画 漫画 设计 印刷 书籍 A4 单页 新书 易拉宝 1 号位的 AI 转型 1号位 预订',
 editorial:'白皮书 人才流动 跳槽 人工智能 技术报道 选题工具 文章 推文 稿件 编辑 公众号写作 Jev GPT-6 Astra',
 product:'文风分析 产品设计 AI 工具 朱自清 写作 网站',
 game:'恐怖游戏 互动叙事 角色卡 许愿 三符咒 人物卡 PLESHOSE',
 video:'路演 剪辑 字幕 团队 ChatCut 剪映 短片',
 bili:'像我这样的人 嘉宾 AR AR Chalice Dota 2 B站 填词 音频 Bilibili 剪辑',
 mv:'剪辑 视频 音乐 MV Frank Ocean Blood Orange Caroline Polachek Weyes Blood 前期分镜 蝴蝶网 捕蝶网 Butterflynet',
 film:'应用心理 设计 短片 剪辑 成人初显期 心理科普',
 class:'同伴交往 朋友 人际边界 倾听 友谊黄牌 动物身份证 教师 教案 教学 苏州 宜昌 初中 个体辅导 主题团辅',
 center:'宜昌市 夷陵区 青少年成长中心 实习 接待 学校联络 童心童绘 绘本 心理教师 培训 心理漫画大赛 评委',
 activities:'南京师范大学 南师心灵家园 心理气象站 基管部副部长 校园推送 组织策划 户外拓展 密室逃脱 心动 诗歌微电影大赛',
 story:'我死后 女主播 竖屏 叙事 故事 动画 长片 地球 太阳 房管 心魔 沈仪 B 站 B站 Bilibili BV1s32HzMEy2',
 emotion:'情绪模型训练员 AI 数据标注 人工评测 大模型',
 music:'音乐作品 AI 音乐 歌曲 Suno Tidings Tide Fish Curse'
};
const searchable=items.map(w=>[w.title,w.group,w.desc,w.short,aliases[w.id]].join(' ').toLowerCase());
const choices=$$('.catalog a');
function movieSearch(){
 const term=finder.value.replace(/\s+/g,'').toLowerCase();
 if(/butter|caroline|polachek|weyes|蝴蝶|捕蝶|前期分镜/.test(term))return {href:'#project/mv?film=butterfly',src:'assets/framing.svg',label:'Butterfly Net · 前期构图示意',hint:true};
 if(/self|frank|ocean/.test(term))return {href:'#project/mv?film=self',src:'assets/submissions/BV1uy1BzdE2q.webp',label:'Self Control · 非官方 MV',hint:true};
 if(/best|bloodorange/.test(term))return {href:'#project/mv?film=best',src:'assets/best-to-you.webp',label:'Best to You · 非官方 MV',hint:true};
}
function filterIndex(){
 const movie=choices.find(a=>a.dataset.choice==='mv');
 if(movie)movie.href=movieSearch()?.href||F.chosenPrint('mv')?.href||url('mv');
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
 if(coast?.enabled())coast.finish();
 if(index.open)return;
 if(idFor(location.hash)!=='index')overlay('index');
 choices.forEach(a=>{const id=a.dataset.choice;a.href=F.chosenPrint(id)?.href||url(id)});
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
 F.closeProof?.();closeHint();if(!panel.open)beforeDetail=document.activeElement;
 panel.className='drawer '+kind;
 panel.innerHTML='<header class="drawer-top"><div><span class="label">'+meta+'</span><h2 id="detail-title">'+title+'</h2></div><button data-dismiss>返回'+icon('close')+'</button></header><div class="detail-body">'+html+'</div>';
 if(!panel.open)panel.showModal();
 $('.detail-body',panel).scrollTop=0;rise(panel);
 $('[data-dismiss]',panel).focus({preventScroll:true});
}
F.detail=detail;
panel.addEventListener('close',()=>{
 if(!panel.open)F.closeProof?.();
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
 images.onSelect?.(i);
 zoom.innerHTML='<div class="zoom-top"><span>'+caption+'</span><button data-scale>放大原件 '+icon('zoom')+'</button><button data-dismiss aria-label="关闭原件">'+icon('close')+'</button></div>'+
 '<div class="zoom-scroll"><img alt="'+esc(caption)+'" src="'+esc(src)+'"></div>'+
 (images.length>1?'<footer><button data-zdir="-1" aria-label="上一张">'+icon('arrow')+'</button><span>'+pad(i+1)+' / '+pad(images.length)+'</span><button data-zdir="1" aria-label="下一张">'+icon('arrow')+'</button></footer>':'');
 const pane=$('.zoom-scroll'),button=$('[data-scale]');
 let begin=null,moved=false;
 pane.addEventListener('touchstart',e=>{
   begin=images.length>1&&e.touches.length===1&&!pane.classList.contains('big')?e.touches[0]:null;moved=false;
 },{passive:true});
 pane.addEventListener('touchend',e=>{
    if(!begin||!e.changedTouches[0])return;
    const dx=e.changedTouches[0].clientX-begin.clientX,dy=e.changedTouches[0].clientY-begin.clientY;
    if(Math.abs(dx)>46&&Math.abs(dx)>1.65*Math.abs(dy)){
      moved=true;zoomTo(images,(i+(dx<0?1:-1)+images.length)%images.length)
    }
    begin=null
 },{passive:true});
 pane.ontouchcancel=()=>begin=null;
 const photo=$('img',pane);
 const measure=()=>{if(photo.naturalHeight>photo.naturalWidth*2.15)pane.classList.add('long-paper')};
 if(photo.complete)measure();else photo.addEventListener('load',measure,{once:true});
 pane.onclick=button.onclick=()=>{if(moved)return;const big=pane.classList.toggle('big');button.innerHTML=(big?'适应屏幕':'放大原件')+icon('zoom');if(big)pane.scrollLeft=(pane.scrollWidth-pane.clientWidth)/2};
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
function followIssue(id,params,from,source){
 const carried=new URLSearchParams(params||'');
 if(parked&&from===id&&source&&!carried.size){
   source.forEach((value,key)=>{if(!sections.includes(key))carried.set(key,value)})
 }
  if(id==='editorial'&&from==='report'&&!carried.size&&source?.has('view')&&['industry','pay'].includes(source.get('view'))){
    carried.set('story','report');carried.set('column',source.get('view')==='pay'?'3':'0')
  }
 if(id==='editorial'&&from==='editorial'&&source?.has('reason')&&!carried.has('reason'))carried.set('reason',source.get('reason'));
 if(from==='report'&&id==='editorial'&&source?.get('view')==='move'&&!carried.has('reason')){
  carried.set('reason',F.moveReason)
 }else if(from==='editorial'&&id==='report'&&source?.has('reason')&&!carried.has('view')){
  carried.set('view','move');carried.set('reason',F.moveReason)
 }
 return carried
}
function go(id,params={},replace=false){
 if(['book','culture'].includes(id)){
    const hash=F.restorePrint(pathOf(id,params));
    id=idFor(hash);params=paramFor(hash)
 }
 if(!routes.includes(id)&&id!=='about')return;
 const path=pathOf(id,followIssue(id,params,F.id,F.params));
 clearDialogs();
 if(location.hash!==path)history[replace||history.state?.layer?'replaceState':'pushState']({folio:id},'',path);
 render()
}
F.go=go;
function resume(id){
  // Only wayfinding controls return to an earlier reading position.
  // Links to a particular letter, shot or article retain their own arguments.
  const from=F.id;
  const explicit=(id==='editorial'&&from==='report')||(id==='report'&&from==='editorial'&&F.params.has('reason'));
  const state=explicit||from==='home'?{}:saved.get(id)||{};
  go(id,state)
}
F.resume=resume;
F.query=(params={})=>{
 if(index.open||panel.open||zoom.open)return;
 F.params=new URLSearchParams(params);
 history.replaceState({folio:F.id},'',pathOf(F.id,params))
};
function openCase(id){
 let scene=document.getElementById(id);
 if(!scene&&F.views[id])scene=F.views[id]();
 if(scene&&!scene.dataset.bound){
   scene.dataset.bound='yes';
   F.bindings?.[id]?.(scene)
 }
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
 const img=$('.cover-proof img'),selector=({editorial:'.news-fold.opened .drop-print',posters:'.print-triptych .print-cultural img',product:'.real-app',game:'.fortune-table',video:'.ensemble',mv:'.pair-prints',film:'.moving-picture',bili:'.player-host',music:'.music-cover',activities:'.press-cuttings',class:'.name-tags'})[to.id];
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
/* The book hinge is physical. Other cover objects keep their own
   silhouette until they reach their position on the open desk. */
function turn(from,to,initial){
 if(!from||initial||quiet()||from===to){if(from!==to)clearScene(from);return}
 const fold=(from.id==='home'&&to.id==='report')||(from.id==='report'&&to.id==='home');
 if(fold&&cover.dataset.focus==='report'&&turnBook(from,to))return;
 const edge=dom('div','folio-edge');stage.append(edge);
 from.inert=true;from.style.zIndex=1;to.style.zIndex=2;edge.style.zIndex=3;
 const carry=carryArtwork(from,to,edge);
 const a=animate(from,[{opacity:1},{opacity:0,scale:.91,translate:'0 -3%'}],{duration:335,fill:'both'});
 const b=animate(to,[{opacity:0,scale:.95,translate:'0 3%'},{opacity:1,scale:1,translate:'0 0'}],{delay:112,duration:575,fill:'both'});
 const finish=()=>{
  if(transition?.finish!==finish)return;
  transition=null;a?.cancel();b?.cancel();carry?.();edge.remove();clearScene(from);to.style.removeProperty('z-index')
 };
 transition={finish};if(b)b.onfinish=finish;else finish()
}
function showNotes(){
 const n=F.notes[F.id];
 if(n){overlay({notes:1});detail(n[0],n[1],n[2]||pageName(F.id),'notes')}
}
function readRoute(id){
 // Choosing someone on the dial sets the cast for the next seven letters.
 // Only touching the open card itself opts into its long reference text.
 if(id==='game'&&['cards','map','letters'].includes(F.params.get('mode')))delete current.dataset.engaged;
 else if(['product','game'].includes(id)&&F.params.has('mode')&&!restoring)current.dataset.engaged='yes';
 F.routes[id]?.();
 if(F.params.get('notes')==='1')showNotes();
 else if(F.params.get('archive')==='1'&&(id==='bili'||id==='story'))F.actions.archive();
 else if(F.params.get('draft')==='pitch'&&id==='editorial')F.actions.pitch();
 else if(F.params.get('draft')==='jev'&&id==='editorial')F.actions.jev()
}
function depart(){
 if(!current)return;
 F.leave[F.id]?.();
 $$('video,audio',current).forEach(m=>m.pause());
 if(F.id==='bili')$('.player-host iframe',current)?.remove()
}
function select(id,next){
 current=next;F.id=id;F.at=order(id)-1;stage.dataset.active=id;sync()
}
function opened(id){document.dispatchEvent(new CustomEvent('project-opened',{detail:id}))}
const saved=new Map();
let rememberGesture=false;
function drift(id){
 if(!current||id===F.id||index.open||panel.open||zoom.open)return;
 const prev=F.id,from=current,next=openCase(id);
 const state=new URLSearchParams(F.params);sections.forEach(k=>state.delete(k));saved.set(prev,state);
 depart();select(id,next);
 F.params=new URLSearchParams(saved.get(id)||'');
  if(id==='activities'&&prev==='center'&&!next.dataset.visited&&!F.params.has('issue'))F.params.set('issue','2');
 if(next.dataset.engaged)delete next.dataset.engaged;
 if((prev==='report'&&id==='editorial')||(prev==='editorial'&&id==='report')){
   if(prev==='report')F.params=new URLSearchParams();
   if(prev==='editorial'&&state.has('reason'))F.params=new URLSearchParams();
   F.params=followIssue(id,F.params,prev,state);
 }
 history[rememberGesture?'pushState':'replaceState']({folio:id,drift:true},'',pathOf(id,F.params));rememberGesture=false;
 if(from.contains(document.activeElement))stage.focus({preventScroll:true});
 if(!next.dataset.visited||(prev==='report'&&id==='editorial')||(prev==='editorial'&&id==='report'&&state.has('reason'))){
    next.dataset.visited='true';F.routes[id]?.()
 }
 if(['video','film','mv','class'].includes(id))F.enter[id]?.({initial:false,prev,drift:true});
 opened(id)
}
coast=F.coast=F.makeCoast({mount:openCase,activate:drift,position,onSpread:setSpread});
function render(){
 const hash=F.restorePrint(location.hash);
 if(hash!==location.hash)history.replaceState({...(history.state||{}),folio:'posters'},'',hash);
 let id=idFor(hash);
 if(id==='index'||id==='selected-work52'){if(current)return openIndex();id='home'}
 if(!routes.includes(id)&&id!=='about')id='home';
 const initial=!current,prev=F.id;
 if(!initial&&prev!==id){
   const state=new URLSearchParams(F.params);sections.forEach(k=>state.delete(k));saved.set(prev,state)
 }
 const waypoint=null;
 F.params=paramFor(hash);F.params.delete('spread');F.params.delete('at');
 if(initial&&id!=='home')clearScene(cover);
 const both=coast.enabled()&&coast.active(id);
 if(prev===id&&current){
  clearDialogs();
   if(both&&waypoint){restoring=true;readRoute(id);if(!coast.restore(waypoint))coast.go(id,true);restoring=false;return}
  readRoute(id);if(both)coast.go(id);return
 }
 transition?.finish();clearDialogs();
 const from=current;
 if(coast.enabled()&&!both)coast.leave(from);
 const next=openCase(id);depart();select(id,next);
 if(!both){next.inert=false;next.hidden=false}
 next.scrollTop=0;next.dataset.visited='true';
 document.documentElement.removeAttribute('data-deep-link');
 if(!initial&&(!document.activeElement.closest('.topbar,.binding')))stage.focus({preventScroll:true});
 if(coast.active(id)){
   restoring=!!waypoint;
   if(both&&!waypoint)coast.go(id);else coast.start(id)
 }
 F.enter[id]?.({initial,prev,drift:both});
 readRoute(id);opened(id);
 if(waypoint&&coast.enabled())coast.restore(waypoint);
 restoring=false;
 if(!both)turn(from,next,initial);
 busyUntil=performance.now()+(!both&&!quiet()&&!initial?(prev==='home'&&id==='report'?820:445):0);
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
 if(e.key==='Escape'&&F.id==='bili'&&current?.closeStream?.()){e.preventDefault();return}
 if(e.key==='Escape'&&F.dismiss?.()){e.preventDefault();return}
  if(e.key==='Escape'&&current.classList.contains('expanded')){e.preventDefault();$('.enlarge',current)?.click();return}
 if(e.key==='Escape'&&parked){e.preventDefault();go(F.id);return}
 if(e.key==='Escape'){e.preventDefault();if(F.id==='home')F.previewCover('report',true);else go('home');return}
 if(e.key==='Home'&&coast.enabled()){e.preventDefault();go('home');return}
 if(e.key==='End'&&coast.enabled()){e.preventDefault();go('contact');return}
 if(['PageDown','PageUp'].includes(e.key)&&coast.enabled()){
   e.preventDefault();if(!e.repeat)step(e.key==='PageDown'?1:-1);return
 }
 if(e.key==='i'||e.key==='I'){e.preventDefault();openIndex();return}
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();if(!e.repeat){const d=e.key==='ArrowRight'?1:-1;if(!coast.enabled()||!coast.stepStop(d,true))step(d)}
 }
});
/* Scroll belongs to the paper under the pointer until its edge. A new
   gesture there continues down the run. No delayed multi-page latch. */
let wheelTime=0,wheelIntent=0,owner=null,edgeGuard=0;
F.insideFrame=(node)=>{
 // Respect the site's own reading and editing first. Only a fresh gesture
 // at the limit of the document is handed to the surrounding collection.
 let previous=0,local=false,sign=0;
 const doc=node.contentDocument;
 if(!doc)return;
 // Scrolling past an embedded demo is the default. Tapping into it or
 // picking an inner tab hands reading to that demo, through its next edge.
 const activity=node.closest('.scene');
 const engaged=()=>!parked&&activity?.dataset.engaged==='yes';
 function canRead(start,horizontal,direction){
   if(!engaged())return false;
   for(let box=start;box&&box.nodeType===1;box=box.parentElement){
     const style=doc.defaultView.getComputedStyle(box);
     const overflow=horizontal?style.overflowX:style.overflowY;
     const distance=horizontal?box.scrollWidth-box.clientWidth:box.scrollHeight-box.clientHeight;
     if(distance>4&&(/auto|scroll/.test(overflow)||box===doc.scrollingElement&&!/hidden|clip/.test(overflow))){
       const pos=horizontal?box.scrollLeft:box.scrollTop;
       if(direction<0?pos>2:pos<distance-3)return true
     }
     // A detail sheet covers the (much longer) list underneath.
     if(style.position==='fixed'||distance>4&&(horizontal?style.overscrollBehaviorX:style.overscrollBehaviorY)==='contain')break
   }
   return false
 }
 doc.addEventListener('click',e=>{if(e.isTrusted&&activity)activity.dataset.engaged='yes'},{capture:true});
 doc.addEventListener('wheel',e=>{
   if(!coast.enabled()||document.fullscreenElement||current?.classList.contains('expanded')||e.defaultPrevented||e.ctrlKey||e.metaKey||!e.cancelable)return;
   const sideways=Math.abs(e.deltaX)>Math.abs(e.deltaY),delta=sideways?e.deltaX:e.deltaY;
   if(!delta||e.target.closest('select,input[type=range]')||e.target.closest('input,textarea,[contenteditable="true"]')?.contains(doc.activeElement))return;
   const now=performance.now(),turn=now-previous>208||Math.sign(delta)!==sign;
   if(turn){local=false;rememberGesture=true}previous=now;sign=Math.sign(delta);
   if(local&&engaged())return;
   if(canRead(e.target,sideways,sign)){local=true;return}
   e.preventDefault();
   if(quiet()){if(turn)coast.stepStop(sign,true)}else coast.delta(delta*(e.deltaMode===1?16:1),sideways,e.timeStamp+doc.defaultView.performance.timeOrigin)
 },{passive:false});
 // A page embedded in the work keeps its own scrolling and input.
 // After it reaches an edge, the *next* swipe can leave the page.
 // Use deltas on screen, independent of the frame's moving transform.
 let touch=null;
 doc.addEventListener('touchstart',e=>{
    touch=null;
    if(e.touches.length!==1||e.defaultPrevented||!coast.enabled()||document.fullscreenElement||current?.classList.contains('expanded')||
       e.target.closest('input[type=range],select,[role=slider],video,audio,canvas'))return;
    const field=e.target.closest('input,textarea,[contenteditable=true]');
    if(field&&(field.contains(doc.activeElement)||doc.getSelection()?.toString()))return;
    const a=e.touches[0];touch={x:a.screenX,y:a.screenY,box:e.target,active:false}
 },{passive:true});
 doc.addEventListener('touchmove',e=>{
   const m=touch;
   if(!m||e.touches.length!==1||!e.cancelable||e.defaultPrevented||current?.classList.contains('expanded'))return;
   const a=e.touches[0],dx=m.x-a.screenX,dy=m.y-a.screenY;
   if(!m.active){
     if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
     m.xAxis=Math.abs(dx)>Math.abs(dy)*1.18;
     const dir=Math.sign(m.xAxis?dx:dy);
     if(canRead(m.box,m.xAxis,dir)){touch=null;return}
     m.active=true;rememberGesture=true;understood()
   }
   e.preventDefault();
   const shift=m.xAxis?dx:dy;
   if(quiet()){
     if(Math.abs(shift)>62){touch=null;coast.stepStop(Math.sign(shift),true)}
     return
   }
   const stride=m.xAxis?Math.max(330,innerWidth):Math.min(900,Math.max(406,innerHeight*.826));
   if(shift)coast.delta(shift*350/stride,false);
   m.x=a.screenX;m.y=a.screenY
 },{passive:false});
 for(const event of ['touchend','touchcancel'])doc.addEventListener(event,()=>touch=null,{passive:true});
 doc.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!e.defaultPrevented&&current?.classList.contains('expanded'))$('.enlarge',current)?.click()
 })
};
function wheel(e){
 if(e.ctrlKey||e.metaKey||e.defaultPrevented||index.open||panel.open||zoom.open||document.fullscreenElement||e.target.closest('input:not([type=range]),textarea,select,iframe,[data-keep-wheel]:not(.real-app)'))return;
 const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY);
 const dy=(horizontal?e.deltaX:e.deltaY)*(e.deltaMode===1?17:e.deltaMode===2?innerHeight:1);
 if(!dy||horizontal&&e.target.closest('.tabs,.horizontal'))return;
 const t=performance.now(),fresh=t-wheelTime>210||wheelIntent*dy<0;
 if(fresh){owner=null;wheelIntent=0;rememberGesture=true}
 wheelTime=t;wheelIntent+=dy;
 const onRail=dock.contains(e.target);
 if(!onRail&&!horizontal&&stage.contains(e.target)&&!parked){
   if(owner==='inner')return;
   if(owner!=='paper'){
    for(let el=e.target;el&&el!==stage;el=el.parentElement){
     if(el.scrollHeight>el.clientHeight+11&&/(scroll|auto)/.test(getComputedStyle(el).overflowY)&&
       (dy<0?el.scrollTop>2:el.scrollTop+el.clientHeight<el.scrollHeight-3)){owner='inner';return}
    }
   }
 }
 if(!e.cancelable)return;
 e.preventDefault();
 if(t<busyUntil||t<edgeGuard)return;
 if(owner==='book'){
    if(!coast.enabled()||transition||quiet()||Math.abs(dy)<4)return;
    owner=null;wheelIntent=dy;rememberGesture=true
 }
 if(coast.enabled()){
   if(coast.homeward()&&dy<0&&fresh&&Math.abs(dy)>28){owner='book';edgeGuard=t+650;go('home');return}
   if(quiet()){
     if(Math.abs(wheelIntent)>49){owner='book';coast.stepStop(Math.sign(wheelIntent),true)}return
   }
   owner='paper';understood();coast.delta(dy,horizontal,e.timeStamp+performance.timeOrigin);return
 }
 if(Math.abs(wheelIntent)<26||F.id==='about'&&!onRail)return;
 owner='book';if(F.id==='home'&&dy<0&&!onRail)return;
 if(F.id==='home'&&dy>0){understood();go(cover.dataset.focus||'report')}
 else step(Math.sign(dy))
}
root.addEventListener('wheel',wheel,{passive:false});
let pan=null,skipTap=0;
stage.addEventListener('click',e=>{
 if(e.detail>0&&performance.now()<skipTap){e.preventDefault();e.stopImmediatePropagation()}
},true);
stage.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button||e.altKey||e.shiftKey||e.ctrlKey||e.metaKey||transition||document.fullscreenElement)return;
 if(e.target.closest('summary,input,video[controls],iframe,select,textarea,.tabs,[contenteditable],.volume,.cover-proof'))return;
 const inner=e.target.closest('.horizontal');
 if(inner&&inner.scrollWidth>inner.clientWidth+3)return;
 if(e.target.closest('[data-interactive]')&&!(e.pointerType==='touch'&&e.target.closest('.cinema,.player-host,.watch-bili')))return;
 if(e.target.closest('a,button')&&!e.target.closest('[data-chase],.hanging,.paper-clip,.source-paper,.slide-media,.notices,.join-label')&&e.pointerType!=='touch')return;
 pan={x:e.clientX,y:e.clientY,id:e.pointerId,time:performance.now(),last:performance.now(),lx:e.clientX,moved:false,speed:0,source:F.id}
});
stage.addEventListener('pointermove',e=>{
 if(!pan||pan.id!==e.pointerId)return;
 const dx=e.clientX-pan.x,dy=e.clientY-pan.y;
 if(!pan.moved){
  if(Math.abs(dy)>9&&Math.abs(dy)>Math.abs(dx)*.86){pan=null;return}
  if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*1.4)return;
  if(e.pointerType==='mouse'&&e.target.closest('p,h1,h2,blockquote')&&getSelection()?.toString()){pan=null;return}
  pan.moved=true;understood();rememberGesture=true;stage.setPointerCapture(e.pointerId);stage.classList.add('panning');
  if(coast.enabled())pan.start=coast.begin()
 }
 const t=performance.now(),dt=Math.max(9,t-pan.last);
 const velocity=(pan.lx-e.clientX)*1000/(stage.clientWidth*dt);
 pan.speed=pan.speed*.36+.64*velocity;pan.lx=e.clientX;pan.last=t;
 if(pan.start!=null&&!quiet())coast.dragTo(pan.start,-dx/stage.clientWidth);
});
function endPan(e){
 if(!pan||pan.id!==e.pointerId)return;
 const p=pan;pan=null;stage.classList.remove('panning');
 if(!p.moved)return;
 const dx=p.x-e.clientX,now=performance.now(),cancel=e.type!=='pointerup';
 skipTap=now+220;
 const full=Math.abs(dx)>Math.min(76,stage.clientWidth*.18)||Math.abs(dx)>34&&now-p.time<310;
 if(p.start!=null){
   if(!cancel&&full&&(quiet()||p.start<.01&&dx<0)){
    coast.release(0,true);if(!quiet()||!coast.stepStop(Math.sign(dx),true))step(Math.sign(dx));return
   }
   let v=now-p.last>98?0:p.speed;
   if(e.pointerType==='touch'&&full&&Math.abs(v)<.69&&stage.clientWidth<780)v=Math.sign(dx)*.71;
   coast.release(v,cancel)
 }else if(!cancel&&full){
   if(p.source==='home'&&dx>0)go(cover.dataset.focus||'report');else step(Math.sign(dx))
 }
}
stage.addEventListener('pointerup',endPan);stage.addEventListener('pointercancel',endPan);
stage.addEventListener('lostpointercapture',e=>{if(e.target===stage&&pan?.moved)endPan(e)});
/* A vertical swipe follows the same coordinate as a horizontal drag.
   Native scrollers, live input, film controls and the two embedded apps
   keep their own gestures. Decide the owner once, at gesture start. */
let finger=null,ownGesture;
function innerScroll(el,dir){
 for(let b=el;b&&b!==stage&&b!==root;b=b.parentElement){
   if(b.scrollHeight>b.clientHeight+11&&/(scroll|auto)/.test(getComputedStyle(b).overflowY)&&
     (dir<0?b.scrollTop>2:b.scrollTop+b.clientHeight<b.scrollHeight-3))return true
 }
 return false
}
// Register a non-passive owner in advance on WebViews which decide at
// pointer-down whether a later move can be cancelled.
root.addEventListener('touchmove',e=>{if(finger?.active&&e.cancelable)e.preventDefault()},{passive:false});
root.addEventListener('touchstart',e=>{
 if(finger?.active&&finger.from!=null)coast.release(0,true);
 ownGesture?.abort();finger=null;
 if(e.touches.length!==1||e.defaultPrevented||index.open||zoom.open||panel.open||!current||transition||
   document.fullscreenElement||current.classList.contains('expanded')||!coast.enabled()&&F.id!=='home'||
   e.target.closest('input:not([type=range]),textarea,video[controls],audio,[contenteditable],iframe,[data-keep-wheel]:not(.real-app),select,[role=slider],.topbar,.range'))return;
 const a=e.touches[0];finger={x:a.clientX,y:a.clientY,last:a.clientY,t:performance.now(),v:0,el:e.target,active:false};
 // Touching a native range normally seeks on contact, before we know
 // whether this is a swipe. Keep mouse, keyboard and assistive input native.
 if(e.target.matches('input[type=range]:enabled')){
   if(!e.cancelable){finger=null;return}
   e.preventDefault();
   finger.track=e.target.getBoundingClientRect()
 }
 // The selected plot or paragraph can be replaced before the finger lifts.
 // Touch events keep going to the original target, even off the document.
 ownGesture=new AbortController();
 const signal=ownGesture.signal;
 e.target.addEventListener('touchmove',moveTouch,{signal,passive:false});
 for(const typ of ['touchend','touchcancel'])e.target.addEventListener(typ,dropTouch,{signal,passive:true})
},{passive:false});
function setControl(f,x){
 const s=f.el,box=f.track,old=s.value;
 const fraction=Math.max(0,Math.min(1,(x-box.left)/Math.max(1,box.width)));
 s.value=String((+s.min||0)+fraction*((+s.max||100)-(+s.min||0)));
 if(s.value!==old){
   s.dispatchEvent(new Event('input',{bubbles:true}));f.changed=true
 }
}
function moveTouch(e){
 const f=finger;if(!f)return;
 if(e.touches.length!==1||!e.cancelable||e.defaultPrevented){if(f.active&&f.from!=null)coast.release(0,true);finger=null;return}
 const a=e.touches[0],dx=f.x-a.clientX,dy=f.y-a.clientY;
 if(!f.active){
    if(f.scrubbing||Math.abs(dx)>7&&Math.abs(dx)>Math.abs(dy)*.88){
       if(!f.track){finger=null;return}
       e.preventDefault();f.scrubbing=true;setControl(f,a.clientX);return
    }
    if(Math.abs(dy)<7)return;
    if(pan?.moved||!parked&&innerScroll(f.el,Math.sign(dy))){finger=null;return}
    f.active=true;pan=null;understood();rememberGesture=true;
    f.base=Math.min(900,Math.max(406,innerHeight*.826));
    if(coast.enabled()&&!quiet())f.from=coast.begin();
 }
 e.preventDefault();
 const now=performance.now();f.v=.52*f.v+.48*((f.last-a.clientY)*1000/f.base/Math.max(now-f.t,9));f.t=now;f.last=a.clientY;
 if(f.from!=null)coast.dragTo(f.from,dy/f.base)
}
function dropTouch(e){
 ownGesture?.abort();
 const f=finger;finger=null;
 if(f?.track&&!f.active&&e.type==='touchend'){
   setControl(f,e.changedTouches[0]?.clientX??f.x);
   if(f.changed)f.el.dispatchEvent(new Event('change',{bubbles:true}));
   return
 }
 if(!f?.active)return;
 const delta=f.y-f.last,done=e.type==='touchend',speed=performance.now()-f.t<95?f.v:0;
 skipTap=performance.now()+200;
 if(f.from!=null){
   const returnHome=done&&f.from<.01&&delta<-81;
   coast.release(speed,!done||returnHome);
   if(returnHome)go('home')
 }else if(done&&Math.abs(delta)>38){
   if(F.id==='home'){if(delta>0)go(cover.dataset.focus||'report')}
   else if(!coast.stepStop(Math.sign(delta),true))step(Math.sign(delta))
 }
}

render()
})();
