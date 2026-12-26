/* One reading order. Thumbnails, routes, menus, and the film/record controls share it. */
(() => {
'use strict';
const groups=[
 ['TTC 工作',[
  ['report','AI 人才市场图鉴','行业图鉴','ttc-cover.webp','求职数据、图鉴与九城 AI 产业地图'],
  ['editorial','从图鉴到公众号','公众号','articles38/image-00.jpg','白皮书发布、跳槽专题，另有技术选题与稿件'],
  ['posters','中秋与国庆','节日海报','atelier/moon.webp','TTC 节日海报的概念、文案与视觉设计'],
  ['culture','公开可接受','企业文化','atelier/voice-2.webp','把四个工作场景写成四张企业文化海报'],
  ['book','1 号位的 AI 转型','新书宣传','ttc-book-a4.png','从 A4 宣传页到易拉宝与演讲末页'],
  ['video','PICK ME 最终路演','路演视频','ttc-final-roadshow.jpg','从四支团队的现场发言剪出 52 秒成片']
 ]],
 ['独立影像',[
  ['bili','B 站视频创作','B 站投稿',window.publicBili21.find(v=>v.id==='BV1CK421h7iW').image,'六支投稿的创作过程与观众反馈'],
  ['mv','音乐影像','音乐影像','best-to-you.webp','Best to You 与 Self Control 两支独立 MV']
 ]],
 ['心理实践',[
  ['film','二十而已，我正要长大','心理科普','image17.webp','把成人初显期写成给同龄人的短片'],
  ['class','友谊动物农场','学校课程','image27.webp','两所学校的心理教学与团体辅导'],
  ['activities','校园活动与培训','活动组织','image34.webp','从校园策划到青少年成长中心'],
  ['emotion','情绪语料与模型评测','语料评测','','腾讯云雀 · 情绪文案、标注与人工评测']
 ]],
 ['产品与叙事',[
  ['product','笔搭子','笔搭子','folio/pen.jpg','写作陪伴、原句批注与相似作者匹配'],
  ['game','三符契','三符契','folio/wish.jpg','一次许愿，七夜来信，208 张人物卡']
 ]],
 ['AI 音乐',[
  ['music','止焰息流','AI 音乐','tide.webp','潮信、鱼泪、Be Mum 与诅咒 · 四首全曲']
 ]]
];
const items=groups.flatMap(([group,rows],gi)=>rows.map(([id,title,short,img,desc])=>({id,title,short,img:img&&(img.startsWith('folio/')||/https:/.test(img)?img:'assets/'+img),desc,group,gi})));
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const dom=(tag,cls='',html='')=>{const el=document.createElement(tag);el.className=cls;el.innerHTML=html;return el};
const pad=i=>String(i).padStart(2,'0');
const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>';
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const url=id=>['home','about','contact'].includes(id)?'#'+id:'#project/'+id;
const root=$('#project-reader'),stage=$('#stage');
const quiet=()=>document.documentElement.classList.contains('still')||matchMedia('(prefers-reduced-motion:reduce)').matches;
function animate(el,frames,opts={}){
 if(!el||quiet())return;
 const a=el.animate(frames,{duration:430,easing:'cubic-bezier(.22,.75,.18,1)',...opts});
 a.finished.catch(()=>{});return a
}
function section(id,html){
 const el=dom('section','scene scene-'+id,html);el.id=id;el.hidden=true;
 const h=$('h1',el);
 if(h){h.id='title-'+id;el.setAttribute('aria-labelledby',h.id)}
 stage.append(el);return el;
}
function head(id,explain='',actions=''){
 const w=items.find(i=>i.id===id);
 return '<div class="caption"><div class="title-set"><span class="label">'+w.group+' <i>/</i> '+pad(items.indexOf(w)+1)+'</span><h1>'+w.title+'</h1></div>'+
 (explain?'<p>'+explain+'</p>':'')+'<div class="case-actions">'+actions+'</div></div>'
}
function link(text,id){return '<a class="line-link" href="'+url(id)+'">'+text+icon('arrow')+'</a>'}
function note(text='我的工作'){return '<button class="line-link" data-notes>'+text+icon('more')+'</button>'}
function tabs(labels,attr,active=0,aria='切换内容'){
 return '<nav class="tabs" aria-label="'+aria+'">'+labels.map((x,i)=>'<button '+attr+'="'+i+'" aria-pressed="'+(i===active)+'">'+x+'</button>').join('')+'</nav>'
}
function mark(elements,i){
 elements.forEach((b,n)=>b.setAttribute('aria-pressed',i===n));
 const el=elements[i],box=el?.parentElement;
 if(!box||box.scrollWidth<=box.clientWidth+1)return;
 const delta=el.getBoundingClientRect().left-box.getBoundingClientRect().left-(box.clientWidth-el.offsetWidth)/2;
 box.scrollBy({left:delta,behavior:quiet()?'instant':'smooth'});
}
function email(){return '<div class="email"><a href="mailto:rhtpsy@163.com">rhtpsy@163.com '+icon('out')+'</a><button data-copy aria-label="复制邮箱" title="复制邮箱">'+icon('copy')+'</button></div>'}
// Buffer feedback is tied to the actual playhead. A short seek stays quiet.
function bufferState(player,control){
 let timer=0;
 function clear(){
  clearTimeout(timer);timer=0;control.removeAttribute('aria-busy')
 }
 function wait(){
  if(timer)return;
  timer=setTimeout(()=>{
   timer=0;
   if(!player.ended&&!player.error&&(player.seeking||(!player.paused&&player.readyState<3)))control.setAttribute('aria-busy','true')
  },420)
 }
 for(const evt of ['waiting','seeking','play'])player.addEventListener(evt,wait);
 for(const evt of ['playing','pause','error','canplay','ended','emptied'])player.addEventListener(evt,clear);
 player.addEventListener('seeked',()=>{if(player.paused||player.readyState>2)clear()});
 document.addEventListener('project-opened',clear)
}
function announce(text){
 const s=$('.status');s.textContent=text;s.classList.add('shown');clearTimeout(announce.timer);
 announce.timer=setTimeout(()=>s.classList.remove('shown'),2000)
}
// Previews and transitions use compact derivatives. Zoom and publication
// readers always point to the original, full-sized files.
const compact=new Set('ttc-cover ttc-contents ttc-data ttc-numbers ttc-book-a4 ttc-book-banner ttc-final-roadshow best-to-you image17 image25 image26 image27 image32 image33 image34 image-00 image-02 image-03 tide be-mum-cover fish-tears-cover comic voice-1 voice-2 voice-3 voice-4 draft-2 meet join moon axis way talk pen wish'.split(' '));
function leaf(src){
 if(!src||!src.startsWith('assets/')&&!src.startsWith('folio/'))return src;
 const key=src.slice(src.lastIndexOf('/')+1).split('.')[0];
 return compact.has(key)?'assets/leaf/'+key+'.webp':src
}
// Keep the cached sheet in place until the original is fully decoded.
// This matters on fast swipes, especially for tall non-progressive files.
function printImage(source,alt=''){
 const preview=leaf(source);
 return '<img draggable="false" decoding="async" src="'+esc(preview)+'" alt="'+esc(alt)+'"'+
   (preview===source?'':' data-original-print="'+esc(source)+'"')+'>'
}
function focusPrint(img,source){
 const preview=leaf(source);
 if(img.getAttribute('src')!==preview)img.src=preview;
 if(source===preview||navigator.connection?.saveData)return;
 const full=new Image();full.decoding='async';full.fetchPriority='low';full.src=source;
 const complete=()=>{
    // A caption, a record or the current proof might have changed in the meantime.
    if(full.naturalWidth&&img.getAttribute('src')===preview)img.src=source
 };
 if(full.decode)full.decode().then(complete,()=>{});
 else full.onload=complete
}
function focusPrints(parent){
 for(const img of $$('img[data-original-print]',parent)){
   focusPrint(img,img.dataset.originalPrint);delete img.dataset.originalPrint
 }
}
function art(w){
 if(w.id==='emotion')return '<em class="type-asset">600<sup>+</sup></em>';
 return '<img alt="" referrerpolicy="no-referrer" draggable="false" decoding="async" src="'+leaf(w.img)+'">'
}
window.Folio={$, $$, dom, pad, icon, esc, url, root, stage, items, groups, quiet, animate, section, head, link, note, tabs, mark, email, announce, bufferState, art, leaf, printImage, focusPrint, focusPrints, views:{}, notes:{}, enter:{}, leave:{}, actions:{}, routes:{}, id:'home', at:-1, params:new URLSearchParams()};
})();
