/* One playhead drives the current cut, margin note and preview frame. */
(() => {
'use strict';
const F=window.Folio,{$,$$,esc,section,pad,icon,head,note,link,mark,tabs,animate}=F;
const films={
 video:{
  file:'ttc-final-roadshow',image:'ttc-final-roadshow.jpg',title:'PICK ME 最终路演',length:51.641,gap:1,
  intro:'四支团队，52 秒。我参与现场视频的剪辑、字幕包装和版本修改。',
  cuts:[
   [0,'片头','四个名字先在片头同框，后面用四种颜色标示发言团队。'],
   [1.14,'BillionX','先给出团队名和发言人，再把字幕里提到的生产力、招聘平台挑出来强调。'],
   [12.07,'破亿事务所','换到第二位发言人，姓名条变色，字幕位置保持不变。'],
   [20.34,'MOS TEAM','镜头里同时有人和投屏。我把关键词放进原字幕，给演示画面留出位置。'],
   [31,'比奇堡财团','镜头转到另一侧，发言人换了位置。活动标识仍在右上角，团队名留在左下角。'],
   [40.6,'收尾','回到第一支团队。最后几个短镜头接在一起，把不同团队的现场反应留到片尾。']
  ]
 },
 mv:{
  file:'best-to-you',image:'best-to-you.webp',title:'Best to You · 粉笔城市',length:225.75,gap:4,
  intro:'我给 Blood Orange 的《Best to You》做了一支非官方 MV。两位女生各自记住的世界，在同一块地面上交叠。',
  cuts:[
   [0,'粉笔盒','盒子里的粉笔先入画。两个人分别拿起一种颜色，地面渐渐有了城市的轮廓。'],
   [32,'双人舞','舞步在真实操场和画出来的街道之间接上。手写字跟着画面留白换位置。'],
   [88,'下雨','雨水冲散粉笔线。舞步停下来，两个人第一次在画面里拉开距离。'],
   [116,'镜头里','同一场雨从手机屏幕里重新出现，这一次只看见其中一个人。'],
   [178,'重画','画面回到一块空地。握着粉笔的手把两个人画回去，结尾也回到她们的舞步。']
  ]
 },
 film:{
  file:'twenty',image:'image17.webp',title:'二十而已，我正要长大',length:322,gap:5,
  intro:'给同龄人的心理科普短片。我负责脚本、内容设计与剪辑，把“成人初显期”放进二十岁时常见的生活选择里。',
  cuts:[
   [0,'二十岁的困惑','明明已经成年，遇到决定却还在等人帮忙。我用一个站在空白处的小人引出这个矛盾。'],
   [110,'成人初显期','把青春期和成年期放到同一条线上，留出中间那一段，解释这个概念。'],
   [160,'不确定感','人物头顶出现不同的想法，画面从解释概念转到个人感受。'],
   [270,'如何适应','结尾用几个生活场景呈现能尝试的做法，给观众留一段可以回想自己的时间。']
  ]
 }
};
F.filmFiles=films;
F.cueAt=route=>{
 const [id,query]=route.split('?');
 const t=Number(new URLSearchParams(query).get('t'));
 return films[id]?.cuts.filter(c=>c[0]<=t).at(-1)
};
F.notes.video=['现场发言怎么剪成短片',
 '<section><h3>挑出一句完整的话</h3><p>四支团队的现场素材里有大量演示和解释。我用 ChatCut 辅助粗剪，在带时间码的转写稿里找句子，再回原片听上下文，检查剪掉停顿以后有没有改变原意。</p></section>'+
 '<section><h3>谁在说，重点在哪</h3><p>进剪映后，团队名、发言人和活动标识各有固定的位置。只有需要观众特别注意的词才用黄色，其他字幕统一用白色，尽量避开人物和演示画面。</p></section>'+
 '<section><h3>交付给下一位接手的人</h3><p>我在剪映共享工程里根据反馈改字幕、调镜头。交付前回看声音和字幕，另备视频标题、发布文案和转发语。</p></section>'+
 '<section><h3>访谈与课程视频</h3><p>我还参与《Max AI 故事计划》第二期和谭教授分享视频的剪辑与包装修改，并把课程长视频转竖屏的步骤整理下来，从核对时间码、挑选完整语句，到调整画幅、校对字幕。</p></section>',
 'TTC　/　PICK ME'];
F.notes.film=['写给和我同龄的人',
 '<section><h3>先说自己的困惑</h3><p>已经能自己做决定了，为什么还会觉得自己没长大？脚本从这个疑问写起，用照镜子、比较自己和别人的小场景，把观众带到“成人初显期”。</p></section>'+
 '<section><h3>抽象概念怎样入画</h3><p>讲年龄阶段时，我用一条线把不同阶段排在一起。讲不确定感时，画面又回到小人和头顶的想法。到了结尾，把“可以怎么做”分成几个能看懂的生活情景。</p>'+link('看我设计的心理课','class')+'</section>',
 '心理科普　/　脚本、内容设计与剪辑'];
F.notes.mv=['Self Control',
 '<section><h3>两个没对上时间的人</h3><p>为 Frank Ocean 的《Self Control》构思非官方 MV 时，我从歌里的 UFO 意象起笔。两个人都会等，醒着的时间却总错开。</p></section>'+
 '<section class="windows-shot" aria-label="分镜构图示意"><div class="night-windows" aria-hidden="true">'+[0,1,2].map(i=>'<span><i></i><i></i><i></i><i></i></span>').join('')+'</div><h3>一扇暗窗，一间空房</h3><p>最后不再切回人物。镜头留在窗外，又停在空房间里，让音乐自己结束。</p></section>'+
 '<section><h3>另一支片子用了相反的处理</h3><p>《Best to You》让两个人一再回到同一个画面。她们在操场、粉笔画和记忆里，反复跳同一支舞。</p><a class="line-link" href="#project/mv?film=best">回看《Best to You》'+icon('arrow')+'</a></section>',
 'Frank Ocean　/　非官方 MV 分镜构思'];
F.notes.self=F.notes.mv;
F.notes.best=['粉笔画里的两个人',
 '<section><h3>用两种颜色分清两个人</h3><p>我给她们各选了一种颜色。镜头从一盒粉笔开始，人物走到哪里，那里就多一段路、一扇窗。拍到双人舞时，操场和画里的城市已经连在一起了。</p></section>'+
 '<section><h3>把同一场雨放两遍</h3><p>第一次，雨水冲淡了她们一起画的城市。第二次，雨出现在手机屏幕里。画面被裁成竖幅，只容得下其中一个人。</p></section>'+
 '<section><h3>结尾再画一次</h3><p>地面干了，手里的粉笔重新落下来。这次她画的是两个人跳舞的样子。</p><a class="line-link" href="#project/mv?film=self">看另一支 MV · Self Control'+icon('arrow')+'</a></section>',
 'Blood Orange　/　非官方 MV'];
const glyph={
 sound:'<path d="M3 8h4l5-5v18l-5-5H3zM16 8q3 4 0 8M19 5q5 7 0 14"/>',
 mute:'<path d="M3 8h4l5-5v18l-5-5H3zM16 9l6 6M16 15l6-6"/>',
 full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 exit:'<path d="M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3"/>'
};
const markSVG=k=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+glyph[k]+'</svg>';
const time=n=>pad(Math.floor(n/60))+':'+pad(Math.floor(n%60));
const sound=(v,mute)=>{v.muted=mute};
function make(id){
 const f=films[id],cuts=f.cuts;
 const frameIndices={video:[0,5,15,26,34,49],mv:[2,14,25,37,46],film:[4,22,32,55]}[id];
 const tiles='url("folio/'+f.file+'-timeline.jpg"),url("'+F.quickSheet(id)+'")';
 const sprite=(index)=>'background-image:'+tiles+';background-position:'+((index%8)*100/7)+'% '+(Math.floor(index/8)*100/8)+'%';
 const el=section(id,head(id,f.intro,note(id==='mv'?'Self Control 分镜':id==='film'?'脚本设计':'剪辑手记'))+
 '<div class="cinema" data-interactive><div class="reel-title"><span class="eyebrow">'+(id==='mv'?'粉笔城市　/　Best to You':id==='film'?'心理科普　/　05:22':'现场剪辑　/　00:52')+'</span><nav class="chapters horizontal" aria-label="片段定位">'+cuts.map(([n,k],i)=>'<button data-cut="'+i+'" aria-pressed="false"><time>'+time(n)+'</time><span>'+k+'</span></button>').join('')+'</nav></div>'+
 '<div class="screen-box"><div class="moving-picture">'+
 '<video playsinline preload="metadata" aria-label="'+esc(f.title)+'" poster="assets/'+f.image+'" src="assets/'+f.file+'.mp4" controls></video>'+
 '<button class="screen-hit" aria-label="播放影片"><span>'+icon('play')+'</span></button></div>'+
 '<div class="transport"><button class="switch-play" aria-label="播放">'+icon('play')+'</button><output>00:00</output>'+
 '<div class="jog"><div class="jog-line"><b></b>'+cuts.slice(1).map(([s])=>'<i style="left:'+(s/f.length*100)+'%"></i>').join('')+'</div>'+
 '<input type="range" min="0" max="'+f.length+'" step="0.01" value="0" aria-label="拖动或按左右键定位画面">'+
 '<div class="cue-preview" aria-hidden="true" hidden><span></span><time></time></div></div><span class="duration">'+time(Math.round(f.length))+'</span>'+
 '<button class="sound-switch" aria-label="静音">'+markSVG('sound')+'</button><button class="full-screen" aria-label="全屏观看">'+markSVG('full')+'</button></div>'+
 '</div><aside class="editor-note"><span class="label"></span><h2></h2><p></p></aside></div>');
 const $m=s=>$(s,el),v=$m('video'),range=$m('input'),preview=$m('.cue-preview'),box=$m('.screen-box'),movie=$m('.moving-picture'),aside=$m('.editor-note'),buttons=$$('[data-cut]',el),soundBtn=$m('.sound-switch'),expand=$m('.full-screen');
 const hero=$m('.screen-hit'),toggle=$m('.switch-play');
 el.classList.add('projection');
 if(id==='video'){
   $m('h1').innerHTML='<em>PICK ME</em> 最终路演';
   $m('.title-set .label').textContent='TTC　/　现场剪辑　　00:52';
 }else if(id==='film'){
   $m('h1').innerHTML='二十而已，<wbr><span>我正要长大</span>';
   $m('.title-set .label').textContent='心理科普　/　05:22';
 }
 const loupe=F.dom('div','cut-preview');loupe.hidden=true;loupe.setAttribute('aria-hidden','true');movie.insertBefore(loupe,hero);
 let previousShot=-1,peek=-1,flexCard=false;
 const chapters=$m('.chapters');
 function previewShot(i,t){
   if(!v.paused||F.id!==id||F.quiet()||innerWidth<840||el.scrollHeight>el.clientHeight+15)return;
   const index=t===undefined?frameIndices[i]:Math.min(Math.floor(t/f.gap),Math.floor((f.length-.3)/f.gap));
   if(peek===i&&index===previousShot)return;
   const changed=peek!==i;
   previousShot=index;peek=i;
   loupe.hidden=false;loupe.style.cssText=sprite(index);
   loupe.innerHTML='<span>'+time(t===undefined?cuts[i][0]:t)+'　'+cuts[i][1]+'</span>';
   if(changed)animate(loupe,[{opacity:0,scale:1.03},{opacity:1,scale:1}],{duration:230});
   movie.classList.add('looking')
 }
 function dismiss(){
  if(peek<0)return;
  peek=previousShot=-1;loupe.hidden=true;movie.classList.remove('looking')
 }
 for(const [i,b] of buttons.entries()){
  const thumb=F.dom('i','spool');thumb.setAttribute('aria-hidden','true');
  thumb.style.cssText=sprite(frameIndices[i]);b.prepend(thumb);
  b.dataset.cue=pad(i+1);
  b.setAttribute('aria-label',time(cuts[i][0])+' '+cuts[i][1]);
  b.onpointerenter=e=>{if(e.pointerType==='mouse')previewShot(i)};
  b.onpointerleave=b.onblur=dismiss;b.onfocus=()=>{if(b.matches(':focus-visible'))previewShot(i)};
  b.addEventListener('pointerdown',dismiss);
 }
 if(id==='mv'){
  const trace=F.dom('div','cut-cells');
  const wrap=F.dom('div','scrub-frames');
  const film=F.dom('input','frame-cursor');
  film.type='range';film.min=0;film.max=f.length;film.value=0;film.step='.1';film.setAttribute('aria-label','在分镜上拖动定位');
  let cols=26;
  for(let j=0;j<cols;j++){
     const part=F.dom('i','spool');part.style.cssText=sprite(Math.floor(j*(f.length/f.gap)/cols));trace.append(part)
  }
  wrap.append(trace,film);box.after(wrap);
  film.addEventListener('input',()=>{dismiss();jump(+film.value)});
  film.addEventListener('change',()=>F.query({t:+film.value,film:'best'}));
  film.onpointermove=e=>{
   if(e.buttons||e.pointerType!=='mouse')return;
   const rect=film.getBoundingClientRect(),t=Math.max(0,Math.min((e.clientX-rect.left)/rect.width,1))*f.length;
   let idx=0;cuts.forEach(([start],j)=>{if(t>=start)idx=j});previewShot(idx,t)
  };
  film.onpointerleave=film.onpointerdown=dismiss;
  flexCard=film
 }
 v.addEventListener('play',dismiss);
 el.pose=(d,depth)=>{
    if(depth>.05)dismiss();
    const bend=Math.min(1,Math.abs(d)*4.5);
    el.style.setProperty('--bend',bend.toFixed(3))
 };

 v.controls=false;
 let last=-1,hover=-1,askedToPlay=false,stalled=0;
 F.bufferState(v,movie);
 const primary=v.src;
 const backup=id==='video'?({
  'ren-haotian-portfolio.vercel.app':'https://manzuganjiyi.github.io/Portfolio/',
  'manzuganjiyi.github.io':'https://ren-haotian-portfolio.vercel.app/'
 })[location.hostname]:null;
 const mirror=backup?new URL('assets/'+f.file+'.mp4',backup).href:'';
 function stopTimer(){clearTimeout(stalled);stalled=0}
 function changeSource(url,at,resume){
  stopTimer();$('.movie-problem',box)?.remove();
  v.src=url;v.load();
  if(at>0){v.currentTime=at;present(at)}
  if(resume)watch()
 }
 function recover(){
  stopTimer();if(F.id!==id)return;
  if(mirror&&v.src===primary){
   changeSource(mirror,v.currentTime,askedToPlay&&!v.ended)
  }else issue()
 }
 function waitForVideo(){
  if(!mirror||stalled||(navigator.connection?.saveData&&v.paused))return;
  stalled=setTimeout(()=>{
   stopTimer();
   if(F.id===id&&!document.hidden&&(!v.readyState||v.seeking||(!v.paused&&v.readyState<3)))recover()
  },8500)
 }
 function present(t){
   $m('output').textContent=time(t);
   range.value=t;range.setAttribute('aria-valuetext',time(t)+' / '+time(Math.round(f.length)));
   box.style.setProperty('--p',(t/(v.duration||f.length))*100+'%');
   let c=0;cuts.forEach(([at],i)=>{if(at<=t+.01)c=i});
   if(flexCard){
    flexCard.value=t;flexCard.setAttribute('aria-valuetext',time(t));
    flexCard.parentElement.style.setProperty('--read',100*t/f.length+'%')
   }
   el.onPlayHead?.(t,c);
   if(c===last)return;
   last=c;mark(buttons,c);
   const [s,k,desc]=cuts[c];
   $('span',aside).textContent=time(s)+'　/　'+time(cuts[c+1]?.[0]??Math.round(f.length));
   $('h2',aside).textContent=k;$('p',aside).textContent=desc;
   animate(aside,[{opacity:0,translate:'0 9px'},{opacity:1,translate:'0 0'}],{duration:300});
 }
 function state(){
  const paused=v.paused||v.ended,word=paused?'播放':'暂停';
  hero.setAttribute('aria-label',word+'影片');toggle.setAttribute('aria-label',word);
  box.classList.toggle('playing',!paused);toggle.innerHTML=icon(paused?'play':'pause');
  if(!paused)hero.tabIndex=-1;else hero.tabIndex=0;
 }
 let frozen=null;
 function clearStill(){
   frozen?.remove();frozen=null
 }
 function revealFrame(){
   const image=frozen;
   if(!image||v.readyState<2||v.seeking||Math.abs(v.currentTime-Number(image.dataset.time))>.32)return;
   requestAnimationFrame(()=>requestAnimationFrame(()=>{if(image===frozen&&!v.seeking)clearStill()}))
 }
 for(const event of ['loadeddata','seeked','canplay'])v.addEventListener(event,revealFrame);
 v.addEventListener('playing',clearStill);v.addEventListener('error',clearStill);
 function jump(s){
  const n=Math.min(Math.max(0,s),v.duration||f.length);
  clearStill();
  if(F.drawStill&&v.paused&&(v.readyState<2||v.seeking||Math.abs(v.currentTime-n)>.12)){
    frozen=F.dom('span','frame-rest');frozen.setAttribute('aria-hidden','true');frozen.dataset.time=n;
    frozen.style.cssText='position:absolute;inset:0;pointer-events:none';
    F.drawStill(frozen,id,n);
    v.after(frozen)
  }
  v.currentTime=n;present(n);box.classList.add('has-position');revealFrame()
 }
 function watch(){
  if(!v.paused){askedToPlay=false;v.pause();return}
  if(v.error){changeSource(primary,v.currentTime,true);return}
  askedToPlay=true;
  const url=v.src;
  v.play()?.catch(err=>{
    if(url!==v.src||F.id!==id||err.name==='AbortError'||v.error)return;
    askedToPlay=false;
    if(err.name==='NotAllowedError'){box.classList.remove('has-position');state();return}
    issue()
  })
 }
 function issue(){
  if($('.movie-problem',box))return;
  movie.insertAdjacentHTML('beforeend','<div class="movie-problem"><button type="button">重新加载</button><a target="_blank" rel="noopener" href="assets/'+f.file+'.mp4">打开视频文件 '+icon('out')+'</a></div>');
  $('.movie-problem button',box).onclick=()=>changeSource(primary,v.currentTime,true)
 }
 buttons.forEach((b,i)=>b.onclick=()=>{
   dismiss();jump(cuts[i][0]);F.query({t:cuts[i][0]});
   if(v.paused)animate(v,[{opacity:.56,scale:1.034},{opacity:1,scale:1}],{duration:350})
 });
 v.addEventListener('error',recover);
 for(const name of ['loadstart','seeking','waiting'])v.addEventListener(name,waitForVideo);
 for(const name of ['seeked','canplay','playing','ended'])v.addEventListener(name,()=>{
  stopTimer();$('.movie-problem',box)?.remove()
 });
 v.addEventListener('ended',()=>{askedToPlay=false});
 v.addEventListener('loadedmetadata',()=>{range.max=v.duration;present(v.currentTime)});
 v.addEventListener('timeupdate',()=>present(v.currentTime));
 for(const event of ['pause','playing','ended','play'])v.addEventListener(event,state);
 v.addEventListener('play',()=>{box.classList.add('has-position');if(F.id!==id)v.pause()});
 v.addEventListener('volumechange',()=>{soundBtn.innerHTML=markSVG(v.muted?'mute':'sound');soundBtn.setAttribute('aria-label',v.muted?'解除静音':'静音')});
 soundBtn.onclick=()=>sound(v,!v.muted);
 hero.onclick=toggle.onclick=watch;
 el.playCut=()=>{if(v.paused)watch()};
 el.setShot=s=>{if(v.paused&&Math.abs(v.currentTime-s)>.14)jump(s)};
 el.currentShot=()=>v.currentTime;
 el.showTime=(s)=>{if(v.paused)present(s)};
  el.seekFilm=jump;el.toggleFilm=watch;el.showFrame=present;
 range.oninput=()=>jump(+range.value);
 range.onchange=()=>F.query({t:Math.round(v.currentTime*10)/10});
 range.addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(v.currentTime+(e.key==='ArrowLeft'?-5:5))}
 });
 function look(e){
  const r=range.getBoundingClientRect(),x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),t=x*(v.duration||f.length);
  preview.hidden=false;
  const i=Math.min(Math.floor((f.length-.01)/f.gap),Math.floor(t/f.gap));
  preview.style.left='clamp(0px,calc('+x*100+'% - var(--preview) / 2),100% - var(--preview))';
  if(i!==hover){
   const px=$('span',preview);px.style.backgroundImage=tiles;
   px.style.backgroundPosition=(i%8)*100/7+'% '+Math.floor(i/8)*100/8+'%';hover=i
  }
  $('time',preview).textContent=time(t)
 }
 range.onpointermove=range.onpointerdown=look;
 range.onpointerleave=range.onpointerup=range.onpointercancel=()=>{preview.hidden=true};
 expand.onclick=async()=>{
   try{if(document.fullscreenElement)await document.exitFullscreen();else if(box.requestFullscreen)await box.requestFullscreen();else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();else v.controls=true}
   catch{if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();else F.announce('当前浏览器不支持全屏')}
 };
 el.addEventListener('fullscreenchange',()=>{const full=document.fullscreenElement===box;expand.innerHTML=markSVG(full?'exit':'full');expand.setAttribute('aria-label',full?'退出全屏':'全屏观看')});
 box.addEventListener('keydown',e=>{
  if(e.target.closest('input'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();jump(v.currentTime+(e.key==='ArrowLeft'?-5:5))}
  if(e.code==='Space'&&e.target===box){e.preventDefault();watch()}
 });
 F.routes[id]=()=>{if(F.params.has('t')){let n=Number(F.params.get('t'));if(Number.isFinite(n))jump(n)}};
 F.enter[id]=()=>{if(v.error)recover();else if(!v.readyState)waitForVideo();dismiss()};
 F.leave[id]=()=>{askedToPlay=false;clearStill();stopTimer();dismiss();preview.hidden=true;if(document.fullscreenElement===box)document.exitFullscreen().catch(()=>{})};
 present(0);state();return el
}
for(const id of Object.keys(films))F.views[id]=()=>make(id);
})();
/* Public account. The work, its six measures and the other five positions move together. */
(() => {
'use strict';
const F=window.Folio,{$,$$,esc,section,pad,icon,head,note,link,mark,tabs,animate}=F;
const address='https://space.bilibili.com/398586729';
const base='https://www.bilibili.com/video/';
const mv=[
 {id:'BV1cGkizFEWf',image:'assets/best-to-you.webp',title:'Best to You · 粉笔城市',views:'61',duration:'03:46',kind:'音乐影像'},
 {id:'BV1uy1BzdE2q',image:'https://i0.hdslb.com/bfs/archive/d36fdac503769c3323a0b37bfdd3456737981565.jpg@672w_378h_1c.webp',title:'Self Control',views:'60',duration:'04:12',kind:'音乐影像'}
].map(x=>({...x,url:base+x.id+'/'}));
const statsById=new Map(window.postSnapshot57.map(t=>[t.id,t]));
const posts=[...mv,...window.publicBili21].map(t=>({...t,...statsById.get(t.id)}));
const extra={
 BV1pJ4m1T7r3:['想森的夜','第一稿想用《故乡的云》。我担心这首歌的联想会让人以为我在针对选手，最后换了曲子，保留预选赛那一夜的场景。'],
 BV1NC41137id:['世界末日','看 TI10 时，我曾好奇另一方的粉丝会怎样理解我们的失落。这次把视角倒过来，试着站在 Sneyking 的支持者那边写。'],
 BV1EMH5enEBk:['FY 林森是什么梗？','我把观众熟悉的一段玩笑拆开，沿用同一种句式，把一个梗扩展成一组相互照应的画面。'],
 BV1euY36rEfp:['查理斯许愿','从之前做过的几段视频里挑出素材，重新剪成一个许愿的小片段。'],
 BV1Vx4y1a7SE:['三号位阵线联盟',''],
 BV1vd19YPEGo:['从前，有一群快乐的小菲在工作','这支短片的原素材和 AI 创作者署名收录在投稿简介里。'],
 BV1BRYneaEji:['甜甜的','另一支以 Chalice 为主角的歌曲改编。'],
 BV1PU411f7m5:['讨厌 Azure Ray','一支写给 Azure Ray 的战队改编。'],
 BV1aZ421J712:['听卡卡的话','以 Kaka 和他的职业生涯为题的填词改编。'],
 BV1Tx421D78R:['听我说谢谢你 + 给你一瓶魔法药水','两首歌的 Dota 2 改编。'],
 BV1N84y1X7bV:['我是一只鱼','围绕选手能否重回赛场写的改编。']
};
const editorial={
 BV1CK421h7iW:['像我这样的人','Chalice · 人物改编','我用第一人称写 Chalice 的犹豫和对理解的渴望。这支的播放量比《嘉宾》更高。'],
 BV16t421K7ZB:['嘉宾','Chalice · 人物改编','还是 Chalice，这次把他放在被邀请、又被质疑的位置上。播放量低于《像我这样的人》，但多收到了 1,006 枚投币。'],
 BV1UH4y1r75b:['AR AR','Azure Ray · 战队改编','从一个人唱到一支队伍。我把 Azure Ray 和观众熟悉的“小象”梗放进同一首改编里，标题也留了这个暗号。'],
 BV1G1b26FEh6:['简单聊聊 fy 和 TI8','Dota 2 · 赛后评论','从 fy 这个人谈到 TI8 的整支队伍。这次用近五分钟把观点讲完，353 条评论，是六支里讨论最多的一支。'],
 BV1Vx4y1a7SE:['三号位阵线联盟','Azure Ray · 战队改编','同样写 Azure Ray，这次从“三号位”这个队内分工找切口。和《聊聊 fy》播放量接近，得到的投币数却多了 651 枚。'],
 BV1dr421T7vF:['森贝儿洗澡','短篇剪辑 · 13 秒','用 13 秒讲完一个梗。和长篇改编相比，观众用转发回应得更多，这支有 300 次分享、22 枚投币。']
};
const picks=F.featuredFilms=window.sixPosts.map(stats=>{
 const o=posts.find(p=>p.id===stats.id),[name,theme,decision]=editorial[o.id];return {...stats,...o,name,theme,decision}
});
const fields=[['views','播放'],['coins','投币'],['likes','点赞'],['comments','评论'],['favorites','收藏'],['shares','分享']];
const count=v=>String(v).endsWith('万')?Math.round(parseFloat(v)*1e4):Number(v);
const display=v=>v==null?'—':typeof v==='number'?v.toLocaleString('en-US'):v;
const outside=(u,s,cls='plain')=>'<a class="'+cls+'" target="_blank" href="'+esc(u)+'" rel="noopener noreferrer">'+s+icon('out')+'</a>';
const indexOf=id=>picks.findIndex(p=>p.id===id);
const card=(v)=>'<button class="watch-bili" aria-label="播放 '+esc(v.name||v.title)+'"><span class="art-name">'+esc(v.name||v.title)+'</span><img referrerpolicy="no-referrer" src="'+esc(v.image)+'" alt=""><span class="play-symbol">'+icon('play')+'</span><time>'+v.duration+'</time></button>';
function watchable(well,v,whenReady){
 well.innerHTML=card(v);
 const pic=$('img',well);
 pic.onerror=()=>pic.hidden=true;
 const start=$('.watch-bili',well);
 start.onclick=()=>{
   if($('iframe',well))return;
   const frame=document.createElement('iframe');
   frame.title='B 站播放器 · '+v.name;
   frame.allow='autoplay; fullscreen; picture-in-picture';frame.allowFullscreen=true;
   frame.src='https://player.bilibili.com/player.html?bvid='+encodeURIComponent(v.id)+'&page=1&high_quality=1&autoplay=1&danmaku=0';
   frame.referrerPolicy='strict-origin-when-cross-origin';
   well.append(frame);start.inert=true;
   if(whenReady)whenReady();else frame.focus({preventScroll:true})
 }
}
F.channel={posts,picks,fields,count,display,watchable,address,extra,mv};
F.notes.bili=['拟态型满足感极意',
 '<section><h3>六支代表作的分工</h3><p>选题、填词或写文案、声音制作、素材整理、剪辑、封面和发布运营都由我独立完成。账号以 Dota 2 的选手与战队为主，也有评论、短视频和独立 MV。</p></section>'+
 '<section><h3>同一个人，两次填词</h3><p>《像我这样的人》把镜头留给 Chalice 自己。《嘉宾》则借一个被邀请的场合写他的处境。我用 ACE 虚拟歌姬的雀河音色制作《嘉宾》的人声，再配上选手画面和重新写的字幕。</p><p>两支合计约 20.3 万播放。前一支播放更高，后一支在投币、点赞、收藏和分享上都更高。</p><a class="line-link" href="#project/bili?clip=BV16t421K7ZB&sort=coins">对比两支的投币'+icon('arrow')+'</a></section>'+
 '<section><h3>为什么给《想森的夜》换了曲子</h3><p>我本来想填《故乡的云》。虽然没有攻击选手的意思，但熟悉这个圈子的观众听见原曲，很可能往另一个方向解读。我换掉了曲子，在投稿简介里保留了这个决定。</p><a class="line-link" href="#project/bili?clip=BV1pJ4m1T7r3">看《想森的夜》'+icon('arrow')+'</a></section>'+
 '<section><h3>从对手的支持者那边写一次</h3><p>TI10 结束时，我一直想，赢的那一方怎么看待失利一方的难过？后来轮到另一支队伍失利，我试着从 Sneyking 粉丝的角度写了《世界末日》。</p><a class="line-link" href="#project/bili?clip=BV1NC41137id">看《世界末日》'+icon('arrow')+'</a></section>'+
 '<section><h3>不填词的时候</h3><p>我也试过用将近 5 分钟聊 fy 和 TI8 全队，或是用 13 秒剪一个梗。前者留下的评论最多，后者的分享数超过了几支完整的歌曲改编。</p>'+link('看两支音乐影像','mv')+'</section>'+
 '<section><h3>数据口径</h3><p>截至 2026 年 12 月 25 日，账号累计播放 457,287 次。逐条核对于 12 月 26 日。播放量保留 B 站显示的精度，评论取自评论区，不含弹幕和投票参与人数。破折号表示原页没有显示数字。</p>'+outside(address,'打开 B 站主页','line-link')+'</section>',
 '个人账号　/　创作与发布'];
F.actions.archive=()=>{
 F.overlay({archive:1});
 const types=['全部',...new Set(posts.map(x=>x.kind))];
 F.detail('选录投稿','<div class="post-tools"><input type="search" placeholder="搜索作品或选手" aria-label="搜索作品或选手">'+
 '<select aria-label="作品类型" class="kind-pick">'+types.map(k=>'<option>'+esc(k)+'</option>').join('')+'</select><select aria-label="排序依据" class="order-pick">'+fields.map(([k,label])=>'<option value="'+k+'">按'+label+'</option>').join('')+'<option value="date">按时间</option></select></div><div class="post-list"></div>'+outside(address,'拟态型满足感极意','line-link'),
 'B 站　/　'+posts.length+' 支视频','all-posts');
 const field=$('.post-tools input'),type=$('.kind-pick'),order=$('.order-pick'),menu=$('.post-list');
 function list(){
  const key=field.value.toLowerCase().trim();
  const shown=posts.filter(t=>(type.value===types[0]||t.kind===type.value)&&(t.title+t.kind+t.id).toLowerCase().includes(key));
  const sort=order.value||'views',label=fields.find(pair=>pair[0]===sort)?.[1]||'';
  shown.sort((a,b)=>sort==='date'?b.date.localeCompare(a.date):count(b[sort]??-1)-count(a[sort]??-1));
  menu.innerHTML=shown.map(t=>{
   const go=mv.some(v=>v.id===t.id)?'#project/mv?film='+(t.id===mv[1].id?'self':'best'):'#project/bili?clip='+t.id;
   return '<div class="post-row"><a href="'+go+'"><small>'+t.kind+'　·　'+t.duration+(sort==='date'?'':'　·　'+t.date.replaceAll('-','.'))+'</small><b>'+esc(t.title)+'</b></a><span>'+display(t[sort])+' '+label+'</span>'+outside(t.url,'原片')+'</div>'
  }).join('')||'<p>没有找到这支投稿，换个关键词试试。</p>'
 }
 field.oninput=type.onchange=order.onchange=()=>{list();$('.detail-body').scrollTop=0};
 list()
};
F.views.bili=()=>{
 const el=section('bili',head('bili','我独立完成选题、填词和文案、声音制作、素材整理、剪辑、封面与发布。',note('创作过程'))+
 '<div class="bili-body"><div class="current-film"><div class="player-host"></div><div class="video-ident"></div>'+
 '<p class="decision"></p></div>'+
 '<section class="ranking"><div class="rank-title"><h2>六支代表作</h2><button class="plain" data-action="archive">19 支投稿 '+icon('list')+'</button></div>'+
 '<div class="measure" role="group" aria-label="选择要比较的指标">'+fields.map(([field,text],i)=>'<button data-rank="'+i+'" aria-pressed="'+!i+'"><span>'+text+'</span><strong></strong></button>').join('')+'</div>'+
 '<div class="rank-bars" aria-label="作品对比">'+picks.map((p,i)=>'<button data-feature="'+p.id+'"><span>'+p.name+'</span><i></i><b></b></button>').join('')+'</div>'+
 '<div class="rank-source"><span>B 站作品页　2026.12.26</span>'+outside(address,'账号主页')+'</div></section></div>');
 const well=$('.player-host',el),opts=$$('[data-rank]',el),bars=$$('[data-feature]',el);
 $('.title-set',el).innerHTML='<span class="label">B 站　/　拟态型满足感极意</span><h1>视频创作</h1>';
 $('.caption p',el).insertAdjacentHTML('beforebegin','<div class="total-views"><span>累计播放</span><b>45.7<small> 万</small></b></div>');
 const focus=F.dom('div','audition');
 focus.hidden=true;
 focus.setAttribute('aria-hidden','true');
 well.after(focus);
 const hover=(i)=>{
  if(well.querySelector('iframe')||innerWidth<931||F.quiet()||chosen?.id===picks[i].id){focus.hidden=true;return}
  const entry=picks[i];focus.hidden=false;
  focus.innerHTML='<img referrerpolicy="no-referrer" src="'+entry.image+'" alt=""><div>'+esc(entry.name)+'　·　'+entry.duration+'</div>';
  const img=$('img',focus);img.onerror=()=>focus.hidden=true;
  animate(focus,[{opacity:.1,clipPath:'inset(0 0 82% 0)'},{opacity:1,clipPath:'inset(0)'}],{duration:330})
 };
 let previewTimer;
 const clear=()=>{clearTimeout(previewTimer);focus.hidden=true};
 bars.forEach((b,i)=>{
   b.onpointerenter=e=>{if(e.pointerType==='mouse'){clear();previewTimer=setTimeout(()=>hover(i),140)}};
   b.onblur=b.onpointerleave=clear;b.onfocus=()=>{if(b.matches(':focus-visible'))hover(i)}
 });
 el.pose=d=>{if(Math.abs(d)>.05)clear()};
 let chosen=null,sort=-1;
 function draw(i){
  if(i===sort)return;
  sort=i;mark(opts,i);
  const field=fields[i][0],sorted=picks.slice().sort((a,b)=>count(b[field])-count(a[field])),max=count(sorted[0][field]);
  $('.rank-bars',el).setAttribute('aria-label','按'+fields[i][1]+'从高到低选择作品');
  const before=bars.map(b=>b.getBoundingClientRect());
  bars.forEach((button,k)=>{
   const row=picks[k];button.style.order=sorted.indexOf(row);
   button.setAttribute('aria-label',row.name+'，'+fields[i][1]+' '+row[field]);
   button.style.setProperty('--result',100*count(row[field])/max+'%');
   $('b',button).textContent=display(row[field])
  });
  bars.forEach((b,k)=>{
   const next=b.getBoundingClientRect(),dx=before[k].left-next.left,dy=before[k].top-next.top;
   if(dx||dy)animate(b,[{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate(0,0)'}],{duration:520})
  })
 }
 function pick(id){
  let post=posts.find(t=>t.id===id)||picks[0];
  clear();if(chosen?.id===post.id)return;
  const n=indexOf(post.id),extraData=extra[post.id]||[];
  const p=picks[n]||{...post,name:extraData[0]||post.title,theme:post.kind,decision:extraData[1]||''};chosen=p;
  if(mv.some(t=>t.id===p.id)){queueMicrotask(()=>F.go('mv',{film:p.id===mv[1].id?'self':'best'},true));return}
  watchable(well,p);
  $('.video-ident',el).innerHTML='<div><span class="eyebrow">'+esc(p.theme)+'　·　'+p.date.replaceAll('-','.')+'</span><h2>'+esc(p.name)+'</h2></div>'+outside(p.url,'B 站观看','line-link');
  const title=$('.title-set h1',el);
  title.textContent=p.name;title.classList.toggle('long-name',p.name.length>7);
  animate(title,[{opacity:.25,translate:'0 13px'},{}],{duration:350});
  $('.decision',el).textContent=p.decision||'个人投稿 · '+p.kind+'　/　'+p.duration;
  $('.rank-title h2',el).textContent=n<0?'与六支代表作对照':'六支代表作';
  bars.forEach(b=>b.setAttribute('aria-pressed',b.dataset.feature===p.id));
  opts.forEach((b,i)=>{const [key,label]=fields[i];$('strong',b).textContent=display(p[key]);b.ariaLabel='按'+label+'比较，当前作品'+(p[key]==null?'未显示计数':p[key])});
  $('.measure',el).setAttribute('aria-label',p.name+'的表现，选择指标比较六支代表作');
  animate(well.firstChild,[{opacity:.35,scale:1.026,clipPath:'inset(0 0 28% 0)'},{opacity:1,scale:1,clipPath:'inset(0)'}],{duration:500})
 }
 function replace(){F.query({clip:chosen.id,sort:fields[sort][0]})}
 opts.forEach((b,i)=>b.onclick=()=>{draw(i);replace()});
 bars.forEach(b=>b.onclick=()=>{pick(b.dataset.feature);replace();if(el.scrollTop>14)el.scrollTo({top:0,behavior:F.quiet()?'instant':'smooth'})});
 el.comparison=()=>({post:chosen,metric:sort});
 el.measureBy=i=>{if(sort!==i)draw(i)};
 el.loadFilm=()=>{if(!chosen)pick(picks[0].id);if(sort===-1)draw(0)};
 F.routes.bili=()=>{
  pick(F.params.get('clip')||chosen?.id);const sortKey=F.params.get('sort');
  draw(sortKey?Math.max(0,fields.findIndex(f=>f[0]===sortKey)):Math.max(0,sort))
 };
 F.leave.bili=()=>{clear();$('iframe',well)?.remove();$('.watch-bili',well).inert=false};
 F.enter.bili=()=>bars.forEach((b,i)=>animate($('i',b),[{scale:'0 1'},{scale:'1 1'}],{duration:530,delay:i*42+170,fill:'backwards'}));
 return el
};
const makeMovie=F.views.mv;
F.views.mv=()=>{
 const el=makeMovie();
 const cap=$('.caption',el),main=$('.cinema',el),more=$('.caption p',el);
 const initial=more.innerHTML;
 const title=$('.title-set',el);
 title.querySelector('.label').textContent='独立影像　/　非官方 MV';
 title.querySelector('h1').textContent='音乐影像';
 const fresh=mv[1];
 cap.insertAdjacentHTML('afterend','<div class="mv-pick">'+tabs(['Best to You','Self Control'],'data-mv',0,'两支非官方 MV')+'<div class="mv-original"></div></div>');
 el.insertAdjacentHTML('beforeend','<div class="self-screen" hidden><a href="'+fresh.url+'" target="_blank" rel="noopener" class="self-poster" aria-label="在 B 站观看 Self Control 全片"><img src="'+fresh.image+'" referrerpolicy="no-referrer" alt=""><span class="play-symbol">'+icon('play')+'</span><span class="watch-caption">B 站观看全片　04:12 '+icon('out')+'</span></a>'+
 '<div class="self-context"><span class="label">Frank Ocean　/　非官方 MV</span><h2>Self Control</h2><p>最后的镜头停在暗窗和空房间。声音还在，人已经不在画面里了。</p>'+outside(fresh.url,'打开完整投稿','line-link')+'</div></div>');
 const other=$('.self-screen',el),video=$('video',el),poster=$('.self-poster img',el);
 poster.onerror=()=>{poster.hidden=true;poster.parentElement.classList.add('dark-window')};
 const oldRoute=F.routes.mv;
 let active=-1;
 function switchFilm(i){
  const self=i===1;
  if(active===i)return;active=i;
  if(self)video.pause();
  other.hidden=!self;main.hidden=self;mark($$('[data-mv]',el),i);
  more.innerHTML=self?'我为 Frank Ocean 的《Self Control》做了非官方 MV。故事从歌里的 UFO 意象展开，两个人醒着的时间总是错开。':initial;
  $('.mv-original',el).innerHTML=outside(mv[i].url,'原投稿');
  el.dataset.film=self?'self':'best';
  el.changeTitle?.(i);
  F.notes.mv=self?F.notes.self:F.notes.best;
  $('.case-actions [data-notes]',el).innerHTML=(self?'分镜构思':'创作手记')+icon('more');
  animate(self?other:main,[{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}])
 }
 $$('[data-mv]',el).forEach((b,i)=>b.onclick=()=>{switchFilm(i);F.query({film:i?'self':'best'})});
 el.switchFilm=switchFilm;
 switchFilm(0);
 F.routes.mv=()=>{const film=F.params.get('film');switchFilm(film?Number(film==='self'):F.params.has('t')?0:Math.max(0,active));oldRoute()};
 return el
};
})();
