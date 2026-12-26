/* The host uses the actual editor, annotations, author cards and share function. */
(()=>{
 const all=s=>Array.from(document.querySelectorAll(s));
 const small=()=>innerWidth<768;
 const text=e=>e?.textContent.trim()||'';
 const btn=t=>all('button').find(e=>e.offsetWidth&&text(e)===t);
 const shown=e=>e&&e.offsetWidth&&e.getBoundingClientRect().left<innerWidth&&e.getBoundingClientRect().right>0&&e.getBoundingClientRect().top<innerHeight&&e.getBoundingClientRect().bottom>0;
 const send=state=>{if(parent!==window)parent.postMessage({type:'portfolio-bidazi57',state},location.origin)};
 const author=()=>all('.glass-card').find(x=>x.offsetWidth&&x.getBoundingClientRect().right>0&&text(x).includes('朱自清')&&text(x).includes('老舍')&&text(x).includes('汪曾祺'));
 const notes=()=>all('div').find(e=>e.offsetWidth&&text(e).startsWith('原文批注')&&text(e).length<22);
 const scroll=e=>{while(e&&!/auto|scroll/.test(getComputedStyle(e).overflowY))e=e.parentElement;return e};
 const fixed=e=>{while(e&&getComputedStyle(e).position!=='fixed')e=e.parentElement;return e};
 const hand=(e,y=0)=>e?.scrollTo({top:y,behavior:document.documentElement.classList.contains('still')||matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
 const changed=()=>{
  try{const data=JSON.parse(localStorage.getItem('portfolio-original-bidazi-37')).state;
   return data.articles.find(a=>a.id===data.activeArticleId)?.content.trim()!==demoState.state.articles[0].content.trim()
  }catch{return false}
 };
 let ticket=0;
 const pause=n=>new Promise(r=>setTimeout(r,n));
 function adjust(){
  const card=author();if(!card)return;
  card.classList.add('page-authors');
  if(!small()&&card.parentElement.classList.contains('overflow-y-auto')){
    card.parentElement.classList.add('writers-column');fixed(card)?.classList.add('writers-drawer')
  }else if(small())fixed(card)?.classList.add('phone-panel')
 }
 async function perform(action){
  const k=++ticket,valid=()=>k===ticket;
  const close=btn('关闭');if(close){close.click();await pause(210)}
  if(!valid())return;
  document.body.classList.toggle('show-writers',action==='authors');
  if(action==='write'){
    if(small())all('span').find(s=>text(s)==='解读报告')?.parentElement.querySelector('button')?.click();
    else if(shown(btn('返回编辑')))btn('返回编辑').click();
    send('write');return
  }
  if(changed()){send('changed');return}
  if(!shown(notes())){
   (btn('展开点评')||btn('开始解读'))?.click();
   for(let i=0;i<24&&valid()&&!notes();i++)await pause(50);
   await pause(130)
  }
  if(!valid())return;
  const first=notes(),box=scroll(first);
  if(action==='share'){
   const hit=btn('分享解读');
   if(hit){hit.click();send('share')}else send('read');
   return
  }
  if(action==='authors'){
    if(!small()&&box&&!shown(author())){
      box.scrollTop=box.scrollHeight;
      box.dispatchEvent(new WheelEvent('wheel',{deltaY:180,bubbles:true}));
    }
    for(let i=0;i<20&&valid()&&!author();i++)await pause(40);
    if(!valid())return;adjust();
    if(small()){
     const a=author(),pane=scroll(a);
     if(pane)hand(pane,a.getBoundingClientRect().top-pane.getBoundingClientRect().top+pane.scrollTop-6);
    }else hand(box);
    send('authors')
  }else if(action==='read'){
    const pane=scroll(author());
    if(!small()&&pane){pane.scrollTop=0;pane.dispatchEvent(new WheelEvent('wheel',{deltaY:-220,bubbles:true}))}
    hand(box);hand(document.querySelector('.editor-scroll-area'));send('read')
  }
 }
 window.addEventListener('message',e=>{
   if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='portfolio-product41')return;
   if(e.data.action==='motion'){document.documentElement.classList.toggle('still',!!e.data.quiet);return}
   if(['write','authors','read','share'].includes(e.data.action))perform(e.data.action)
 });
 document.addEventListener('click',e=>{
  const hit=e.target.closest('button'),title=text(hit);if(!hit)return;
  if(['开始解读','展开点评'].includes(title)&&changed()){
   e.stopImmediatePropagation();e.preventDefault();send('changed');return
  }
  if(e.isTrusted){
   if(title==='返回编辑'||title==='退回'||text(hit.parentElement).includes('解读报告'))send('write');
   if(['开始解读','展开点评','关闭'].includes(title))send('read');
   if(title==='分享解读')send('share')
  }
 },true);
 new MutationObserver(adjust).observe(document.getElementById('root'),{childList:true,subtree:true});
 adjust();window.addEventListener('resize',adjust);
})();
document.addEventListener('click',e=>{if(e.target.matches('img[alt="点评分享"]'))e.target.classList.toggle('share-zoom')});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const img=document.querySelector('img[alt="点评分享"]');if(img)img.parentElement.querySelector('button')?.click()}});
