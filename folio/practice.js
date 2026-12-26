/* The demonstrations use the original local builds. Route changes keep their
   current step alive. The wish only passes between same-origin, in-memory frames. */
(() => {
'use strict';
const F=window.Folio,{$,$$,dom,esc,section,pad,icon,head,note,link,mark,tabs,animate}=F;
const keys=['write','read','authors','share'];
const steps=['取信燃符','七夜来信','人物卡库','隐藏谜题'];
const modes=['index','reader','cards','arg'];
const dest=location.origin;
const post=(f,data)=>{if(f?.contentWindow)f.contentWindow.postMessage(data,dest)};
function tools(id){
 return '<div class="demo-tools">'+(id==='product'?'<a class="plain site-official" href="https://www.bidazi.cloud/" target="_blank" rel="noopener">原站'+icon('out')+'</a>':'')+
 '<button class="plain demo-reset" aria-label="重置当前示例" title="重置当前示例"><svg class="icon" viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2-5M4 3v6h6"/></svg></button>'+
 '<button class="plain enlarge" aria-label="专注体验" title="专注体验"><svg class="icon" viewBox="0 0 24 24"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg></button></div>'
}
function playSpace(id,explain,title,labels,index,help){
 const el=section(id,head(id,explain,note(title))+
 '<div class="walk">'+tabs(labels,'data-demo',index,'体验'+(id==='game'?'三符契':'笔搭子'))+tools(id)+'</div>'+
 '<div class="real-app" data-interactive data-keep-wheel></div><div class="next-try"><p aria-live="polite">'+help+'</p><nav></nav></div>');
 const focus=$('.enlarge',el),normal=focus.innerHTML;
 const walk=$('.walk',el);$('.title-set .label',el).textContent=id==='product'?'写作陪伴　/　独立开发':'互动叙事　/　独立开发';
 if(id==='game')$('.title-set .label',el).textContent='互动叙事　/　人物与剧本';
 const dock=dom('div','demo-progress');
 dock.setAttribute('aria-hidden','true');
 dock.innerHTML=labels.map((_,i)=>'<i></i>').join('');
 walk.append(dock);
 for(const [i,b]of $$('[data-demo]',el).entries()){
  const update=()=>{if(b.getAttribute('aria-pressed')==='true')el.style.setProperty('--step-index',i)};
  new MutationObserver(update).observe(b,{attributes:true,attributeFilter:['aria-pressed']});update()
 }
 function enlarge(active){
   el.classList.toggle('expanded',active);
   focus.setAttribute('aria-label',active?'退出专注':'专注体验');focus.title=active?'退出专注':'专注体验';
   focus.setAttribute('aria-pressed',active);
   focus.innerHTML=active?icon('close'):normal;
 }
 focus.onclick=()=>enlarge(!el.classList.contains('expanded'));
 el.addEventListener('click',e=>{if(e.target.closest('[data-demo],[data-go-demo],[data-quick],.demo-reset'))el.dataset.engaged='yes'},true);
 F.leave[id]=()=>{delete el.dataset.engaged;enlarge(false)};
 return el
}
// Keep the chosen mark while the original app starts. A hidden iframe
// finishing a previous request must never clear the foreground sheet.
function incoming(body,label,night){
 let sheet=$('.arrival-art',body);
 if(!sheet){sheet=dom('div','arrival-art');sheet.setAttribute('aria-hidden','true');body.append(sheet)}
 sheet.innerHTML=(night?F.nightMark(night):'')+'<span>'+esc(label)+'</span>';
  sheet.classList.remove('with-line');
 body.dataset.busy='true';body.setAttribute('aria-busy','true')
}
function received(body){
 delete body.dataset.busy;body.removeAttribute('aria-busy')
}
const demoFrame=(label,src,body,onReady)=>{
 const f=document.createElement('iframe');
 f.title=label;f.src=src;f.className='demo-frame';
 f.addEventListener('load',()=>{
   if(!f.isConnected)return;
   F.insideFrame?.(f);onReady(f);
   // The selected letter is posted to the app on load, before it paints.
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
     if(f.hidden||!f.isConnected)return;
     received(body)
   }))
 });
 body.append(f);return f
};
const manualLink=(name,id,mode,tag='')=>'<a class="line-link" href="#project/'+id+'?mode='+mode+tag+'">'+name+icon('arrow')+'</a>';
F.notes.product=['写完以后，读一遍自己的文章',
 '<section><h3>一句批注要找得到原句</h3><p>我独立完成需求设计、提示词、开发和部署，前后迭代了 20 多轮。早期偶尔会出现批注找不到原句的情况，我把引用改成整句匹配。现在点批注，能直接回到相应的文字。</p>'+manualLink('试一次原句定位','product','read')+'</section>'+
 '<section><h3>写得像谁，哪里像</h3><p>第一轮分析提取语言、意象、节奏和结构等特征，本地作者库根据这些特征排出六位候选。第二轮再回到作品里找依据，给出作者、代表作和理由。</p><p>用《春》测试时，系统应该先认出朱自清。我把名篇识别移到风格比较之前，再看老舍和汪曾祺分别像在哪里。</p>'+manualLink('查看作者与理由','product','authors')+'</section>'+
 '<section><h3>带走一张读后卡片</h3><p>卡片保留原句、笔调、相似作者和一段解读。写作者可以只保存这一页，原稿留在自己的编辑器里。</p>'+manualLink('打开分享卡片','product','share')+'</section>',
 '笔搭子　/　独立产品'];
