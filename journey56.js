(()=>{
const api=window.folio41, reader=document.querySelector('#project-reader');
if(!api||!reader)return;
const order=api.groups.flatMap(g=>g.items.filter(x=>x.id).map(x=>({...api.works.find(w=>w.id===x.id),...x,group:g.title})));
const pad=i=>String(i+1).padStart(2,'0');
const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('reduced-motion');
const clues={
 report:'从数据口径到城市产业地图',editorial:'34 个公开案例，怎样筛选报道角度',video:'路演现场的剪辑与字幕',book:'宣传页、易拉宝与演讲末页',
 product:'读一段文字，查看相似作者和匹配理由',game:'取信、燃符，追查人物之间的关联',bili:'从填词到成片，累计播放 40 万+',film:'一支写给同龄人的心理短片',
 class:'用「友谊黄牌」讨论人际边界',activities:'心理教师培训与绘本工作坊',emotion:'600 余条情绪语料与人工评测',music:'潮信、鱼泪、Be Mum、诅咒'
};
const art=w=>w.art?'<img alt="" src="'+w.art+'">':'<i>'+(w.id==='editorial'?'刊':'语')+'</i>';
const rail=reader.querySelector('.rail37')||document.querySelector('.rail37');
const strip=document.createElement('div');strip.className='strip56';
strip.innerHTML='<button aria-label="向前翻阅">←</button><div class="track56"><div>'+order.map((w,i)=>'<span title="'+w.name+'">'+pad(i)+'</span>').join('')+'</div><input type="range" min="0" max="11" step="1" aria-label="定位作品，松手打开"></div><button aria-label="向后翻阅">→</button>';
rail.append(strip);
const slider=strip.querySelector('input'),preview=document.createElement('aside');
preview.className='peek56';preview.hidden=true;reader.append(preview);
let current=0,drag=false;
function mark(i){
 slider.value=i;slider.setAttribute('aria-valuetext',order[i].name);
 strip.querySelectorAll('span').forEach((s,k)=>s.classList.toggle('at56',k===i));
}
function reset(){preview.hidden=true;drag=false;mark(current)}
function peek(i){
 if(i===current){preview.hidden=true;return}
 const w=order[i];if(preview.hidden||preview.dataset.key!==w.id){
 preview.dataset.key=w.id;preview.hidden=false;
 preview.innerHTML=art(w)+'<div><small>'+pad(i)+'　/　'+w.group+'</small><strong>'+w.name+'</strong><p>'+clues[w.id]+'</p></div>';
 if(!quiet())preview.animate([{opacity:.35,translate:(i>current?16:-16)+'px 0'},{opacity:1,translate:'0 0'}],{duration:220});
 }
}
slider.onpointerdown=()=>{drag=true};
slider.oninput=()=>{let i=+slider.value;mark(i);peek(i)};
slider.onchange=()=>{let i=+slider.value;reset();api.open(api.works.findIndex(w=>w.id===order[i].id))};
slider.onpointercancel=reset;
slider.onpointermove=e=>{if(!drag&&e.pointerType==='mouse')peek(Math.min(11,Math.max(0,Math.floor(e.offsetX/slider.clientWidth*12))))};
slider.onpointerleave=()=>{if(!drag)reset()};
slider.onpointerup=()=>requestAnimationFrame(reset);
slider.onkeydown=e=>{if(e.key==='Escape')reset()};
strip.firstElementChild.onclick=()=>api.step(-1);strip.lastElementChild.onclick=()=>api.step(1);
function sync(){
 current=Math.max(0,order.findIndex(w=>w.id===reader.dataset.case39));reset();
 strip.lastElementChild.setAttribute('aria-label',current===11?'经历与联系':'下一件 · '+order[current+1].name);
 strip.firstElementChild.setAttribute('aria-label',current===0?'返回浏览':'上一件 · '+order[current-1].name);
 const active=rail.querySelector('.rail-cases53 [aria-current]');
 if(active)active.parentElement.scrollLeft=active.offsetLeft-active.parentElement.offsetLeft-12;
}
document.addEventListener('project-opened',()=>requestAnimationFrame(sync));sync();
reader.addEventListener('close',reset);
let sum=0,last=0,lock=false;
reader.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.shiftKey||e.target.closest('video,input,textarea,iframe,.rail37,.living-book19,.bili-view21,[role=slider]')||Math.abs(e.deltaX)<Math.abs(e.deltaY)*1.7||!e.deltaX)return;
 for(let t=e.target;t&&t!==reader;t=t.parentElement)if(t.scrollWidth>t.clientWidth+3&&/auto|scroll/.test(getComputedStyle(t).overflowX))return;
 e.preventDefault();let now=performance.now();if(now-last>300){sum=0;lock=false}last=now;
 if(!lock&&Math.abs(sum+=e.deltaX)>85){lock=true;api.step(Math.sign(sum))}
},{passive:false});
const list=document.querySelector('#selected-work52');
const desk=document.createElement('div');desk.className='desk56';
desk.innerHTML='<div class="proof56"></div><div class="sheets56"></div>';
list.replaceChildren(desk);list.setAttribute('aria-label','全部作品');list.removeAttribute('aria-labelledby');
const sheets=desk.lastChild,proof=desk.firstChild;
let shown='';
function show(w){
 if(shown===w.id)return;shown=w.id;
 proof.innerHTML='<a href="#project/'+w.id+'">'+art(w)+'<strong>'+w.name+'</strong><span>'+clues[w.id]+' ↗</span></a>';
 sheets.querySelectorAll('a').forEach(a=>a.classList.toggle('now56',a.hash==='#project/'+w.id));
 if(!quiet())proof.firstChild.animate([{clipPath:'inset(0 0 90% 0)',translate:'0 12px'},{clipPath:'inset(0)',translate:'0 0'}],{duration:390,easing:'cubic-bezier(.2,.7,.2,1)'});
}
api.groups.forEach(g=>{
 const row=document.createElement('section');
 row.innerHTML='<h3>'+g.title+'</h3>';
 for(const x of g.items){
 const a=document.createElement('a'),w=order.find(y=>y.id===x.id);
 a.href=x.href||'#project/'+x.id;a.textContent=x.label+(x.href?' ↗':'');
 if(w){a.onpointerenter=()=>show(w);a.onfocus=()=>show(w)}
 row.append(a)
 }
 sheets.append(row)
});
show(order[4]);
const browse=document.querySelector('.browse48'),old=browse.onclick;
browse.onclick=e=>{
 if(quiet()||!document.startViewTransition)return old(e);
 document.startViewTransition(()=>{old(e);window.scrollTo(0,0)});
};
})();
