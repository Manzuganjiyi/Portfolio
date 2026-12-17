(()=>{'use strict';
const reader=document.querySelector('#project-reader'),source=document.querySelector('.source-game37');if(!source)return;
const tour=source.querySelector('.game-tour41'),nav=tour.querySelector('nav'),original=source.querySelector('iframe');
const frames=document.createElement('div');frames.className='game-frames43';original.before(frames);frames.append(original);original.dataset.mode43='index';
let current='index',card={id:'0000018',name:'逐利贾',night:0},visited=new Set(['逐利贾']);
const cache=new Map([['index',original]]),ready=new WeakSet(),pending=new Map();
const labels={index:'取信燃符',reader:'七夜来信',arg:'隐藏谜题',cards:'人物卡库'};
const notes={index:'从邮箱取信、拆信，再进入燃符。保留原作视觉与操作，离线展示不发送邮件。',reader:'逐夜阅读；你也可以选读下方人物，再到卡库查看同一个人的关系。',arg:'原作的独立隐藏玩法原型；可以随时回到来信和人物卡，已打开的页面会保留。',cards:'从一张人物卡沿因果环、镜像和传递物继续查看；打开卡片后只滚动当前卡片。'};
nav.querySelectorAll('button').forEach(b=>{b.textContent=labels[b.dataset.game41];b.onclick=()=>open(b.dataset.game41);});
const actions=document.createElement('div');actions.className='stage-actions43';actions.innerHTML='<button data-context43>制作思路 ↗</button><button data-reset43>重置当前页 ↻</button>';tour.querySelector('p').before(actions);
const toggle=document.createElement('button');toggle.className='game-toggle43';toggle.textContent='制作思路 ↗';toggle.hidden=true;reader.querySelector('.reader-bar nav').prepend(toggle);toggle.onclick=()=>reader.classList.contains('game-stage43')?context():open(current);
actions.querySelector('[data-context43]').hidden=true;
const trace=document.createElement('div');trace.className='game-trace43';trace.setAttribute('aria-label','当前人物与探索路径');source.append(trace);
function traceView(){trace.innerHTML=`<span>选读人物<strong></strong><i></i></span><button data-read43>读他的七夜 ↗</button><button data-relations43>查人物关系 ↗</button><span class="trace-visited43"></span>`;trace.querySelector('strong').textContent=card.name;trace.querySelector('i').textContent=card.night?'第 '+card.night+' / 7 夜':'';trace.querySelector('.trace-visited43').textContent=[...visited].slice(-3).join(' → ');trace.querySelector('[data-read43]').onclick=()=>open('reader',card.id);trace.querySelector('[data-relations43]').onclick=()=>open('cards',card.id);}
function reduce(){return matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('reduced-motion');}
function reveal(f){if(f.dataset.mode43!==current)return;delete frames.dataset.loading;if(!reduce()){f.getAnimations().forEach(a=>a.cancel());f.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:440,easing:'cubic-bezier(.16,1,.3,1)'});}}
function send(f){const id=pending.get(f);if(!id||!ready.has(f))return;f.contentWindow.postMessage({type:f.dataset.mode43==='cards'?'portfolio-card42':'portfolio-read43',id},location.origin);pending.delete(f);}
function bind(f){f.addEventListener('load',()=>{ready.add(f);send(f);reveal(f);});try{if(f.contentDocument?.readyState==='complete'&&f.contentDocument.body?.children.length)ready.add(f);}catch{}}
bind(original);
function inactive(on){document.querySelectorAll('[data-inert43]').forEach(el=>{el.inert=false;delete el.dataset.inert43;});if(!on)return;function walk(root){[...root.children].forEach(el=>{if(el===source)return;if(el.contains(source))walk(el);else{el.inert=true;el.dataset.inert43='';}});}walk(document.querySelector('#project-body'));}
function enter(){reader.classList.add('game-stage43');toggle.textContent='制作思路 ↗';inactive(true);reader.scrollTop=0;}
function open(mode,id){if(!Object.hasOwn(labels,mode))return;current=mode;enter();let f=cache.get(mode);if(!f){f=document.createElement('iframe');f.title='三符契 / '+labels[mode];f.dataset.mode43=mode;f.src='originals/sanfu/'+mode+'.html?v=43d';cache.set(mode,f);bind(f);frames.append(f);}for(const [key,child] of cache){child.hidden=key!==mode;child.setAttribute('aria-hidden',String(key!==mode));}nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.game41===mode)));tour.querySelector('p').textContent=notes[mode];if(id)pending.set(f,id);if(ready.has(f)){send(f);reveal(f);}else frames.dataset.loading='true';traceView();}
function context(){reader.classList.remove('game-stage43');toggle.textContent='继续试玩 ↗';inactive(false);requestAnimationFrame(()=>{document.querySelector('#process42')?.scrollIntoView({block:'start',behavior:reduce()?'instant':'smooth'});});}
actions.querySelector('[data-context43]').onclick=context;
actions.querySelector('[data-reset43]').onclick=()=>{const f=cache.get(current);ready.delete(f);frames.dataset.loading='true';f.src='originals/sanfu/'+current+'.html?v=43d'+(current==='arg'?'&fresh':'');};
function route(){toggle.hidden=reader.dataset.case39!=='game';if(reader.dataset.case39==='game'){enter();const p=document.querySelector('.case-prelude39');p.querySelector('.process-jump42').onclick=context;open(current);}else{reader.classList.remove('game-stage43');inactive(false);}}
document.addEventListener('project-opened',route);reader.addEventListener('close',()=>{reader.classList.remove('game-stage43');inactive(false);});
window.addEventListener('message',e=>{if(e.origin!==location.origin||![...cache.values()].some(f=>e.source===f.contentWindow))return;const d=e.data;
 if(d?.type==='sanfu-progress38'&&current==='index'){const steps=['点击邮箱，取出寄来的信。','点击信封封口，展开契约。','读完契约，选择继续仪式或退出。','选择点燃零至三张符，再完成仪式。已点燃 '+Number(d.count||0)+' / 3 张。','仪式结束。下方可以继续选读人物的七夜来信，或沿人物关系探索。'];tour.querySelector('p').textContent=steps[d.step]||notes.index;return;}
 if(!['portfolio-story43','portfolio-character43'].includes(d?.type)||!/^\d{7}$/.test(d.id))return;card={id:d.id,name:String(d.name).slice(0,20),night:d.type==='portfolio-story43'?d.night:card.id===d.id?card.night:0};visited.add(card.name);traceView();});
window.portfolioGame43={open};traceView();if(reader.open)route();
})();