F.views.product=()=>{
 const descriptions=['在原编辑器里试写，解读示例取自朱自清《春》。','点原句或批注，可以在正文和点评之间定位。','先认出朱自清，再看老舍与汪曾祺的文字分别像在哪里。','把原句、作者和解读排成一张可保存的卡片。'];
 const el=playSpace('product','我独立开发的写作工具。用朱自清《春》演示原句批注、相似作者匹配和分享卡片。','设计思路',['编辑','原句批注','相似作者','分享卡片'],1,descriptions[1]);
 const body=$('.real-app',el),prompt=$('.next-try p',el),nav=$('.next-try nav',el);
 const buttons=$$('[data-demo]',el);
 let ready=false,view='read',frame,requested=false,touring='';
 const emit=(action)=>post(frame,{type:'portfolio-product41',action,quiet:F.quiet()});
 const show=mode=>{
   const i=keys.indexOf(mode);if(i<0)return;
   view=mode;mark(buttons,i);prompt.textContent=descriptions[i];
   nav.innerHTML='<button class="plain" data-go-demo="'+(i+1)%4+'">'+['查看解读','匹配作者','生成卡片','回到编辑'][i]+icon('arrow')+'</button>';
   el.productStep?.(mode);
   nav.firstChild.onclick=()=>move(keys[(i+1)%4])
 };
 const move=(mode,fromURL=false)=>{
   show(mode);
   if(!fromURL)F.query({mode});
   if(ready)emit(mode);else requested=true
 };
 function reset(){
   ready=false;requested=false;body.replaceChildren();show('read');
   incoming(body,'盼望着，盼望着，东风来了，春天的脚步近了。');
   frame=demoFrame('笔搭子 · 编辑器和解读', 'originals/bidazi/index.html?v=61',body,()=>{
     ready=true;emit('motion');if(requested||view!=='read')emit(view);el.readyBidazi?.(frame)
   })
 }
 $('.demo-reset',el).onclick=()=>{reset();F.query({mode:'read'})};
 buttons.forEach((b,i)=>b.onclick=()=>move(keys[i]));
 window.addEventListener('message',e=>{
   if(F.id!=='product'||e.origin!==dest||e.source!==frame?.contentWindow||e.data?.type!=='portfolio-bidazi57')return;
   const mode=e.data.state;
   if(mode==='changed'){
    show('write');prompt.textContent='示例解读对应《春》。试写内容留在本地，打开原站可解读新文本。';
    nav.innerHTML='<button class="plain">恢复《春》'+icon('arrow')+'</button>';nav.firstChild.onclick=()=>$('.demo-reset',el).click();return
   }
   if(keys.includes(mode)){
    if(touring&&mode===touring){touring='';return}
    touring='';show(mode);F.query({mode})
   }
 });
 document.addEventListener('motion-changed',()=>emit('motion'));
 el.demoView=()=>view;
 el.tryAuthor=mode=>{
   if(view!==mode&&['read','authors'].includes(view)){touring=mode;move(mode,true)}
 };
 F.routes.product=()=>{const mode=F.params.get('mode');if(keys.includes(mode))move(mode,true)};
 reset();return el
};
F.notes.game=['让七封信讲完一个人的故事',
 '<section><h3>读完七夜，就能得到一个结局</h3><p>我设计了 208 张人物卡，把愿望的对象、情绪和行动等线索交给匹配规则。原产品用定时发送脚本把故事分成七封邮件。这里可以接着读完七夜，不需要登记邮箱。</p>'+manualLink('从逐利贾的第一夜读起','game','reader','&person=0000018')+'</section>'+
 '<section><h3>关系藏在另一张卡里</h3><p>逐利贾之前是未央客，之后是守财虏。顺着因果关系找，可以读到这件事对另一个人的影响。还有一条镜像关系，连着一个拼命想避开你所求之物的人。</p>'+manualLink('打开逐利贾的人物卡','game','cards','&person=0000018')+'</section>'+
 '<section><h3>给愿意重读的人留一个谜题</h3><p>七封信的段尾藏着另一条线索。我把谜题放到主线之外，保留只读故事的结局，愿意深挖的人可以继续找人物之间的联系，再对照后台的 11 张真相卡。</p>'+manualLink('进入隐藏谜题','game','arg')+'</section>',
 '三符契　/　PLESHOSE 互动叙事'];
