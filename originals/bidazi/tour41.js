// The host can reveal existing UI states. All actions stay inside the original
// local interface; no model request or external sharing is started by this bridge.
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='portfolio-product41')return;
 const visible=()=>[...document.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().width&&getComputedStyle(b).visibility!=='hidden');
 const find=text=>visible().find(b=>b.textContent.trim()===text);
 const action=e.data.action;
 if(action==='write')find('返回编辑')?.click();
 if(action==='read'||action==='authors'){
  const reopen=find('展开点评');if(reopen)reopen.click();
  else {const start=find('开始解读');if(start)start.click();}
 }
 if(action==='authors'){
  requestAnimationFrame(()=>{const label=[...document.querySelectorAll('div')].find(x=>x.textContent.startsWith('原文批注')&&x.textContent.length<30);let scroll=label;while(scroll&&scroll!==document.body&&!['auto','scroll'].includes(getComputedStyle(scroll).overflowY))scroll=scroll.parentElement;if(scroll){scroll.scrollTop=scroll.scrollHeight;scroll.dispatchEvent(new WheelEvent('wheel',{deltaY:180,bubbles:true}));}});
 }
 if(action==='share'){
  const share=find('分享解读');if(share){share.click();return;}
  (find('展开点评')||find('开始解读'))?.click();
  const root=document.getElementById('root');if(!root)return;
  const watcher=new MutationObserver(()=>{const b=find('分享解读');if(b){watcher.disconnect();b.click();}});
  watcher.observe(root,{childList:true,subtree:true});setTimeout(()=>watcher.disconnect(),4000);
 }

});
