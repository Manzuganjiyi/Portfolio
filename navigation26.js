(()=>{'use strict';const $=s=>document.querySelector(s);const reader=$('#project-reader'),home=$('#portfolio-start25'),opening=$('.opening25');if(!reader||!home)return;document.body.classList.add('unified26');const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('reduced-motion');let current=Number($('.work-rail19 [aria-pressed=true]')?.dataset.work19||2),busy=false,queued=null,lastWheel=0,wheelSum=0,lockedUntil=0,wheelLatched=false;
let welcome=!!opening&&!opening.hidden&&!location.hash.startsWith('#project/');document.body.classList.toggle('welcome26',welcome);document.body.classList.toggle('browsing26',!welcome);home.inert=welcome;
const hint=document.createElement('div');hint.className='wheel-hint26';hint.innerHTML='<span>滚轮拨动作品</span><span class="wheel-position26"></span>';home.append(hint);const live=document.createElement('span');live.className='sr-only';live.setAttribute('aria-live','polite');home.append(live);
function state(){if(hint.querySelector('.wheel-position26'))hint.querySelector('.wheel-position26').textContent=String(current+1).padStart(2,'0')+' / 11';live.textContent=$('#context-title').textContent;}
let activeAnimation=null,ghost=null;
function motion(fn,dir=1){
 activeAnimation?.cancel();ghost?.remove();ghost=null;
 const previous=reader.open?$('#project-body'):welcome?opening:$('#workspace11');
 let old;
 if(!reduce()&&previous){
  const rect=previous.getBoundingClientRect();old=previous.cloneNode(true);
  // Short-lived, inert visual copy retains selector styling; removed before every new action.
  old.dataset.transitionCopy='true';
  old.setAttribute('aria-hidden','true');old.inert=true;
  Object.assign(old.style,{position:'fixed',left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',margin:'0',pointerEvents:'none',zIndex:'40'});
 }
 fn();state();if(reduce())return;
 const incoming=reader.open?$('#project-body'):welcome?opening:$('#workspace11');
 if(old){(reader.open?reader:document.body).append(old);ghost=old;old.animate([{opacity:1,transform:'translateX(0)'},{opacity:0,transform:'translateX('+(-dir*60)+'px)'}],{duration:360,easing:'cubic-bezier(.22,.61,.36,1)'}).finished.then(()=>old.remove()).catch(()=>old.remove());}
 activeAnimation=incoming.animate([{opacity:0,transform:'translateX('+(dir*110)+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:620,easing:'cubic-bezier(.22,.61,.36,1)'});
}
const originalSelect=window.selectPortfolioWork;window.selectPortfolioWork=i=>motion(()=>originalSelect(i),i<current?-1:1);
function begin(i=current){motion(()=>{welcome=false;opening.hidden=true;home.inert=false;document.body.classList.remove('welcome26');document.body.classList.add('browsing26');originalSelect(i);window.scrollTo(0,0)},1)}
if(opening){opening.querySelector('.opening-go25').onclick=e=>{e.preventDefault();begin()};}
document.addEventListener('material-rendered',e=>{current=e.detail;if(!reader.open)window.scrollTo(0,0);state()});
document.addEventListener('open-project',e=>{if(e.__unified26)return;e.stopImmediatePropagation();const i=e.detail;motion(()=>{const ev=new CustomEvent('open-project',{detail:i});ev.__unified26=true;document.dispatchEvent(ev)},i<current?-1:1)},true);
const back=$('#reader-back');back.onclick=()=>motion(()=>{reader.close();document.body.style.overflow='';history.replaceState(null,'',location.pathname+location.search);welcome=false;if(opening)opening.hidden=true;home.inert=false;document.body.classList.remove('welcome26');document.body.classList.add('browsing26');window.scrollTo(0,0);$('#work-current').focus({preventScroll:true})},-1);
function nestedCanScroll(target,delta){for(let el=target;el&&el!==home&&el!==reader;el=el.parentElement){const css=getComputedStyle(el);if(/auto|scroll/.test(css.overflowY)&&el.scrollHeight>el.clientHeight+4){if(delta>0&&el.scrollTop+el.clientHeight<el.scrollHeight-3)return true;if(delta<0&&el.scrollTop>3)return true}}return false}
function step(dir){const next=Math.max(0,Math.min(10,current+dir));if(next===current)return;window.selectPortfolioWork(next)}
// Keyboard uses the same project transition and remains inactive inside controls.
document.addEventListener('keydown',e=>{if(reader.open||e.target.closest('button,a,input,textarea,select,summary,video'))return;if(welcome&&(e.key==='ArrowDown'||e.key==='PageDown')){e.preventDefault();begin()}else if(!welcome&&['PageDown','PageUp'].includes(e.key)){e.preventDefault();step(e.key==='PageDown'?1:-1)}});
state();})();