F.views.game=()=>{
 const el=playSpace('game','我设计了愿望与 208 张人物卡的匹配规则，把同一个人的故事写成七夜来信。这里可以连读，无需邮箱。','叙事设计',steps,0,'点开邮箱，取出寄给你的信。');
 const body=$('.real-app',el),prompt=$('.next-try p',el),nav=$('.next-try nav',el);
 const buttons=$$('[data-demo]',el),cache=new Map(),ready=new Set(),pending=new Map();
 let mode='index',hint='点开邮箱，取出寄给你的信。',card={id:'0000018',name:'逐利贾',night:0},selected=null,composing=false;
 const choices=new Map();
 function show(){
  const n=card.night;
  const sentence=mode==='index'?hint:mode==='reader'?composing?'写一个愿望，或直接选读逐利贾。':card.name+'　·　第 '+(n||1)+' 夜 / 共 7 夜':mode==='cards'?'当前人物　'+card.name+(n?'　·　读至第 '+n+' 夜':''):'从信件入手，寻找藏在段尾的线索。';
  prompt.textContent=sentence;
  const quick=(k,txt)=>'<button class="plain" data-quick="'+k+'">'+txt+icon('arrow')+'</button>';
  nav.innerHTML=mode==='index'?quick('sample','直接读信'):
    mode==='cards'?quick('read','读'+card.name+'的信'):
    mode==='reader'?(composing?quick('sample','选读逐利贾'):quick('wish','重新许愿')+quick('inspect','查人物关系')):quick('read','返回来信');
  $$('[data-quick]',nav).forEach(b=>b.onclick=()=>{
    const k=b.dataset.quick;
    if(k==='sample')return open('reader',{id:'0000018'});
    if(k==='wish')return open('reader',{compose:true});
    open(k==='inspect'?'cards':'reader',{id:card.id})
  })
 }
 function run(k){
   const f=cache.get(k);if(!f||!ready.has(f))return;
   const payload=pending.get(k);pending.delete(k);
   if(payload)post(f,{...payload,type:k==='cards'?'portfolio-card42':'portfolio-read43'});
   post(f,{type:'sanfu-motion57',quiet:F.quiet()})
 }
 function frameFor(k){
   if(cache.has(k))return cache.get(k);
   const frame=demoFrame('三符契 · '+steps[modes.indexOf(k)],'originals/sanfu/'+k+'.html?v='+(k==='reader'?'60.6':'58'),body,f=>{
     if(cache.get(k)!==f)return;
     ready.add(f);run(k)
   });
   frame.hidden=k!==mode;frame.inert=frame.hidden;
   cache.set(k,frame);return frame
 }
 // Load both local documents while the visitor is choosing a character.
 // They stay inert and send no story or wish until a reader requests one.
 el.prepareCards=()=>{
   if(navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return;
   frameFor('reader');frameFor('cards')
 };
 function open(k,request=null,fromURL=false){
   if(!modes.includes(k))return;
   el.releaseMap?.(k);
   if(k==='reader'&&!request&&(!cache.has(k)||selected!==card.id&&!composing))request={id:card.id};
   if(request&&k==='reader'){composing=!!request.compose;selected=request.id||null}
   if(k==='cards'&&!request&&mode==='reader'&&!composing)request={id:card.id};
   const day=request?.night;
   // A shared link selects the person immediately, even while the reader
   // frame is still starting. Its first paint must match the dial.
   if(request?.id&&/^\d{7}$/.test(request.id)&&+request.id>0&&+request.id<=208){
     const id=request.id;
     const name=F.castName?.(id)||(id===card.id?card.name:id==='0000018'?'逐利贾':'第 '+Number(id)+' 号');
     card={id,name,night:day||choices.get(id)||0}
   }
   mode=k;mark(buttons,modes.indexOf(k));show();
   if(!ready.has(cache.get(k))){
     incoming(body,day?'第'+'一二三四五六七'[day-1]+'夜':steps[modes.indexOf(k)],day);
     if(k==='cards'||k==='reader'&&day){
       const sheet=$('.arrival-art',body),heading=$('span',sheet);
       const id=card.id;
       F.collection().then(library=>{
         if(mode!==k||!heading.isConnected||!body.dataset.busy||!sheet.contains(heading))return;
         const c=library.card(id);
         if(!c)return;
         const excerpt=day?library.lines(c)[day-1]:[c.domainName,c.targetName,c.sentimentName,c.actionName].join(' · ');
         if(!excerpt)return;
         heading.textContent=c.arche+'　/　'+heading.textContent;
         const line=dom('p','arrival-line');line.textContent=excerpt;
         sheet.classList.add('with-line');sheet.append(line)
       })
     }
   }
   if(!fromURL){
    const params={mode:k};if(request?.id)params.person=request.id;if(k==='reader'&&day)params.night=day;F.query(params)
   }
   if(request)pending.set(k,request);
   for(const [key,f] of cache){f.hidden=key!==mode;f.inert=f.hidden}
   const f=frameFor(k);
   // The paper already contains a line from the selected character. Keep
   // the reader ready, without starting a story or marking any night read.
   if(k==='cards'&&!navigator.connection?.saveData&&!/2g/.test(navigator.connection?.effectiveType||''))frameFor('reader');
   if(ready.has(f)){received(body);run(k);animate(f,[{opacity:.1,translate:'0 8px'},{opacity:1,translate:'0 0'}])}
 }
 $('.demo-reset',el).onclick=()=>{
  const old=cache.get(mode);ready.delete(old);old?.remove();cache.delete(mode);pending.delete(mode);
  if(mode==='index')hint='点开邮箱，取出寄给你的信。';
  open(mode,mode==='reader'?{compose:true}:null);
  if(mode==='arg')cache.get(mode).src='originals/sanfu/arg.html?v=58&fresh'
 };
 buttons.forEach((b,i)=>b.onclick=()=>open(modes[i]));
 window.addEventListener('message',e=>{
   if(F.id!=='game'||el.inMap?.()||e.origin!==dest||e.source!==cache.get(mode)?.contentWindow)return;
   const d=e.data;
   if(d?.type==='sanfu-progress38'&&mode==='index'){
    hint=['点开邮箱，取出寄给你的信。','点开信封，展开契约。','读完契约，可以继续仪式或放回信件。','已燃 '+Number(d.count||0)+' / 3 张。写下愿望或留空，立契后进入第一夜。'][d.step]||hint;show();return
   }
   if(d?.type==='sanfu-wish57'&&mode==='index'){
    const wish=String(d.wish||'').slice(0,60);
    open('reader',wish?{wish,count:Number(d.count)||0}:{id:'0000018'});return
   }
   if(!['portfolio-story43','portfolio-character43'].includes(d?.type)||!/^\d{7}$/.test(d.id))return;
   const reading=d.type==='portfolio-story43';
   if(reading){choices.set(d.id,Number(d.night)||1);selected=d.id;composing=false;
     if((F.params.get('person')===d.id||F.params.has('night'))&&String(d.night)!==F.params.get('night'))F.query({mode:'reader',person:d.id,night:d.night})
   }
   card={id:d.id,name:String(d.name).slice(0,20),night:choices.get(d.id)||0};
   show();el.dispatchEvent(new CustomEvent('reader-person',{detail:d.id}))
 });
 document.addEventListener('motion-changed',()=>{for(const f of cache.values())post(f,{type:'sanfu-motion57',quiet:F.quiet()})});
 el.readCard=()=>({...card,mode,composing});
  el.enterCast=(k,id,night)=>open(k,id?{id,night}:null);
  el.clearCast=()=>{for(const f of cache.values()){f.inert=true;f.hidden=true}};
 F.routes.game=()=>{
  const target=F.params.get('mode')||mode,id=F.params.get('person');
  const night=Number(F.params.get('night'));
  if(target==='reader'&&Number.isInteger(night)&&night>=1&&night<=7)return open('reader',{id:/^\d{7}$/.test(id||'')?id:'0000018',night},true);
  if(!modes.includes(target))return open('index',null,true);
  if(target===mode&&cache.has(target)&&!id&&!cache.get(target).hidden)return;
  open(target,/^\d{7}$/.test(id||'')&&['reader','cards'].includes(target)?{id}:null,true)
 };
 return el
};
})();
/* Practice. The teaching exercise, published notices and evaluation example
   avoid trainee records, student responses and business corpus material. */
