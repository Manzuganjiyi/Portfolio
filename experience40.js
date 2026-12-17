(()=>{'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const home=$('#home37'), reader=$('#project-reader');if(!home||!reader)return;
document.body.classList.add('experience40');
const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('reduced-motion');
const img=(src,alt='')=>`<img src="${src}" alt="${alt}" draggable="false">`;
const gallery=$('.atlas39'),canvas=$('.canvas39');
home.querySelector('.intro39').innerHTML='<div><h1>作品与实践</h1><p>应用心理硕士在读 · 内容制作、TTC 市场项目与个人产品</p></div><p class="intro-note39">2026<span>SELECTED WORK</span></p>';
// Coordinates describe an editorial spread, not equally sized cards. Every object
// still uses the existing single-click / drag and keyboard route controller.
const layout={bili:[0,170,560,315],report:[650,25,250,345],product:[1015,55,430,260],music:[1110,390,230,230],film:[1560,180,535,300],video:[2200,70,530,298],editorial:[2850,115,465,405],game:[3430,65,360,470],class:[3940,80,430,330],activities:[4480,215,380,285],emotion:[4990,100,430,340],book:[5520,10,290,460]};
const bili=window.publicBili21.find(x=>x.id==='BV1CK421h7iW');
function setArt(id,html){$(`.object-${id} .artifact37`).innerHTML=html;}
setArt('bili',`<div class="screen-object40">${img(bili.image,'《像我这样的人》投稿原封面')}<span class="screen-corner40">BILIBILI / 独立制作</span><span class="screen-play40" aria-hidden="true">↗</span><span class="screen-data40"><b>11.2<small>万</small></b>播放 · 《像我这样的人》</span></div>`);
setArt('report',`<div class="leaves40">${img('assets/ttc-data.webp','报告数据图表')}${img('assets/ttc-contents.webp','报告目录')}${img('assets/ttc-cover.webp','AI 人才市场图鉴封面')}</div>`);
setArt('product',`<div class="product-object40"><span>bidazi.cloud <i>↗</i></span>${img('assets/bidazi-original37.png','笔搭子原项目界面')}</div>`);
setArt('video',`<div class="preview-film40 portrait40"><video muted playsinline preload="metadata" poster="assets/ttc-final-roadshow.jpg" src="assets/ttc-final-roadshow.mp4"></video><span class="preview-time40">00:00 / 00:52</span><i></i></div>`);
setArt('film',`<div class="preview-film40"><video muted playsinline preload="metadata" poster="assets/film-160.webp" src="assets/twenty.mp4"></video><span class="preview-time40">02:40 / 05:22</span><i></i></div><span class="preview-instruction40">移动指针预览画面 · 点击看完整作品</span>`);
setArt('game',`<div class="ritual-object40">${img('assets/sanfu-envelope.svg','三符契原项目信封')}<div>${[0,1,2].map(n=>img('assets/sanfu-glyph-'+n+'.svg','原项目符纸')).join('')}</div></div>`);
setArt('editorial','<div class="editorial-object40"><span>TTC / 已发布专题</span><strong>AI 人才跳槽，<br>看重的<br><em>都是什么？</em></strong><p>报告里的一个章节，<br>成为一篇可以独立阅读的文章。</p><span>阅读专题 ↗</span></div>');
setArt('class',`<div class="course-object40">${img('assets/image26.webp','课程环节')}${img('assets/image27.webp','友谊动物农场课件')}</div>`);
setArt('emotion','<div class="corpus-object40"><span>腾讯云雀 / 情绪语料</span><strong>600<sup>余条</sup></strong><div>撰写<span>→</span>标注<span>→</span>评测</div><p>理解表达中的情绪与情境，<br>辨认回答中的偏差。</p></div>');
const titles={bili:'像我这样的人',report:'AI 人才市场图鉴',product:'笔搭子',music:'潮信 / Tidings',film:'二十而已，我正要长大',video:'PICK ME',editorial:'行业选题与稿件',game:'三符契',class:'心理课程与团体活动',activities:'活动与培训支持',emotion:'情绪语料与模型评测',book:'新书宣传与物料'};
$$('.atlas39 .object37').forEach(el=>{const id=[...el.classList].find(x=>x.startsWith('object-')).slice(7),[x,y,w,h]=layout[id];el.style.cssText=`--x40:${x};--y40:${y};--w40:${w};--h40:${h};--w:${w}px;--h:${h}px`;el.querySelector('.object-label39 strong').textContent=titles[id];el.dataset.material40=id;});
function size(){const scale=Math.max(.6,Math.min(1.42,(gallery.clientHeight-25)/650));canvas.style.setProperty('--unit40',scale);canvas.style.width=(5990*scale)+'px';}
new ResizeObserver(size).observe(gallery);size();
// Pointer movement seeks actual local footage. Nothing autoplays or imitates an
// unavailable soundtrack. The same material opens the full player on click.
$$('.preview-film40').forEach(surface=>{const v=surface.querySelector('video'),out=surface.querySelector('span');let requested=null,pending=false;
 const stamp=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(Math.floor(n%60)).padStart(2,'0');
 const seek=()=>{if(requested===null||!Number.isFinite(v.duration)||!v.readyState||v.seeking)return;v.currentTime=requested*v.duration;requested=null;};
 v.addEventListener('seeked',()=>{pending=false;seek();});
 surface.addEventListener('pointermove',e=>{if(e.buttons||reduced()||e.pointerType==='touch')return;const r=surface.getBoundingClientRect(),p=Math.max(0,Math.min(.98,(e.clientX-r.left)/r.width));requested=p;surface.style.setProperty('--preview40',p*100+'%');if(Number.isFinite(v.duration))out.textContent=stamp(p*v.duration)+' / '+stamp(v.duration);if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;seek();});}});
});
// A screening room: the real player and selected-work metrics form one object,
// with a programme beside it. Existing selection listeners remain authoritative.
const studio=$('.work-studio24'), selector=$('.case-selector22');
if(studio&&selector){const screening=document.createElement('div');screening.className='screening40';studio.before(screening);const media=studio.querySelector('.studio-media24');screening.append(media);const programme=document.createElement('aside');programme.className='programme40';programme.innerHTML='<p>拟态型满足感极意 / B 站</p><h2>精选投稿</h2>';const labels=['像我这样的人','嘉宾','AR AR','fy / TI8 评论'];selector.querySelectorAll('button').forEach((b,i)=>{b.firstChild.textContent=labels[i];});programme.append(selector);screening.append(programme);const reading=$('.case-reading22');if(reading){programme.append(reading);const context=$('.case-content22');if(context)reading.querySelector('div').append(context);}const details=$('.process-details30');if(details)details.open=false;selector.addEventListener('keydown',e=>{if(!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();e.stopPropagation();const buttons=[...selector.querySelectorAll('button')],i=buttons.indexOf(e.target),next=buttons[(i+(e.key==='ArrowDown'?1:3))%4];next.focus({preventScroll:true});next.click();});}
// Report pages remain the actual full-resolution source leaves. Reading distance
// controls leaf progress; the page buttons can also jump directly to a spread.
const book=$('.living-book19');let reportTrack=null,reportSticky=null,guidePage=-1,manualUntil=0;
if(book){reportTrack=document.createElement('section');reportTrack.className='report-track40';reportSticky=document.createElement('div');reportSticky.className='report-sticky40';reportTrack.append(reportSticky);reportSticky.innerHTML='<div class="report-margin40"><p>翻阅报告</p><div class="report-ticks40">'+['封面','目录','数据','章节'].map((x,i)=>`<button data-report40="${i}" aria-label="阅读报告${x}"><i></i>${x}</button>`).join('')+'</div></div>';reportSticky.append(book);
 reportSticky.querySelectorAll('[data-report40]').forEach(b=>b.onclick=()=>{const n=+b.dataset.report40;if(innerWidth<=700||reduced()){document.dispatchEvent(new CustomEvent('report-turn40',{detail:{page:n,animate:true}}));return;}reader.scrollTo({top:reader.scrollTop+reportTrack.getBoundingClientRect().top-reader.getBoundingClientRect().top-72+n*(reportTrack.offsetHeight-reportSticky.offsetHeight)/3,behavior:'smooth'});});
 book.addEventListener('pointerdown',()=>manualUntil=performance.now()+900,{passive:true});
}
function reportScroll(){if(reader.dataset.case39!=='report'||!reportTrack?.isConnected)return;const span=reportTrack.offsetHeight-reportSticky.offsetHeight,offset=72-(reportTrack.getBoundingClientRect().top-reader.getBoundingClientRect().top),p=Math.max(0,Math.min(3,offset/Math.max(1,span)*3));reportTrack.style.setProperty('--progress40',p/3);if(innerWidth<=700||reduced())return;const n=Math.min(3,Math.floor(p+.18));if(n!==guidePage&&performance.now()>manualUntil){guidePage=n;document.dispatchEvent(new CustomEvent('report-turn40',{detail:{page:n,animate:true}}));}reportSticky.querySelectorAll('[data-report40]').forEach((b,i)=>b.setAttribute('aria-current',i===guidePage?'step':'false'));}
reader.addEventListener('scroll',reportScroll,{passive:true});
document.addEventListener('report-painted40',e=>{reportSticky?.querySelectorAll('[data-report40]').forEach((b,i)=>b.setAttribute('aria-current',i===e.detail?'step':'false'));if(reportTrack?.isConnected&&reader.dataset.case39==='report'&&innerWidth>700&&!reduced()&&performance.now()<manualUntil){guidePage=e.detail;reader.scrollTop=reader.scrollTop+reportTrack.getBoundingClientRect().top-reader.getBoundingClientRect().top-72+e.detail*(reportTrack.offsetHeight-reportSticky.offsetHeight)/3;}});
// Give published articles their own actual material, retaining the original
// in-site reader listeners rather than opening a second navigation system.
const editorial=$('.editorial36');if(editorial){const images=['assets/ttc-cover.webp','assets/ttc-data.webp'];editorial.querySelector('.editorial-route36')?.insertAdjacentHTML('afterbegin','<div class="article-source40">'+images.map(s=>img(s,'报告选页')).join('')+'</div>');const a=window.portfolioArticles38?.find(x=>x.id==='astra'),src=a?'assets/articles38/image-16.jpg':null;if(src)editorial.querySelector('.editorial-feature36')?.insertAdjacentHTML('afterbegin',img(src,'文章原图'));}
// A continuous film strip for the psychology film uses its real playback time.
const film=$('#essay-video');if(film){const track=document.createElement('label');track.className='film-seek40';track.innerHTML='<span>拖动定位作品 <output>00:00 / 05:22</output></span><div>'+[110,160,270].map(n=>img('assets/film-'+n+'.webp')).join('')+'<input type="range" min="0" max="322" step=".1" value="0" aria-label="定位心理科普视频"><i></i></div>';film.after(track);const range=track.querySelector('input');range.oninput=()=>{film.currentTime=+range.value;};film.addEventListener('timeupdate',()=>{range.value=film.currentTime;track.style.setProperty('--played40',film.currentTime/322*100+'%');track.querySelector('output').textContent=String(Math.floor(film.currentTime/60)).padStart(2,'0')+':'+String(Math.floor(film.currentTime%60)).padStart(2,'0')+' / 05:22';});}
function caseReady(){if(reader.dataset.case39==='report'&&reportTrack){const parent=$('#ttc-report .report-view');parent.prepend(reportTrack);reportSticky.append(book);guidePage=-1;requestAnimationFrame(reportScroll);}$$('.preview-film40 video').forEach(v=>v.pause());}
document.addEventListener('project-opened',caseReady);if(reader.open)caseReady();
})();
