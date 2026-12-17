(()=>{'use strict';
const $=s=>document.querySelector(s),reader=$('#project-reader');if(!reader)return;
document.body.classList.add('experience37');document.body.classList.remove('composition34');
const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('reduced-motion');
const works=[
{id:'bili',n:1,name:'B 站视频创作',short:'视频创作',kind:'个人账号 · 独立制作',note:'选题、文案、声音、剪辑、封面与发布，均由我完成。',art:window.publicBili21.find(v=>v.id==='BV1CK421h7iW').image},
{id:'video',n:4,name:'PICK ME · 最终路演',short:'路演视频',kind:'TTC · 剪辑与包装',note:'团队视频中的剪辑、字幕包装与版本协作。',art:'assets/ttc-final-roadshow.jpg'},
{id:'report',n:2,name:'AI 人才市场图鉴',short:'行业图鉴',kind:'TTC · 资料、视觉与传播',note:'参与资料整理、图表与页面制作，以及发布后的分发跟踪。',art:'assets/ttc-cover.webp'},
{id:'editorial',n:3,name:'行业选题与稿件',short:'选题写作',kind:'TTC · 公众号内容',note:'行业选题、稿件撰写与公众号发布。',art:null},
{id:'book',n:5,name:'新书宣传与物料',short:'新书宣传',kind:'TTC · 营销与物料',note:'新书营销沟通、A4 宣传页与易拉宝制作。',art:'assets/ttc-book-a4.png'},
{id:'film',n:0,name:'二十而已，我正要长大',short:'心理科普',kind:'应用心理 · 脚本与剪辑',note:'一支面向同龄人的心理科普视频，05′22″。',art:'assets/film-160.webp'},
{id:'class',n:7,name:'心理课程与团体活动',short:'心理课程',kind:'学校实践 · 课程设计',note:'学校心理课程、主题团辅与学生社团工作。',art:'assets/image27.webp'},
{id:'activities',n:8,name:'活动与培训支持',short:'活动组织',kind:'心理实践 · 组织与执行',note:'课程之外的现场协作、绘本工坊与培训支持。',art:'assets/image34.webp'},
{id:'emotion',n:9,name:'情绪语料与模型评测',short:'模型评测',kind:'腾讯云雀 · 语料与人工评测',note:'撰写与标注 600 余条文案，关注情绪理解和回答偏差。',art:null},
{id:'product',n:6,name:'笔搭子',short:'笔搭子',kind:'个人产品 · AI 辅助开发',note:'一个私人写作与文本解读工具。进入原项目界面。',art:'assets/bidazi-original37.png'},
{id:'music',n:10,name:'潮信 · Tidings',short:'AI 音乐',kind:'个人创作 · 声音与视觉',note:'歌词、对唱、配器与封面的制作探索。',art:'assets/tide.webp'},
{id:'game',n:11,name:'三符契',short:'三符契',kind:'互动叙事 · 个人项目',note:'从取信、拆信到燃符，用动作进入故事。',art:'assets/sanfu-original37.png'}
];
const sequence41=['report','product','game','bili','film','music','editorial','video','book','class','activities','emotion'];if(window.experience41)works.sort((a,b)=>sequence41.indexOf(a.id)-sequence41.indexOf(b.id));
const groups = [
  { title: 'TTC 工作', items: [
    { id: 'report', label: '行业图鉴' }, { id: 'editorial', label: '公众号稿件' },
    { id: 'video', label: '路演视频' }, { id: 'book', label: '新书宣传' }
  ] },
  { title: '产品与叙事', items: [
    { id: 'product', label: '笔搭子' }, { id: 'game', label: '三符契' }
  ] },
  { title: '独立影像', items: [
    { id: 'bili', label: 'B 站投稿' }, { href: 'music-videos.html', label: '音乐影像' }
  ] },
  { title: '心理实践', items: [
    { id: 'film', label: '心理科普' }, { id: 'class', label: '课程与团辅' },
    { id: 'activities', label: '活动组织' }, { id: 'emotion', label: '语料与评测' }
  ] },
  { title: '原创音乐', items: [{ id: 'music', label: '歌曲播放器' }] }
];
const readingOrder = groups.flatMap(group => group.items.flatMap(item => item.id ? [item.id] : []));
const readingPosition = index => readingOrder.indexOf(works[index].id) + 1;
function adjacentCase(index, delta) {
  const position = readingOrder.indexOf(works[index].id);
  return works.findIndex(work => work.id === readingOrder[(position + delta + readingOrder.length) % readingOrder.length]);
}
let current=Math.max(0,works.findIndex(w=>location.hash.split('?')[0]==='#project/'+w.id)),motion=[],opening=false;
const animate=(el,k,o={})=>{if(!el||reduced())return;const a=el.animate(k,{duration:560,easing:'cubic-bezier(.16,1,.3,1)',...o});motion.push(a);a.finished.catch(()=>{});return a;};
function clean(){motion.forEach(a=>a.cancel());motion=[];$('.transfer37')?.remove();document.querySelectorAll('.shared-copy39').forEach(el=>el.remove());}
function image(w,cls=''){return w.art?`<img class="${cls}" src="${w.art}" alt="${w.name}作品原件" draggable="false" referrerpolicy="no-referrer">`:'';}
function artwork(w){if(w.id==='bili'){return `<div class="bili-art37">${['BV1UH4y1r75b','BV16t421K7ZB','BV1CK421h7iW'].map(id=>window.publicBili21.find(v=>v.id===id)).filter(Boolean).map(v=>`<img src="${v.image}" alt="B站投稿原封面" referrerpolicy="no-referrer" draggable="false">`).join('')}<span>独立制作 / 选题 → 声音 → 剪辑</span></div>`;}if(w.id==='report')return `<div class="report-art37"><img src="assets/ttc-data.webp" alt="报告图表"><img src="assets/ttc-chapter.webp" alt="报告章节">${image(w)}</div>`;if(w.id==='editorial')return '<div class="type-art37"><small>TTC / 已发布内容</small><strong>AI 人才跳槽，<br>看重的都是什么？</strong><span>报告 → 选题 → 文章 ↗</span></div>';if(w.id==='emotion')return '<div class="emotion-art37"><span>情绪语料 / 人工评测</span><strong>理解一句话，<br>也理解说话的人。</strong><div>文案撰写 <i>—</i> 情绪标注 <i>—</i> 回答评测</div></div>';return image(w);}
const home=document.createElement('main');home.id='home37';
const positions={bili:[0,26,340,230],report:[410,3,225,280],product:[720,28,370,235],music:[1110,2,245,270],film:[1400,26,340,240],game:[1810,4,280,280],video:[2160,26,350,235],editorial:[2570,3,330,280],class:[2940,26,340,230],activities:[3350,4,280,275],emotion:[3700,26,350,235],book:[4120,3,230,280]};
home.innerHTML=`<header class="intro39"><div><p>任颢天 / 应用心理背景 · 内容制作与 AI 实践</p><h1>视频、文字，<em>与交互。</em></h1></div><p class="intro-note39">在团队里做内容，<br>也做自己的产品与创作。<span>12 项作品与经历 / 2026</span></p></header><section class="gallery37 atlas39" aria-label="连续浏览作品，滚轮或拖动平移，点击直接展开" tabindex="0"><div class="canvas39"><div class="thread39" aria-hidden="true"></div>${works.map((w,i)=>{const [x,y,width,height]=positions[w.id];return `<button class="object37 object-${w.id}" data-object37="${i}" style="--x:${x};--y:${y}%;--w:${width}px;--h:${height}px" aria-label="展开${w.name}"><div class="artifact37">${artwork(w)}</div><span class="object-label39"><small>${w.kind}</small><strong>${w.name}</strong><span class="object-detail39">${w.note}</span></span><span class="object-enter37" aria-hidden="true">↗</span></button>`}).join('')}</div></section><div class="home-hint37"><span>滚轮 / 拖动，连续浏览 · 点击作品展开</span><div class="atlas-actions39"><button class="prev37" aria-label="向前浏览作品">←</button><button class="next37" aria-label="向后浏览作品">→</button></div><button class="replay37">重看开场 ↻</button></div>`;
$('#home30').after(home);$('#home30').hidden=true;$('.skip').href='#home37';
const gallery=home.querySelector('.gallery37');
const rail=document.createElement('nav');rail.className='rail37';rail.setAttribute('aria-label','作品导航');rail.innerHTML=`<div class="rail-meta37"><span class="rail-position37"></span><span class="rail-reading37">作品浏览</span></div><div class="rail-scroll37"><div class="rail-items37"><i class="rail-marker37" aria-hidden="true"></i>${works.map((w,i)=>`<button data-rail37="${i}" aria-label="直接打开${w.name}"><span class="rail-art39">${image(w)||'<b>'+ (w.id==='editorial'?'文':'600+')+'</b>'}</span><span>${w.short}</span><i></i></button>`).join('')}</div></div>`;document.body.append(rail);
function sync(){const w=works[current];document.querySelectorAll('.project-map30 a[href^="#project/"]').forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')==='#project/'+w.id?'page':'false'));if(!reader.open)rail.style.setProperty('--reading','100%');home.querySelectorAll('[data-object37]').forEach((el,i)=>{el.classList.toggle('selected37',i===current);el.tabIndex=0;});rail.querySelector('.rail-position37').textContent=String(current+1).padStart(2,'0')+' / 12';rail.querySelectorAll('[data-rail37]').forEach((b,i)=>{b.setAttribute('aria-current',i===current?'page':'false');b.setAttribute('aria-label',(reader.open?'切换到':'直接打开')+works[i].name);});const b=rail.querySelector(`[data-rail37="${current}"]`),m=rail.querySelector('.rail-marker37');m.style.width=b.offsetWidth+'px';m.style.transform=`translateX(${b.offsetLeft}px)`;rail.querySelector('.rail-scroll37').scrollTo({left:Math.max(0,b.offsetLeft-rail.clientWidth/2),behavior:reduced()?'instant':'smooth'});rail.querySelector('.rail-reading37').textContent=reader.open?w.name:'阅读路径 / 滚轮或拖动切换案例';}
function select(i){current=(i+works.length)%works.length;sync();const el=home.querySelector(`[data-object37="${current}"]`);gallery.scrollTo({left:el.offsetLeft-gallery.clientWidth/2+el.clientWidth/2,behavior:reduced()?'instant':'smooth'});}
function firstMedia(){const sels={bili:'.bili-play21',video:'.cut-screen36',report:'.living-book19',editorial:'.editorial36',book:'#ttc-book img',film:'#essay-video',class:'#lesson-image',activities:'#activities img',emotion:'#emotion',product:'.source-product37 iframe',music:'.music-cover',game:'.source-game37 iframe:not([hidden])'};return $(sels[works[current].id])||$('#project-body .story.reading');}
let routeBusy=false,queuedRoute=null;
const prelude=document.createElement('header');prelude.className='case-prelude39';$('#project-body').prepend(prelude);
function clearNames(){document.querySelectorAll('[data-shared39]').forEach(el=>{el.style.viewTransitionName='';el.removeAttribute('data-shared39')});}
function name(el,n){if(!el)return;const r=el.getBoundingClientRect();if(r.bottom<66||r.top>innerHeight-100||r.width<1)return;el.style.viewTransitionName=n;el.dataset.shared39='';}
function sharedHome(i){if(document.body.classList.contains('landing46')){const id=works[i]?.id;const item=document.querySelector(`[data-feature46="${id}"]`);if(item){name(item.querySelector('img,video')||document.querySelector('.front48 .front-art46')||item.querySelector('.front-art46'),'work-art');name(item.querySelector('strong'),'work-title');}return;}if(document.body.classList.contains('story44')){const scene=home.querySelector(`[data-story-project="${works[i]?.id}"]`),heading=home.querySelector('.story-heading44 h1');if(scene&&getComputedStyle(scene).visibility==='visible'){const face=home.querySelector('.story-stage44').dataset.side44==='back'?scene.querySelector('.paper-back44'):scene.querySelector('.artifact37');name(face,'work-art');if(getComputedStyle(heading).visibility==='visible')name(heading,'work-title');}return;}const el=home.querySelector(`[data-object37="${i}"]`);name(el?.querySelector('.artifact37'),'work-art');if(window.experience41)name(el?.querySelector('.object-label39 strong'),'work-title');}
function sharedCase(){name(firstMedia(),'work-art');if(!reader.classList.contains('game-stage43'))name(prelude.querySelector('h1'),'work-title');}
function geometry39(el,kind){const r=el.getBoundingClientRect();if(kind!=='work-title')return r;const range=document.createRange();range.selectNodeContents(el);const text=range.getBoundingClientRect();return {left:r.left,top:r.top,width:Math.min(r.width,text.width),height:r.height};}
function snapshot39(){return [...document.querySelectorAll('[data-shared39]')].map(el=>{const kind=el.style.viewTransitionName,r=geometry39(el,kind),style=getComputedStyle(el);let copy;if(kind==='work-title'){copy=document.createElement('div');copy.textContent=el.textContent;Object.assign(copy.style,{font:style.font,color:style.color,letterSpacing:style.letterSpacing,lineHeight:style.lineHeight,textAlign:'left'});}else{copy=document.createElement('div');copy.className='atlas39 shared-art39';if(el.matches('video,img')){const img=new Image();img.src=el.poster||el.currentSrc||el.src;img.style.cssText='width:100%;height:100%;object-fit:contain';copy.append(img)}else if(el.matches('iframe,.story,.editorial36')||el.querySelector('iframe,video'))copy.innerHTML=artwork(works[current]);else{const inner=el.cloneNode(true);inner.removeAttribute('id');inner.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));inner.style.cssText='width:100%;height:100%;margin:0;transform:none';copy.append(inner);}}copy.classList.add('shared-copy39');Object.assign(copy.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});copy.setAttribute('aria-hidden','true');return {kind,r,copy};});}
async function move39(mode,update,before,after){
 if(routeBusy){queuedRoute={mode,update,before,after};return;}
 routeBusy=true;clean();clearNames();document.documentElement.dataset.journey39=mode;before?.();const from=snapshot39();clearNames();
 try{
  const direction=mode==='previous'?-1:1;
  if(reader.open && mode!=='close' && !reduced() && document.startViewTransition){
    const panel=$('#project-body');
    panel.style.viewTransitionName='folio-body';
    const tr=document.startViewTransition(()=>{update();reader.scrollTop=0});
    try{await tr.finished}catch{}finally{panel.style.viewTransitionName=''}
    return
  }
  if(reader.open&&mode!=='close'&&!reduced()){const exit=animate($('#project-body'),[{opacity:1,transform:'none'},{opacity:0,transform:'none'}],{duration:110,easing:'ease-out',fill:'forwards'});await exit?.finished.catch(()=>{});}
  update();after?.();const targets=[...document.querySelectorAll('[data-shared39]')].map(el=>({kind:el.style.viewTransitionName,el,r:geometry39(el,el.style.viewTransitionName)}));clearNames();
  motion.forEach(a=>a.cancel());motion=[];
  if(!reduced()){
   const shell=reader.open?$('#project-body'):home; if(window.experience41&&reader.open&&(mode==='next'||mode==='previous')){animate(prelude,[{transform:`translateY(${direction*18}px)`,opacity:0},{transform:'none',opacity:1}],{duration:650});}
   animate(shell,[{opacity:.35},{opacity:1}],{duration:360});if(mode==='next'||mode==='previous'){const material=firstMedia(),type=works[current].id;if(['bili','film','video'].includes(type))animate(material,[{clipPath:'inset(12% 0 12% 0)'},{clipPath:'inset(0)'}],{duration:560,easing:'cubic-bezier(.16,1,.3,1)'});else if(['report','book','class'].includes(type))animate(material,[{opacity:.2,transform:'translateY(25px)'},{opacity:1,transform:'none'}],{duration:650,easing:'cubic-bezier(.16,1,.3,1)'});}
   from.forEach(item=>{const to=targets.find(x=>x.kind===item.kind);if(!to||to.r.width<1)return;(reader.open?reader:document.body).append(item.copy);const scaleX=to.r.width/item.r.width,scaleY=to.r.height/item.r.height;const a=animate(item.copy,[{transform:'none',opacity:1},{transform:`translate(${to.r.left-item.r.left}px,${to.r.top-item.r.top}px) scale(${scaleX},${scaleY})`,opacity:1,offset:.82},{transform:`translate(${to.r.left-item.r.left}px,${to.r.top-item.r.top}px) scale(${scaleX},${scaleY})`,opacity:0}],{duration:620});animate(to.el,[{opacity:0},{opacity:0,offset:.85},{opacity:1}],{duration:620});a?.finished.then(()=>item.copy.remove()).catch(()=>item.copy.remove());});
   await Promise.allSettled(motion.map(a=>a.finished));
  }
 }finally{document.querySelectorAll('.shared-copy39').forEach(el=>el.remove());motion.forEach(a=>a.cancel());motion=[];clearNames();routeBusy=false;document.documentElement.removeAttribute('data-journey39');if(queuedRoute){const q=queuedRoute;queuedRoute=null;move39(q.mode,q.update,q.before,q.after);}}
}