(() => {
'use strict';
const F=window.Folio,{$,$$,esc,section,pad,icon,head,note,link,mark,tabs,animate}=F;
const slide=[
 ['image27.webp','欢迎来到友谊动物农场','开场','在这座农场里，你想做哪种动物？','先让每个人选一个角色，再从这个角色说起。'],
 ['image26.webp','动物身份证','介绍自己','接着前一位同学的话介绍自己。','传递上一位同学的名字和特点，再补上一句自己的介绍。'],
 ['image25.webp','友谊黄牌','讨论边界','“他们都这样叫你，我为什么不可以？”','同一个玩笑，有人觉得亲近，有人听了却不舒服。']
];
const images=slide.map(s=>['assets/'+s[0],s[1]]);
F.classroom={slide,images};
F.notes.class=['一堂同伴交往课',
 '<section><h3>先让学生有话可说</h3><p>我把自我介绍放到“友谊动物农场”里。先选喜欢的动物，想一个名字、一个爱好和一个性格特点。轮到下一位时，先介绍上一位，再介绍自己。为了接得上，同学们得留意别人究竟说了什么。</p></section>'+
 '<section><h3>拿出一张友谊黄牌</h3><p>什么事在运动场上会犯规？换到朋友之间呢？我用“黄牌”引出人际边界，让学生尝试说清楚自己不喜欢哪一种做法。</p><button class="line-link" data-action="lessonPages">翻阅原课件'+icon('zoom')+'</button></section>'+
 '<section><h3>两段学校实践</h3><p>宜昌市东湖初中　2025.09 — 2026.02<br>苏州市彩香实验中学校　2023.02 — 2023.06</p><p>我参与备课和教学，内容覆盖自我认识、学习、人际关系、情绪调适、生涯规划和社会适应。课外还参与个体辅导、团体活动、心理筛查和家校沟通。</p>'+link('校园活动与教师培训','activities')+'</section>',
 '学校心理　/　课程设计与教学'];
F.actions.lessonPages=()=>F.zoom(images,0);
F.views.class=()=>{
 const el=section('class',
 '<header class="class-band"><div><span class="label">学校心理　/　同伴交往课</span><h1>友谊动物农场</h1></div>'+
 '<p>介绍自己的时候，还要说出前一位同学想让大家记住的事。我把这段练习编成了一场接力。</p>'+note('课程设计')+'</header>'+
 '<div class="classroom"><div class="blackboard"><div class="lesson-turn">'+
 '<button class="lesson-wing earlier-lesson" data-lesson-turn="-1" aria-label="上一张课件"><img alt=""><small></small></button>'+
 '<button class="slide-media" aria-label="放大课件"><img><i>'+icon('zoom')+'</i></button>'+
 '<button class="lesson-wing next-lesson" data-lesson-turn="1" aria-label="下一张课件"><img alt=""><small></small></button></div>'+
 '<div class="teaching"><div class="questioning"><span class="label">课堂试讲</span><h2></h2><p></p></div><div class="try-answer"></div>'+
 tabs(slide.map(s=>s[2]),'data-lesson',0,'试讲步骤')+'</div></div></div>'); const speak=$('.teaching',el),media=$('.slide-media img',el),reply=$('.try-answer',el);
 let at=0,animal='兔子';
 const doBtn=(text,n)=>'<button data-choice-step="'+n+'" class="line-link">'+text+icon('arrow')+'</button>';
 function show(i){
  at=i;mark($$('[data-lesson]',el),i);
   $$('.lesson-wing',el).forEach((b,j)=>{
     const next=(i+(j?1:-1)+3)%3;
     F.focusPrint($('img',b),images[next][0]);$('small',b).textContent=slide[next][2];b.setAttribute('aria-label','切到'+slide[next][2]);
     b.onclick=()=>{show(next);F.query({part:next})}
   });
   speak.dataset.part=i;
   $('.questioning .label',speak).textContent=slide[i][2]+'　/　0'+(i+1);
   F.focusPrint(media,images[i][0]);media.alt=images[i][1];
  $('h2',speak).textContent=slide[i][3];$('p',speak).textContent=slide[i][4];
  if(i===0)reply.innerHTML=doBtn('做兔子',1)+doBtn('做小松鼠',1);
  if(i===1)reply.innerHTML='<blockquote>'+(animal==='兔子'?'“我是活泼开朗的兔子。”':'“我是活泼开朗的兔子后面的、喜欢画画的小松鼠。”')+'</blockquote>'+doBtn('下一步，友谊黄牌',2);
  if(i===2)reply.innerHTML='<button class="line-link" data-answer>试试怎么回应'+icon('more')+'</button>';
  $$('[data-choice-step]',reply).forEach(b=>b.onclick=()=>{if(i===0)animal=b.textContent.slice(1);show(+b.dataset.choiceStep);F.query({part:at})});
  if(i===2)$('[data-answer]',reply).onclick=()=>{
    reply.innerHTML='<blockquote>“我不喜欢这个外号。你可以直接叫我的名字。”</blockquote>'+doBtn('重新选角色',0);
    $('button',reply).onclick=()=>{show(0);F.query({part:0})}
  };
  animate(media,[{opacity:.4,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0)'}],{duration:510});
  animate(reply,[{opacity:.1,translate:'0 9px'},{opacity:1,translate:'0 0'}])
 }
 $$('[data-lesson]',el).forEach((b,i)=>b.onclick=()=>{show(i);F.query({part:i})});
 $('.slide-media',el).onclick=()=>F.zoom(images,at);
 el.lessonPage=()=>at;el.lessonAnimal=()=>animal;
 el.tryLesson=i=>{if(i!==at)show(i)};
 F.routes.class=()=>{const n=+F.params.get('part');if(F.params.has('part')&&[0,1,2].includes(n))show(n)};show(at);return el
};
const clippings=[
 ['image34.webp','诗歌微电影大赛'],['image33.webp','我想听你说｜我怀念的'],['image32.webp','心动 Be with you']
].map(([img,title])=>['assets/'+img,title]);
F.notices=clippings;
F.notes.activities=['校园和区青少年成长中心',
 '<section><h3>心理气象站 · 基管部副部长</h3><p>我和同学们策划过户外拓展、心理知识密室逃脱等活动，参与方案、人员分工、现场执行、反馈整理和通讯稿撰写。部门日常还要组织干事选拔、考核和管理。</p><button data-action="campus" class="line-link">翻阅校园推送'+icon('zoom')+'</button></section>'+
 '<section><h3>区青少年成长中心 · 中心助理</h3><p>在宜昌市夷陵区青少年成长中心，我协助对接学校，接待来访、接听咨询电话，整理档案与活动台账。培训期间，参与全市心理教师专项培训、督导及技能训练的会务支持。</p></section>'+
 '<section><h3>童心童绘</h3><p>参与绘本疗愈工作坊的前期筹备，担任中小学心理漫画大赛评委。</p></section>',
 '心理实践　/　活动组织'];
F.actions.campus=()=>F.zoom(clippings);
F.views.activities=()=>{
 const el=section('activities','<header class="campus-cap"><h1>校园活动与培训</h1>'+note('工作范围')+'</header>'+
 '<div class="campus-view"><div class="field-notes"><span class="eyebrow">南京师范大学　/　校心理气象站</span><h2>从活动策划到校园推送</h2>'+
 '<p>户外拓展、心理知识密室逃脱，得先把活动流程排出来。我参与方案设计和现场分工，结束后收集反馈、撰写通讯稿。</p>'+
 '<button data-action="campus" class="line-link">翻阅三篇推送'+icon('zoom')+'</button></div>'+
 '<div class="bulletins"><div class="notices">'+clippings.map(([src,t],i)=>'<button data-issue="'+i+'" aria-label="校园推送 · '+t+'">'+F.printImage(src,t)+'</button>').join('')+'</div>'+
 '<nav class="notice-notes">'+clippings.map(([src,t],i)=>'<button class="plain" data-bulletin="'+i+'"><i>'+F.pad(i+1)+'</i>'+t+'</button>').join('')+'</nav></div>'+
 '<div class="field-notes workshop"><span class="eyebrow">夷陵区青少年成长中心　/　中心助理</span><h2>教师培训与绘本工作坊</h2><p>对接学校，协助全市心理教师培训和“童心童绘”工作坊筹备，担任中小学心理漫画大赛评委。</p></div></div>');
 F.focusPrints(el);
 const stack=$$('.notices button',el),issued=$$('[data-bulletin]',el);
 let k=-1;
 const render=(i,user)=>{
   if(k===i){if(user)F.zoom(clippings,i);return}
   k=i;
   stack.forEach((b,j)=>{
    b.dataset.face=(j-i+3)%3;
    b.setAttribute('aria-pressed',j===i);issued[j].setAttribute('aria-pressed',j===i);
    b.setAttribute('aria-label',(j===i?'放大':'选取')+clippings[j][1])
   });
   if(user)F.query({issue:i+1})
 };
 stack.forEach((b,j)=>{
   b.onclick=issued[j].onclick=()=>render(j,true);
   b.onpointermove=e=>{
     if(j!==k||e.pointerType!=='mouse'||F.quiet())return;
     const rect=b.getBoundingClientRect();
     b.style.setProperty('--read-to',Math.max(0,Math.min(100,(e.clientY-rect.top)/rect.height*120-10))+'%')
   };
   b.onpointerleave=()=>b.style.removeProperty('--read-to');
 });
 el.issuePage=()=>k;
 el.openNews=i=>render(i,false);
 F.routes.activities=()=>{const i=Number(F.params.get('issue'))-1;render([0,1,2].includes(i)?i:Math.max(0,k),false)};
 render(0,false);return el
};
F.notes.emotion=['情绪模型训练与人工评测',
 '<section><h3>语料撰写与标注</h3><p>我参与语料清洗、筛选和词库优化，独立撰写并标注 600 余条情绪文案。标注时要结合表达者的处境，留意一句话里同时出现的几种感受。</p></section>'+
 '<section><h3>人工评测</h3><p>逐条查看模型回复，记录误判情绪、忽略上下文、套用刻板印象等问题。我也参与过 AI 蒸馏难点题的编写。页面里的对话是为演示评测方法另写的例子。</p></section>',
 '腾讯云雀　/　2026.05 — 2026.08'];
F.views.emotion=()=>{
 const el=section('emotion','<div class="review-copy"><div><span class="label">腾讯云雀　/　情绪模型评测</span><h1>情绪语料与模型评测</h1></div><p>我独立撰写并标注 <strong>600 余条</strong>情绪文案，逐条评测模型回复，记录情绪误读和刻板印象。</p>'+note('评测工作')+'</div>'+
 '<div class="proofreading"><span class="eyebrow">评测方法演示　/　另拟例句</span><blockquote><span class="move-away">“他们<em>终于同意</em>我去外地了。</span><br><span class="coming-home">可一看见我妈在帮我收行李，<wbr><span class="keep">我<em>又不想走了</em>。”</span></span></blockquote>'+
 '<div class="response-select">'+tabs(['回复一','回复二'],'data-response',0,'比较两种回复')+
 '<div class="exchange" aria-live="polite"><p class="reply-words"></p><p class="reply-mark"></p></div></div></div>'); const replies=[
 ['“既然家人已经同意，接下来就好好准备吧！”','只读到了家人“同意”，漏掉了看到母亲收行李时的犹豫。直接给出发建议，答偏了。'],
 ['“原本盼着能走，真要收拾行李了，却又舍不得了。”','“终于”和“又”都很重要。前面盼着离开，后面有了不舍，两种感受可以同时存在。']
 ];
 function show(i){
  mark($$('[data-response]',el),i);
  $('.reply-words',el).textContent=replies[i][0];$('.reply-mark',el).textContent=replies[i][1];
  $('.proofreading',el).dataset.response=i;
  $$('.proofreading em',el).forEach((e,n)=>e.setAttribute('aria-pressed',String(n===i)));
  animate($('.reply-words',el),[{opacity:.1,translate:'0 8px'},{opacity:1,translate:'0 0'}])
 }
 const choose=i=>{show(i);F.query({response:i+1})};
 $$('[data-response]',el).forEach((b,i)=>b.onclick=()=>choose(i));
 $$('.proofreading em',el).forEach((b,i)=>{
   b.setAttribute('role','button');b.tabIndex=0;b.setAttribute('aria-label','看看回复怎样处理「'+b.textContent+'」');
   b.onclick=()=>choose(i);b.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();b.click()}}
 });
 el.readReply=i=>{if(+$('.proofreading',el).dataset.response!==i)show(i)};
 F.routes.emotion=()=>{if(F.params.has('response'))show(F.params.get('response')==='2'?1:0)};
 show(0);return el
};
})();
/* A hiring manager can go from the record directly to an example and back. */
(() => {
'use strict';
const F=window.Folio,{$,$$,icon,section,link,animate,esc}=F;
const cv=[
 ['2026','TTC　市场内容与项目协作','参与 AI 人才图鉴的数据整理和图表制作，跟进白皮书发布与衍生选题。设计节日、企业文化和新书宣传物料，剪辑路演视频。',[['图鉴','report'],['推送','editorial'],['海报','posters'],['企业文化','culture'],['新书','book'],['路演','video']]],
 ['2026.05 — 08','腾讯云雀　情绪模型训练员','撰写和标注 600 余条情绪语料，评测模型对情绪的理解。',[['评测方法','emotion']]],
 ['2025.09 — 2026.02','夷陵区青少年成长中心　中心助理','对接学校，协助筹备心理教师专项培训和绘本工作坊。',[['活动组织','activities']]],
 ['2025.09 — 2026.02','宜昌市东湖初中','与苏州实习同属学校心理工作，承担了课程教学、个体辅导和团体活动。',[['课堂试讲','class']]],
 ['2023.02 — 06','苏州市彩香实验中学校','学校心理教师实习。',[]],
 ['2019.09 — 2020.12','校心理气象站　基管部副部长','策划心理活动，协调现场分工，撰写通讯稿。',[['校园材料','activities']]]
];
const links=rows=>rows.map(([title,id])=>'<a href="'+F.url(id)+'">'+title+icon('out')+'</a>').join('');
const education='<div class="schools"><h2>教育经历</h2><p><time>2024.09 — 2027.06（预计）</time><b>江汉大学</b> 应用心理硕士在读</p><p><time>2019.09 — 2023.06</time><b>南京师范大学</b> 应用心理学学士</p></div>';
const basics='<div class="own-practice"><h2>个人创作</h2><p>我独立开发了写作工具「笔搭子」和互动叙事作品「三符契」，也在 B 站做 Dota 2 相关视频，累计播放 45.7 万。</p><nav>'+links([['笔搭子','product'],['三符契','game'],['B 站视频','bili']])+'</nav></div>';
F.views.about=()=>{
 const el=section('about','<div class="biography"><div class="summary"><span class="label">任颢天　/　经历</span><h1>市场内容与项目协作</h1><div class="contact-line">'+F.email()+'</div>'+education+basics+
 '<div class="bio-bottom"><button class="line-link" data-print>打印经历 / 存为 PDF'+icon('out')+'</button>'+link('联系我','contact')+'</div></div>'+
 '<div class="cv-rows"><h2>工作与实践</h2>'+cv.map(([date,title,description,ties],i)=>{
  if(i===4)return '';
  const school=i===3;
  return '<section class="experience-row"><div class="row-top"><time>'+date+'</time><h3>'+title+'</h3></div>'+
  (school?'<div class="row-top"><time>2023.02 — 06</time><h3>苏州市彩香实验中学校</h3></div>':'')+
  '<p>'+(school?'讲授心理课，开展个体辅导和主题团辅，参与心理筛查与家校沟通。':description)+(i?' '+links(ties):'')+'</p>'+(!i?'<nav>'+links(ties)+'</nav>':'')+'</section>'
 }).join('')+'</div></div>');
 $('[data-print]',el).onclick=()=>window.print();
 F.enter.about=()=>$$('.experience-row',el).forEach((r,i)=>animate(r,[{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:535,delay:60+i*70,fill:'backwards'}));
 return el
};
const channels=[
 ['哔哩哔哩','拟态型满足感极意','https://space.bilibili.com/398586729'],
 ['小红书','二十一世纪新锐文盲','https://xiaohongshu.com/user/profile/67c10888000000000d00a9bb'],
 ['网易云音乐','止焰息流','https://music.163.com/song?id=3431087251']
];
F.views.contact=()=>{
 const waves=Array.from({length:42},(_,i)=>{
  const t=i/41,y=128+(t-.5)*120;
  return '<path d="M-10 '+(100+t*164)+' C 187 '+(180-130*t)+' 333 '+(84+t*125)+' 525 152 S 780 '+(250-t*152)+' 970 '+y+' S 1260 '+(67+213*t)+' 1445 '+(240-175*t)+'" style="--stroke-index:'+i+'" vector-effect="non-scaling-stroke" pathLength="1"/>'
 }).join('');
 const el=section('contact','<div class="letter-close"><svg class="closing-waves" preserveAspectRatio="none" viewBox="0 0 1440 320" aria-hidden="true">'+waves+'</svg>'+
 '<a class="fold-mail" href="mailto:rhtpsy@163.com" aria-label="写一封邮件"><svg viewBox="0 0 248 164" aria-hidden="true"><path class="paper-back" d="M3 3h242v158H3z"/><path class="lid" d="M3 3h242L124 98Z"/><g class="stationery"><path d="M24 15h200v110H24z"/><path d="M44 38h74M44 53h149M44 67h126" fill="none" stroke="var(--green)"/></g><path class="paper-front" d="M3 3l121 95L245 3v158H3z"/><path d="M3 161l97-82m145 82-97-82"/></svg></a>'+
 '<div class="address"><h1>联系任颢天</h1>'+F.email()+'<div class="close-tools">'+link('查看经历','about')+'<button class="line-link" data-index>作品索引'+icon('list')+'</button></div></div></div>'+
 '<div class="other-places">'+channels.map(([k,name,u])=>'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer"><span>'+k+'</span><b>'+name+'</b>'+icon('out')+'</a>').join('')+'</div>');
 F.enter.contact=()=>{
  animate($('.fold-mail',el),[{opacity:0,transform:'translate(-70px,-50px) rotate(-20deg)'},{opacity:1,transform:'rotate(-6deg)'}],{duration:980,delay:140,fill:'backwards'});
  animate($('.address',el),[{opacity:0,translate:'0 10%'},{opacity:1,translate:'0 0'}],{duration:670,delay:240,fill:'backwards'})
 };
 return el
};
})();