function step56(d){
 const pos=readingOrder.indexOf(works[current].id)+d;
 if(pos<0){close();return}
 if(pos>=readingOrder.length){window.finish56();return}
 go(adjacentCase(current,d))
}
function go(i,push=true){const target=(i+works.length)%works.length;if(reader.open&&target===current&&!routeBusy)return;const wasOpen=reader.open;const mode=wasOpen?(readingPosition(target)>readingPosition(current)?'next':'previous'):'open';move39(mode,()=>{current=target;document.dispatchEvent(new CustomEvent(push?'open-project':'navigate-project39',{detail:works[current].n}));reader.scrollTop=0;sync();},()=>{if(!wasOpen)sharedHome(target);else if($('.continue37')?.getBoundingClientRect().top<innerHeight-100&&target===adjacentCase(current,1)){name($('.continue37 .continuation-art39'),'work-art');name($('.continue37 strong'),'work-title');}},()=>{reader.scrollTop=0;sharedCase();});}
function close(){if(!reader.open)return;move39('close',()=>{reader.close();document.body.style.overflow='';history.replaceState(null,'',location.pathname+location.search);document.body.append(rail);window.scrollTo(0,0);const el=home.querySelector(`[data-object37="${current}"]`);const r=el.getBoundingClientRect();if(r.right<0||r.left>innerWidth)gallery.scrollLeft=el.offsetLeft-gallery.clientWidth/2+el.clientWidth/2;sync();el.focus({preventScroll:true});},sharedCase,()=>sharedHome(current));}
const bar=$('.reader-bar');bar.innerHTML='<button id="reader-back">← 作品浏览</button><span id="reader-title"></span><nav aria-label="案例切换"><button aria-label="上一个案例" class="case-prev37" data-prev30>←</button><button class="case-index37">全部作品</button><button aria-label="下一个案例" class="case-next37" data-next30>下一项 →</button></nav><button id="reader-next" hidden></button>';
$('#reader-back').onclick=close;bar.querySelector('.case-prev37').onclick=()=>step56(-1);bar.querySelector('.case-next37').onclick=()=>step56(1);
const onward=$('.onward30');
const connections={report:'公众号 · 从 34 个选题案例到实际稿件',editorial:'路演现场 · 演讲怎样剪成短片',video:'新书宣传 · 同一套素材，三种尺寸',book:'独立产品 · 一段文字怎样得到反馈',product:'互动叙事 · 写下愿望之后',game:'个人影像 · 选题、声音与剪辑',bili:'心理科普 · 给同龄人的一封影像来信',film:'课堂实践 · 从自我介绍到人际边界',class:'校外实践 · 培训与工作坊',activities:'情绪语料 · 人工评测模型的回应',emotion:'原创音乐 · 四首作品',music:'联系'};
function opened(n){const i=works.findIndex(w=>w.n===n);if(i<0)return;current=i;reader.dataset.case39=works[i].id;reader.append(rail);$('#reader-title').textContent=works[i].name;const w=works[i],nextIndex=adjacentCase(i,1),next=works[nextIndex];prelude.innerHTML=`<div><span>${String(readingPosition(i)).padStart(2,'0')} / 12</span><span>${w.kind}</span><a href="#case-content39">${w.id==='product'||w.id==='game'?'直接体验 ↓':'查看作品 ↓'}</a></div><h1>${w.name}</h1><p>${w.note}</p>`;const media=firstMedia();document.querySelectorAll('#case-content39').forEach(el=>el.removeAttribute('id'));if(media&&!media.id)media.id='case-content39';prelude.querySelector('a').onclick=e=>{e.preventDefault();firstMedia()?.scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'})};bar.querySelector('.case-next37').textContent=next.short+' →';onward.innerHTML=`<a href="#project/${next.id}" class="continue37"><p class="connection39">${connections[w.id]}</p><div class="continuation-art39">${artwork(next)}</div><span><small>继续 / ${String(readingPosition(nextIndex)).padStart(2,'0')}</small><strong>${next.name}</strong><em>${next.kind}</em></span><b>↗</b></a>`;if(w.id==='music'){
  bar.querySelector('.case-next37').textContent='联系 →';
  onward.innerHTML='<a class="continue37 finish56" href="#contact"><strong>经历与联系</strong><b>↗</b></a>';
 }
 onward.querySelector('a').onclick=e=>{e.preventDefault();step56(1)};$('#project-body').append(onward);document.querySelectorAll('video').forEach(v=>{if(!v.closest('.story.reading')||v.closest('.ttc-panel[hidden]'))v.pause();});loadOriginal(n);sync();observeReading39();}
var observer39;
function observeReading39(){observer39?.disconnect();document.querySelectorAll('.unseen39').forEach(el=>el.classList.remove('unseen39'));if(reduced())return;observer39=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('unseen39');observer39.unobserve(e.target);}})},{root:reader,threshold:.06});document.querySelectorAll('#project-body .story.reading .depth-copy>section,#project-body .story.reading .chapter,#project-body .story.reading .cut-note36,#project-body .story.reading .cut-role36,.onward30').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('reveal39','unseen39');observer39.observe(el);}});}
reader.addEventListener('scroll',()=>{const length=reader.scrollHeight-reader.clientHeight;const p=length>0?Math.min(100,Math.round(reader.scrollTop/length*100)):100;rail.style.setProperty('--reading',p+'%');rail.querySelector('.rail-reading37').textContent=works[current].name+(reader.scrollTop>30?' · '+p+'%':'');},{passive:true});document.addEventListener('project-opened',e=>{rail.style.setProperty('--reading','0%');opened(e.detail)});reader.addEventListener('close',()=>{document.body.append(rail);sync();});
home.querySelectorAll('[data-object37]').forEach(b=>b.onclick=()=>go(+b.dataset.object37));home.querySelector('.prev37').onclick=()=>gallery.scrollBy({left:-gallery.clientWidth*.75,behavior:reduced()?'instant':'smooth'});home.querySelector('.next37').onclick=()=>gallery.scrollBy({left:gallery.clientWidth*.75,behavior:reduced()?'instant':'smooth'});rail.querySelectorAll('[data-rail37]').forEach(b=>b.onclick=()=>go(+b.dataset.rail37));
// A single route selector is reused from both contexts.
const menu=$('.project-map30');
const menuGroups = menu.querySelector(':scope > div');
menuGroups.className = 'map-groups53';
menuGroups.innerHTML = groups.map(group => `<section><h3>${group.title}</h3>${group.items.map(item =>
  `<a href="${item.href || '#project/' + item.id}"><strong>${item.label}</strong><span aria-hidden="true">↗</span></a>`
).join('')}</section>`).join('');
menuGroups.querySelectorAll('a[href^="#project/"]').forEach(link => {
  const index = works.findIndex(work => link.hash === '#project/' + work.id);
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    menu.close();
    go(index);
  };
});
const showMenu=()=>menu.showModal();bar.querySelector('.case-index37').onclick=showMenu;$('#open-index').onclick=e=>{e.preventDefault();showMenu()};$('#nav-music').onclick=()=>go(works.findIndex(w=>w.id==='music'));
// The canvas pans continuously; the reading body retains native vertical scrolling.
let accum=0,last=0,latched=false;
rail.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey||e.target.closest('input')||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;const now=performance.now();if(now-last>260){accum=0;latched=false;}last=now;e.preventDefault();if(latched)return;accum+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode===1?16:1);if(Math.abs(accum)>80){latched=true;step56(accum>0?1:-1);}},{passive:false});
let panTarget=0,panFrame=0;
function pan(){panTarget=Math.max(0,Math.min(gallery.scrollWidth-gallery.clientWidth,panTarget));const delta=panTarget-gallery.scrollLeft;if(Math.abs(delta)<.7){gallery.scrollLeft=panTarget;panFrame=0;return;}gallery.scrollLeft+=delta*.17;panFrame=requestAnimationFrame(pan);}
gallery.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();if(!panFrame)panTarget=gallery.scrollLeft;panTarget+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode===1?16:1);if(reduced()){gallery.scrollLeft=panTarget;}else if(!panFrame)panFrame=requestAnimationFrame(pan);},{passive:false});
let drag=null,suppress=false;
function bindDrag(el,isCanvas){el.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('input,textarea,video,iframe'))return;cancelAnimationFrame(panFrame);panFrame=0;drag={x:e.clientX,y:e.clientY,left:gallery.scrollLeft,id:e.pointerId,el,moved:false};});el.addEventListener('pointermove',e=>{if(!drag||drag.el!==el)return;const dx=e.clientX-drag.x;if(!drag.moved&&Math.abs(dx)>12&&Math.abs(dx)>Math.abs(e.clientY-drag.y)*1.4){drag.moved=true;el.setPointerCapture(e.pointerId);el.classList.add('dragging37');}if(drag.moved&&isCanvas)gallery.scrollLeft=drag.left-dx;});const end=e=>{if(!drag||drag.el!==el)return;const d=drag;drag=null;el.classList.remove('dragging37');if(el.hasPointerCapture(d.id))el.releasePointerCapture(d.id);if(d.moved){suppress=true;setTimeout(()=>suppress=false,0);if(!isCanvas&&Math.abs(e.clientX-d.x)>65)step56(e.clientX<d.x?1:-1);}};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',()=>{drag=null;el.classList.remove('dragging37')});el.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopImmediatePropagation();}},true);}
bindDrag(gallery,true);bindDrag(prelude,false);
document.addEventListener('keydown',e=>{if((document.body.classList.contains('landing46')&&!reader.open)||e.defaultPrevented||menu.open||document.querySelector('dialog[open]:not(#project-reader)')||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,textarea,select,video,iframe,[contenteditable],.living-book19,.bili-view21,.study17'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const d=e.key==='ArrowRight'?1:-1;reader.open?step56(d):gallery.scrollBy({left:d*gallery.clientWidth*.6,behavior:reduced()?'instant':'smooth'});}});
// Route all in-page case links through the same transition controller.
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.closest('.project-map30')||a.closest('.continue37'))return;const url=new URL(a.href,location.href);const id=url.hash.match(/^#project\/([^?]+)/)?.[1];const i=works.findIndex(w=>w.id===id);if(i<0||url.origin!==location.origin)return;e.preventDefault();e.stopImmediatePropagation();go(i);},true);
function originalFrame(parent,type,title,src,description){const s=document.createElement('section');s.className='source37 source-'+type+'37';s.innerHTML=`<div class="source-head37"><span>${title} / 原项目界面</span><button class="source-reload37">重新开始 ↻</button></div><iframe title="${title}原项目交互" data-src37="${src}" loading="lazy"></iframe><p>${description}</p>`;parent.prepend(s);s.querySelector('button').onclick=()=>{const f=s.querySelector('iframe');f.src=src;};return s;}
const product=$('#product');product.querySelector('.public-product').hidden=true;product.querySelector('.public-product').style.display='none';const ps=originalFrame(product,'product','笔搭子','originals/bidazi/index.html?v=43d','原站模拟 · 内置朱自清《春》公版节选及预置解读，可查看批注、返回编辑、修改文字。实时 AI 解读请使用原产品。');ps.querySelector('p').insertAdjacentHTML('beforeend',' <a href="https://bidazi.cloud/" target="_blank" rel="noopener">打开原产品 ↗</a>');
const game=$('#game');const gs=originalFrame(game,'game','三符契','originals/sanfu/index.html?v=43d','原项目交互节选：点击邮箱取信、拆信，再进入燃符。此处不登记邮箱，不发送来信。');
function loadOriginal(n){const s=n===6?ps:n===11?gs:null;if(s){const f=s.querySelector('iframe');if(!f.src)f.src=f.dataset.src37;}}
// Preserve the real Bili case and move its existing evidence to a media-first reading order.
$('.bili-play21')?.classList.add('case-media37');
function arrival(){if(window.experience41||reader.open||reduced())return;clean();home.classList.add('arrival37');const visible=[...home.querySelectorAll('.object37')].filter(el=>{const r=el.getBoundingClientRect();return r.left<innerWidth&&r.right>0;});
 visible.forEach((el,i)=>{const art=el.querySelector('.artifact37'),paper=el.matches('.object-report,.object-class,.object-book');if(paper){[...art.querySelectorAll('img')].forEach((im,j)=>{const rest=getComputedStyle(im).transform;animate(im,[{opacity:0,transform:'translateY(110px) rotate(-16deg)'},{opacity:1,transform:rest}],{duration:1050,delay:140+i*90+j*100,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'});});}else{animate(art,[{clipPath:'inset(48% 0 48% 0)',opacity:.3},{clipPath:'inset(0)',opacity:1}],{duration:1100,delay:100+i*130,fill:'backwards',easing:'cubic-bezier(.76,0,.24,1)'});}animate(el.querySelector('.object-label39'),[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:650,delay:550+i*100,fill:'backwards'});});
 animate(home.querySelector('.intro39'),[{opacity:0,clipPath:'inset(100% 0 0)'},{opacity:1,clipPath:'inset(0)'}],{duration:900,delay:150,fill:'backwards'});animate(home.querySelector('.thread39'),[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:1500});animate(rail,[{opacity:0,transform:'translateY(25px)'},{opacity:1,transform:'none'}],{duration:750,delay:450,fill:'backwards'});const skip=document.createElement('button');skip.className='skip-entry37';skip.textContent='跳过开场';home.append(skip);const end=()=>{clean();skip.remove();home.classList.remove('arrival37')};skip.onclick=end;Promise.allSettled(motion.map(a=>a.finished)).then(()=>{skip.remove();home.classList.remove('arrival37')});}

window.folio41={works,groups,step:step56,open:go,close,current:()=>current,focus:i=>{if(!reader.open){current=i;sync();}}};
window.portfolioHistory39=n=>{if(n<0){if(reader.open){close();return true;}return false;}const i=works.findIndex(w=>w.n===n);if(i<0||(reader.open&&i===current))return false;go(i,false);return true;};
const motionButton=$('#motion');if(motionButton)home.querySelector('.home-hint37').append(motionButton);home.querySelector('.replay37').onclick=arrival;window.addEventListener('resize',sync);if(reader.open)opened(works[current].n);else{sync();requestAnimationFrame(()=>requestAnimationFrame(arrival));}
})();
