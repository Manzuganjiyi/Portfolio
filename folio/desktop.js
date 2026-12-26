/* desktop */
/* Psychology practice. The animal names, drawings and prompts come from the
   original lesson. No student information is stored or displayed. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,dom,esc,section,pad,icon,animate,note}=F;
const {ease,clamp,pct,aim,mark,update}=F.desk;
const {images,slide}=F.classroom;
const animals=[
 ['小羊','爱看书',0,'5.8%','35.4%','27.1%','43.5%'],
 ['兔子','活泼开朗',1,'65.68%','9.2%','31.69%','82.8%'],
 ['小松鼠','喜欢画画',0,'35.75%','35.6%','28.5%','43.55%'],
 ['小鸭','喜欢游泳',0,'66.75%','35.7%','27.76%','43.4%']
];
const from=p=>[0,1,2].includes(+p.get('part'))?+p.get('part'):0;
F.startView.class=p=>from(p)===2?p.get('answer')==='1'?1:.76:from(p)*.4;
const piece=(source,x,y,w,h)=>{
   const k=100/parseFloat(w),v=100/parseFloat(h);
   return '<span class="clipped-source" style="--sx:'+(-parseFloat(x)*k)+'%;--sy:'+(-parseFloat(y)*v)+'%;--sw:'+(k*100)+'%;--sh:'+(v*100)+'%">'+F.printImage(images[source][0])+'</span>'
};
F.views.class=()=>{
 const label=([who,trait,n,x,y,w,h],i)=>'<button class="farm-tag animal-'+i+'" data-animal="'+i+'" data-chase aria-label="选择'+trait+'的'+who+'"><span class="tag-face">'+
   (i===1?piece(n,x,y,w,h):'<i></i>'+piece(n,x,y,w,h)+'<b>'+who+'</b><small>'+trait+'</small>')+'</span></button>';
 const el=section('class','<div class="field-trip">'+
   '<header class="desk-line class-heading"><h1>友谊动物农场</h1><span>同伴交往课　/　课程设计与教学</span>'+note('教案和实习')+'</header>'+
   '<div class="lesson-stage"><div class="name-tags">'+animals.map(label).join('')+'</div>'+
   '<div class="bad-call"><button data-source aria-label="放大友谊黄牌课件">'+F.printImage(images[2][0],'友谊黄牌')+'</button>'+
   '<button data-card aria-label="翻开友谊黄牌，看一种回应"><span>友谊黄牌</span><i>翻面 ↗</i></button></div></div>'+
   '<div class="dialogue"><p></p><blockquote></blockquote></div>'+
   '<nav class="school-strip" aria-label="课堂体验"><div>'+['选动物','介绍接力','友谊黄牌'].map((k,i)=>'<button data-lesson="'+i+'"><i>'+pad(i+1)+'</i>'+k+'</button>').join('')+'</div>'+
   '<button data-original class="desk-link">原课件'+icon('zoom')+'</button></nav></div>');
 const tags=$$('[data-animal]',el),steps=$$('[data-lesson]',el),quote=$('.dialogue blockquote',el),p=$('.dialogue p',el);
 const room=$('.lesson-stage',el),list=$('.name-tags',room),back=$('.bad-call',el),sign=$('[data-card]',el);
 F.focusPrints(el);
 let chosen=2,stage=-1,answer=false,tentative=-1,was=-1;
 const line=i=>(stage===1&&i!==1?'我前面是活泼开朗的兔子，<wbr>':'')+'我是<em>'+animals[i][1]+'的'+animals[i][0]+'</em>。';
 function speak(i=chosen){
   let lead='',said='';
   if(stage===0){
     lead='我请学生先给自己选一张动物身份证。';
     said=i===chosen&&tentative===-1?'在这座农场里，你想做哪种动物？':line(i)
   }else if(stage===1){
     lead=i===1?'第一位同学先说名字和特点，下一位接着介绍。':'接力时，先介绍前一位同学，再说自己。';
     said=line(i)
   }else{
     lead=answer?'试着把自己的感受和希望对方怎么做一起说出来。':'朋友叫了一个你不喜欢的外号，还说了这样一句话。';
     said=answer?'“我不喜欢这个外号。<wbr><em>你可以直接叫我的名字。</em>”':'“他们都这样叫你，<wbr>我为什么不可以？”'
   }
   update(p,lead);
   if(quote.dataset.words!==said){
     quote.dataset.words=said;quote.innerHTML=said;
     quote.getAnimations().forEach(a=>a.cancel());animate(quote,[{opacity:.32,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:390})
   }
 }
 const save=()=>{
   if(F.id!=='class')return;
   F.query({part:stage,animal:chosen,...(answer?{answer:1}:{})})
 };
 const show=(i,replied=false,write=false)=>{
   const prev=stage;
   stage=i;answer=replied&&i===2;tentative=-1;
   el.dataset.lessonStage=stage;
   list.inert=i===2;back.inert=i!==2;
   tags.forEach((b,k)=>{b.setAttribute('aria-pressed',k===chosen&&i===1);b.dataset.order=k===1&&chosen!==1?'first':k===chosen?'now':'out'});
   steps.forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
   el.classList.toggle('explained',answer);sign.setAttribute('aria-pressed',answer);
   sign.setAttribute('aria-label',answer?'重新看对方的说法':'翻开友谊黄牌，看一种回应');
   update($('i',sign),answer?'再看问题 ↺':'试着回应 ↗');
   speak();
   if(write){save();F.coast.setLocal('class',[0,.4,answer?1:.76][i])}
 };
 tags.forEach((b,k)=>{
    b.onclick=()=>{chosen=k;show(1,false,true)};
    const label=()=>{if(stage!==2){tentative=k;speak(k)}};
    b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!F.stage.classList.contains('moving'))label()};
    b.onfocus=()=>b.matches(':focus-visible')&&label();
    b.onpointerleave=b.onblur=()=>{if(tentative===k){tentative=-1;speak()}}
 });
 steps.forEach((b,i)=>b.onclick=()=>show(i,false,true));
 sign.onclick=()=>show(2,!answer,true);
 $$('[data-original],[data-source]',el).forEach(b=>b.onclick=()=>F.zoom(images,stage));
 aim(room,(x,y)=>{mark(room,'--breeze',((x-.5)*2.8).toFixed(2)+'deg')});
 room.onpointerleave=()=>mark(room,'--breeze','0deg');
 F.routes.class=()=>{
    const q=F.params,id=+q.get('animal');
    if(q.has('animal')&&animals[id])chosen=id;
    show(from(q),q.get('answer')==='1')
 };
 el.lessonPage=()=>stage;el.lessonAnimal=()=>animals[chosen][0];el.tryLesson=i=>show(i);
 el.flowAt=(u,o)=>{
    if(!o.hand||o.k!==0)return;
    const i=u<.24?0:u<.65?1:2;
    if(stage!==i||answer!==(u>.92)){show(i,u>.92);save()}
    if(!F.quiet())mark(room,'--peel',String(ease(u,.57,.82)));
 };
 show(0);return el
};
})();
/* Lesson */
/* A single strip of public WeChat press cuttings. Each cutting is long
   and can be read top to bottom in its own aperture, or opened full size. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,section,dom,note,pad,icon,animate}=F;
const {clamp,ease,mark,aim,update,pct}=F.desk;
const cols=F.notices;
const dates=['2020.05.08','2019.09.24','2019.11.13'];
const labels=['诗歌微电影大赛','我想听你说｜我怀念的','心动 Be with you'];
const pullQuotes=[
 ['生活规律被打乱，','你是否焦虑不安？','学校生活的转变，','你是否难以适应？'],
 ['我想听你说，','校园里梧桐叶间闪烁的斑驳阳光','我想听你说，','跑道上大口喘气抬头看到的月亮'],
 ['室内＋室外模式','搭配精心设计的游戏','线索环环相扣','一路推理的魅力']
];
const tops=[.234,.183,.123],sequence=[1,2,0];
const current=p=>clamp(Math.floor(+p.get('issue')||2)-1,0,2);
const position=k=>sequence.indexOf(k)/2;
F.startView.activities=p=>position(current(p));
F.views.activities=()=>{
 const el=section('activities',
   '<div class="campus-desk">'+
   '<header class="desk-line class-heading"><h1>校心理气象站</h1><span>南京师范大学　/　基管部副部长</span>'+note('工作分工')+'</header>'+
   '<div class="responsibilities"><span>南京师范大学</span><p>在南师大，我和同学一起办过户外拓展和心理知识密室逃脱。活动前排流程、分工，结束后收反馈、写通讯稿。</p></div>'+
   '<div class="press-cuttings" aria-label="南师心灵家园公众号推送">'+sequence.map((i,j)=>
     '<button class="tear-off" data-issue="'+i+'" data-chase aria-label="查看'+labels[i]+'"><span class="heading"><time>'+dates[i]+'</time><b>'+labels[i]+'</b>'+icon('zoom')+'</span>'+
     '<span class="scroll-print"><span class="mast-print" style="--point:-'+tops[i]*100+'%">'+F.printImage(cols[i][0],labels[i])+'</span>'+
     '<span class="column-ink">'+pullQuotes[i].map(s=>'<span>'+s+'</span>').join('')+'</span></span></button>').join('')+'</div>'+
   '<div class="later"><div><span>宜昌市　/　中心助理</span><h2>夷陵区青少年成长中心</h2></div>'+
   '<p>我联系各校，协助筹备全市心理教师培训和“童心童绘”绘本工作坊，也担任过中小学心理漫画大赛评委。</p>'+
   '<button data-action="campus" class="desk-link">看三篇原稿 '+icon('zoom')+'</button></div></div>');
 F.focusPrints(el);
 const row=$('.press-cuttings',el),papers=$$('.tear-off',row);
 let active=-1,last=0,aimed=false;
 const pan=(b,u)=>{mark(b,'--step',pct(clamp(u)));mark(b,'--view',clamp(u).toFixed(3))};
 const set=(k,save=false)=>{
    if(active!==k){
      active=k;
      papers.forEach((b,n)=>{
        const index=+b.dataset.issue;
        b.classList.toggle('is-held',index===k);
        b.setAttribute('aria-pressed',index===k);
        b.setAttribute('aria-label',(index===k?'放大':'查看')+labels[index]);
        pan(b,.5)
      });
      el.dataset.paperIndex=position(k)*2;
    }
    if(save&&F.id==='activities')F.query({issue:k+1});
 };
 const moveTo=(b,n)=>{
   if(F.id!=='activities')return;
   set(n,true);F.coast.setLocal('activities',position(n))
 };
 papers.forEach((b,i)=>{
    const clip=$('.scroll-print',b),n=+b.dataset.issue;
    b.onfocus=()=>{if(b.matches(':focus-visible'))moveTo(b,n)};
    b.onclick=()=>active===n||innerWidth>706?F.zoom(cols,n):moveTo(b,n);
    b.onpointerenter=e=>{
      if(e.pointerType!=='mouse'||F.stage.classList.contains('moving')||F.quiet()||innerWidth<706)return;
      aimed=true;set(n);
    };
    aim(clip,(x,y)=>{if(aimed&&active===n)pan(b,ease(y,.07,.93))});
    b.onpointerleave=()=>{aimed=false}
 });
 $('[data-action="campus"]',el).onclick=e=>{e.preventDefault();F.zoom(cols,active)};
 el.issuePage=()=>active;el.openNews=i=>set(i);
 F.routes.activities=()=>set(current(F.params));
 el.flowAt=(u,o)=>{
   if(!o.hand||o.k!==0)return;
   const n=clamp(Math.floor(u*3),0,2),k=sequence[n];
   if(active!==k)set(k,true);
   const delta=u*3-n;
   pan(papers[n],ease(delta,.06,.965));last=u;
 };
 set(1);return el
};
})();
/* Campus publications */
/* A word-level evaluation, using only the two public demonstration replies. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,section,note,animate,pad}=F;
const {aim,clamp,mark,pct,update}=F.desk;
const answer=[
 ['既然家人已经同意，接下来就好好准备吧！','只读第一句，这样回没问题。可对方接着说了“不想走”，再催他准备行李，就没听见他的犹豫。'],
 ['原本盼着能走，真要收拾行李了，却又舍不得了。','他曾经盼着离开，眼下又舍不得。这句回复保留了两种心情，没替他下决定。']
];
const cues=[
 ['终于同意','盼着能走'],
 ['帮我收行李','转折出现在这里'],
 ['又不想走了','临行前的不舍']
];
const words=i=>'<button class="ring-word" data-token="'+i+'" aria-label="批注：'+cues[i][0]+'">'+cues[i][0]+'<svg preserveAspectRatio="none" viewBox="0 0 160 62" fill="none" aria-hidden="true"><path pathLength="1" d="'+[
 'M149 9C108-4 19 3 6 23S21 61 69 59 158 53 157 25Q155 8 100 6',
 'M2 57Q91 49 156 56M29 60Q78 55 138 58',
 'M142 9C122 0 64 0 30 9C-13 20-5 58 52 58C98 62 172 55 156 26Q150 8 77 4'
 ][i]+'"/></svg></button>';
const from=p=>p.get('response')==='2'?1:0;
F.startView.emotion=p=>p.has('word')?clamp((+p.get('word')||0)/2):from(p);
F.views.emotion=()=>{
 const el=section('emotion','<div class="language-desk">'+
   '<header class="desk-line class-heading"><h1>情绪语料与模型评测</h1><span>腾讯云雀　/　2026.05 — 08</span>'+note('评测工作')+'</header>'+
   '<div class="writing-context"><b>600<sup>+</sup></b><span>条情绪文案由我撰写、标注。评测时，我会对照原话检查模型有没有漏读一句、误会一种心情。</span></div>'+
   '<div class="work-on-text">'+
   '<blockquote class="utterance"><span>他们'+words(0)+'我去外地了。</span><span>可一看见我妈'+words(1)+'，</span><span>我'+words(2)+'。</span></blockquote>'+
   '<aside class="margin-response"><div class="reading-head"><i></i><em></em></div><p></p></aside>'+
   '<svg class="annotation-wire" aria-hidden="true" fill="none"><path pathLength="1"></path><circle r="3"></circle></svg></div>'+
   '<div class="notes-in-ink"><div><h2>比较两条回复</h2><span>为演示另写的对话</span></div><div class="response-lines">'+
      answer.map(([str],i)=>'<button data-response="'+i+'"><span>'+['回复一','回复二'][i]+'</span><b>'+str+'</b></button>').join('')+
   '</div></div></div>');
 const row=$('.work-on-text',el),path=$('.annotation-wire path',el),tip=$('.annotation-wire circle',el);
 const replies=$$('[data-response]',el),tokens=$$('[data-token]',el),quote=$('.utterance',el),notes=$('.margin-response',el);
 let n=-1,active=-1;
 function locate(){
    if(!el.isConnected||el.hidden||!tokens[n]||row.clientWidth<630)return;
    const R=row.getBoundingClientRect(),A=tokens[n].getBoundingClientRect(),B=$('.reading-head',row).getBoundingClientRect();
    if(!R.width||!A.width)return;
    const scale=row.clientWidth/R.width;
    const x=(A.right-R.left)*scale,y=(A.top-R.top)*scale+A.height*.09*scale;
    const end=(B.left-R.left)*scale-12,top=(B.top-R.top+B.height*.5)*scale;
    const g=Math.min(70,(end-x)*.34);
    // Run in the leading above the line, never straight through a glyph.
    const margin=quote.clientWidth*.95;
    const bendX=Math.min(end-2,Math.max(x+g,margin));
    const rise=Math.max(7,y-14);
    path.setAttribute('d','M'+x+' '+y+' Q'+(x+8)+' '+(rise-4)+' '+(x+29)+' '+rise+' L'+Math.max(x+29,bendX-13)+' '+rise+' C'+(bendX+32)+' '+rise+' '+(end-39)+' '+top+' '+end+' '+top);
    tip.setAttribute('cx',end);tip.setAttribute('cy',top)
 }
 const pick=(i,write=false)=>{
   if(!cues[i])i=0;
   n=i;active=i?1:0;
   tokens.forEach((b,k)=>b.setAttribute('aria-pressed',k===n));
   replies.forEach((b,k)=>b.setAttribute('aria-pressed',k===active));
   el.dataset.token=i;
   update($('.reading-head i',row),cues[i][0]);update($('.reading-head em',row),cues[i][1]);
   update($('p',notes),i===1?'前面说想去外地，看到母亲收行李才改口。漏掉这一处，就很难解释为什么忽然不想走了。':answer[active][1]);
   locate();
   if(write&&F.id==='emotion')F.query({response:active+1,word:i})
 };
 const markText=(i,isClicked)=>{
    if(i!==n||isClicked){
      pick(i,isClicked);path.getAnimations().forEach(a=>a.cancel());
      animate(path,[{strokeDashoffset:'1'},{strokeDashoffset:'0'}],{duration:610});
      if(isClicked)F.coast.setLocal('emotion',i/2)
    }
 };
 [...tokens,...replies].forEach(b=>{
   const i=b.hasAttribute('data-token')?+b.dataset.token:+b.dataset.response*2;
   b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!F.stage.classList.contains('moving')&&!F.quiet())markText(i,false)};
   b.onfocus=()=>{if(b.matches(':focus-visible'))markText(i,false)};
   b.onclick=()=>markText(i,true)
 });
 new ResizeObserver(locate).observe(row);
  document.fonts.ready.then(locate);
 F.routes.emotion=()=>pick(F.params.has('word')?Number(F.params.get('word')):from(F.params)*2);
 el.flowAt=(u,o)=>{
    if(o.hand&&o.k===0){const i=Math.round(u*2);if(i!==n)pick(i,true)}
    if(o.settled)locate()
 };
 el.readReply=i=>pick(clamp(i,0,1)*2);
 pick(0);return el
};
})();
/* Language annotation */
/* A single, wide work area for both original applications. Their iframes
   stay mounted in the document while the controls move around them. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,dom,icon,animate}=F;
const {mark,update,clamp}=F.desk;
function studio(el){
 const id=el.id,app=$('.real-app',el),main=$('.walk',el);
 const title=$('.title-set h1',el),nav=$('[data-demo]',main).parentElement,buttons=$$('[data-demo]',nav);
 const tools=$('.demo-tools',el),about=$('[data-notes]',el),old=$('.caption',el),hint=$('.next-try',el);
 const strip=dom('header','bench');
 const label=dom('div','studio-label');
 label.append(title);
 const info=dom('span','responsible',id==='product'?'独立开发':'互动叙事');
 label.append(info);
 strip.append(label,nav,tools,about);el.prepend(strip);
 main.remove();old.remove();
 nav.className='workmodes';tools.className='worktips';about.className='desk-link why';
 hint.classList.add('bottom-note');el.classList.add('working-model');
 return {strip,app,nav,tools,about,buttons,hint,prompt:$('p',hint),quick:$('nav',hint)}
}
F.studio=studio;
const place={write:0,read:0,authors:1,share:1};
F.startView.product=p=>place[p.get('mode')]||0;
F.bindings.product=el=>{
 const {app,nav,prompt,tools,strip,buttons}=studio(el);
 const modes=Object.keys(place);
 // A small, original-colour guide in the demo marks the quote and the
 // matching comment together. It does not analyse any visitor's writing.
 let key=-1,doc=null;
 function focus(i,move=false){
   if(!doc||!doc.body||doc.body.classList.contains('show-writers')||el.demoView()!=='read')return;
   const marks=Array.from(doc.querySelectorAll('mark.anno-mark'));
   const notes=Array.from(doc.querySelectorAll('div.cursor-pointer.py-3')).filter(b=>b.querySelector('div.italic'));
   if(!marks.length||!notes.length)return;
   key=i;
   for(const [j,m]of marks.entries()){
      m.classList.toggle('linked-note',j===i);
      notes[j]?.classList.toggle('linked-note',j===i);
   }
   if(i<0||!notes[i])return;
   if(!move)return;
   for(const e of [marks[i],notes[i]]){
      const scroll=e.closest('.overflow-y-auto,.editor-scroll-area');
      if(!scroll)continue;
      const b=scroll.getBoundingClientRect(),r=e.getBoundingClientRect();
      if(r.top<b.top-1||r.bottom>b.bottom+1)scroll.scrollTo({top:scroll.scrollTop+r.top-b.top-scroll.clientHeight*.24,behavior:F.quiet()?'instant':'smooth'})
   }
 }
 el.readyBidazi=frame=>{
   doc=frame.contentDocument;
   if(!doc)return;
   const lines=doc.createElement('style');
   lines.textContent='mark.anno-mark,div.cursor-pointer.py-3{transition:background-color .46s,box-shadow .46s}mark.anno-mark.linked-note{background-color:#dfc3a58f!important;box-shadow:0 1px #ae865b}div.cursor-pointer.py-3.linked-note{background-color:#e7dccd69!important;box-shadow:inset 2px 0 #b79369}';
   doc.head.append(lines);
   const guide=event=>{
      if(F.id!=='product'||el.demoView()!=='read'||F.stage.classList.contains('moving'))return;
      const t=event.target.closest?.('mark.anno-mark,div.cursor-pointer.py-3');
      if(!t)return;
      const list=Array.from(doc.querySelectorAll('div.cursor-pointer.py-3')).filter(b=>b.querySelector('div.italic'));
      const index=t.matches('mark')?+t.dataset.index:list.indexOf(t);
      if(index>=0&&index!==key)focus(index,event.type==='click')
   };
   doc.addEventListener('pointerover',guide);
   doc.addEventListener('click',guide,true);
   const label=()=>{if(!frame.isConnected||frame.contentDocument!==doc)return;if(!!doc.querySelector('mark.anno-mark')){focus(0);return true}};
   if(!label()){
     const observer=new MutationObserver(()=>{if(label())observer.disconnect()});
     observer.observe(doc.body,{subtree:true,childList:true});
     setTimeout(()=>observer.disconnect(),3500)
   }
 };
 el.productStep=mode=>{
   el.dataset.tool=mode;
   const i=modes.indexOf(mode);
   if(i===1){setTimeout(()=>focus(0),330)}
 };
 el.productStep('read');
 const follow=m=>{if(F.id==='product')F.coast.setLocal('product',place[m]||0)};
 buttons.forEach((btn,i)=>btn.addEventListener('click',()=>follow(modes[i])));
 el.addEventListener('click',e=>{if(e.target.closest('[data-go-demo],.demo-reset'))follow(el.demoView())});
 let last=-1;
 el.flowAt=(u,o)=>{
   if(!o.hand||o.k!==0||el.dataset.engaged==='yes'||el.classList.contains('expanded'))return;
   const i=u<.193?0:u<.48?1:u<.79?2:3;
   if(i===last||!['read','authors'].includes(el.demoView()))return;
   last=i;
   const view=i===3?'authors':'read';
   if(view!==el.demoView()){el.tryAuthor(view);F.query({mode:view})}
   if(i<3)focus(i,true)
 };
};
})();
/* Product */
/* The 208-person fan and the seven sample letters use the same engine and
   ids as the original reader and the card backend. No new wish is generated. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,dom,pad,esc,icon,animate,quiet}=F;
const {ease,clamp,mark,update}=F.desk;
const primary='0000018',num=n=>String(n).padStart(7,'0'),digits='一二三四五六七';
const norm=p=>/^\d{7}$/.test(p||'')&&+p>0&&+p<209?p:primary;
const dayPos=n=>n/7;
const day=p=>clamp(Math.round(+p.get('night')||1),1,7);
const arc=p=>p.get('mode')==='letters'?dayPos(day(p)):0;
F.startView.game=arc;
const sigils=[
 'M28 30C11 1 2 24 16 38L32 52 48 38C62 24 52 1 36 30L32 35Z M17 10L47 56',
 'M32 5A27 27 0 1 1 31.99 5M24 24H40V40H24ZM32 10V21M32 43V54M11 32H21M43 32H54',
 'M10 17L20 35 32 9 44 35 54 17 49 49H15ZM15 43H49M17 55H47',
 'M30 5A27 27 0 0 1 31 59M36 10A22 22 0 0 1 36 54M32 11V23L18 36H47L32 49V59',
 'M6 51 30 11 44 49ZM26 44 42 19 56 45ZM26 56H46M32 4V28',
 'M4 32Q32 2 60 32Q32 62 4 32M32 21A11 11 0 1 0 32.01 21M32 8V14M32 49V55',
 'M14 10 50 52M50 11 14 52M13 22 24 12M40 12 51 22M10 37 4 32 10 27M54 27 60 32 54 37',
 'M7 31 32 8 57 31M15 24V52H49V24M23 52V35H41V52',
 'M9 7Q57 32 26 57Q32 24 9 7ZM55 7Q6 32 38 57Q32 24 55 7Z',
 'M32 32C-8-10-2 73 32 32C70-10 68 72 32 32ZM32 8V56',
 'M32 5A21 21 0 1 1 31.9 5ZM32 47V57H45M32 57H19M24 38 43 19M22 28 33 17',
 'M32 52V10M32 36Q3 36 9 13Q29 18 32 36M32 46Q60 44 55 21Q39 25 32 46M20 55H44',
 'M54 40A24 24 0 1 1 39 9M36 31 54 13M45 12H55V23'
];
function seal(i){
 return '<svg viewBox="0 0 72 72" class="seal-ink" fill="none" stroke="currentColor" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round"><circle cx="36" cy="36" r="34" stroke-dasharray="1 4" opacity=".83"/><path transform="translate(4 4)" stroke-width="1.75" d="'+sigils[i%13]+'"/></svg>'
}
const code=c=>[c.domainName,c.targetName,c.sentimentName,c.actionName].filter(Boolean).map(esc).join('<i></i>')+(c.price?'<i></i><span class="debt">代价</span>'+esc(c.price):'');
const sentence=(d,i)=>{
 const ps=d.text.trim().split('\n').filter(Boolean),p=ps[0].startsWith('人群里，有个人和你缠在一处')?ps[1]||ps[0]:ps[0];
 let lines=p.split(/(?<=[。！？])/);
 if(i===0&&lines.length>1&&lines[0].startsWith('你那夜写下的话'))lines=lines.slice(1);
 let s=lines[0]||p;
 if(s.length<30&&lines[1]&&s.length+lines[1].length<=60)s+=lines[1];
 if(s.length>63){const k=Math.max(s.lastIndexOf('，',57),s.lastIndexOf('。',57));if(k>=25)s=s.slice(0,k)+'…'}
 return s
};
F.bindings.game=el=>{
 const {app,strip,nav,prompt,quick,buttons,tools,hint}=F.studio(el);
 const mapButton=dom('button','map-tab','命簿');mapButton.setAttribute('aria-label','打开人物命簿与七夜来信');nav.prepend(mapButton);
 const board=dom('div','fortune-table',
   '<div class="fates"><span>人物命簿</span><div class="house-names"></div><select aria-label="按执念寻找人物"></select><span class="population"></span></div>'+
   '<div class="stage-of-cards">'+
     '<div class="arc-hand" data-interactive><div class="card-fan" aria-label="选择人物"></div></div>'+
     '<article class="loose-letter">'+
       '<header><span class="letter-badge"></span><strong></strong><button class="return-cast">收起信件'+icon('close')+'</button></header>'+
       '<p></p><button class="read-whole desk-link">读这一夜的原信'+icon('arrow')+'</button>'+
     '</article></div>'+
   '<div class="house-control"><button class="previous-person">'+icon('arrow')+'<span></span></button>'+
     '<button class="named-person"><span></span><small>打开人物卡'+icon('out')+'</small></button>'+
     '<button class="next-person"><span></span>'+icon('arrow')+'</button></div>'+
   '<div class="seven-marks" aria-label="七夜来信">'+[...digits].map((ch,i)=>'<button data-inspect="'+(i+1)+'">'+F.nightMark(i+1)+'<span>第'+ch+'夜</span></button>').join('')+'</div>');
 app.after(board);
 const surface=$('.stage-of-cards',board),rack=$('.card-fan',board),rail=$('.arc-hand',board),leaf=$('.loose-letter',board),previous=$('.previous-person',board),following=$('.next-person',board),picked=$('.named-person',board);
 const tabs=$$('[data-inspect]',board),domains=$('.house-names',board),select=$('select',board),meta=$('.population',board);
 const reset=$('.demo-reset',tools),oldReset=reset.onclick,otherRoute=F.routes.game;
 let library,ready=false,visible=true,person=primary,n=0,stories=[],families=[],drag=null,suppress=0,currentKey='';
 const cards=new Map();
 const stamp=c=>c.domain==='void'?'空':c.domain;
 const where=()=>library?.card(person);
 const count=()=>library?.lib.length||208;
 const wrap=index=>(index%count()+count())%count();
 const get=index=>library.lib[wrap(index)];
 const save=()=>{
   if(F.id==='game')F.query({mode:n?'letters':'map',person,...(n?{night:n}:{})})
 };
 const info=()=>{
   update(prompt,n?'第'+digits[n-1]+'夜　/　共七夜':'我把愿望分给 208 个人物来实现。选一个人，读他的七封信。');
   quick.innerHTML=n?'<button class="plain" data-read-letter>查人物关系'+icon('out')+'</button>':'<button class="plain" data-ritual>从许愿开始'+icon('arrow')+'</button>';
   quick.firstChild.onclick=()=>n?open('cards'):open('index')
 };
 const open=(mode,nth)=>{
   if(mode==='cards'||mode==='reader')el.enterCast(mode,person,nth);
   else el.enterCast(mode);
   el.dataset.engaged='yes'
 };
 function shade(){
   board.hidden=!visible;board.inert=!visible;app.hidden=visible;app.inert=visible;
   el.dataset.atlas=visible?'shown':'app';mapButton.setAttribute('aria-pressed',visible);
   if(visible){for(const b of buttons)b.setAttribute('aria-pressed','false');delete el.dataset.engaged;info()}
 }
 el.releaseMap=()=>{
   visible=false;shade();drag=null;rail.classList.remove('scrubbing')
 };
 function cardFor(c){
   const id=c.id;if(cards.has(id))return cards.get(id);
   const i=families.findIndex(q=>q.domain===c.domain);
   const b=dom('button','face-card','<i></i><div class="watermark">'+seal(i)+'</div><b>'+esc(c.arche)+'</b><small>'+String(+id).padStart(3,'0')+'</small>');
   b.dir='ltr';b.dataset.person=id;
   if(c.arche.length>3)b.dataset.length=c.arche.length;
   b.setAttribute('aria-label',c.arche+'，'+(c.domainName||'看破')+'，查看人物');
   b.onclick=e=>{
     if(performance.now()<suppress){e.preventDefault();return}
     if(id===person)open('cards');else choose(id,true)
   };
   b.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
      e.preventDefault();
      const inc=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;
      choose(get(+person-1+inc).id,true);
      cards.get(person)?.focus({preventScroll:true})
   };
   cards.set(id,b);return b
 }
 function fan(offset=0){
   if(!library||board.hidden||!surface.clientWidth)return;
   const w=surface.clientWidth,h=surface.clientHeight,mobile=w<640;
   const height=Math.min(h*(mobile?.78:.84),w*(mobile?.68:.365));
   const width=height*.575;
   const amount=mobile?4:Math.min(11,Math.ceil((w*.54-width*.5)/Math.max(38,width*.25))+2);
   const slot=clamp((w*.52-.46*width)/(amount-1),mobile?29:32,width*.49);
   const now=+person-1;
   const shown=new Set();
   for(let i=-amount;i<=amount;i++){
     const c=get(now+i),b=cardFor(c);
     const dx=i+offset,d=Math.abs(dx),side=Math.sign(dx);
     const q=ease(d,0,1),deep=Math.max(d-1,0);
     const scale=1-q*.17-Math.min(.15,deep*.021);
     const x=w*.5+dx*slot+side*q*(width*.5-slot*.26);
     const y=(h-height)*.39+q*(height*.11)+Math.pow(deep/amount,1.88)*height*.27;
     const tilt=side*(q*3.8+deep*(mobile?6.5:3.1));
     if(!b.parentNode)rack.append(b);
     shown.add(b);
     b.tabIndex=i===0?0:-1;
     b.dataset.position=i===0?'center':i<0?'before':'after';
     b.setAttribute('aria-pressed',i===0);
     b.style.width=width+'px';b.style.height=height+'px';
     b.style.zIndex=String(32-Math.floor(d*2));
     b.style.transform='translate3d('+(x-width/2)+'px,'+y+'px,0) scale('+scale+') rotate('+tilt+'deg)';
     mark(b,'--fade',Math.min(.65,.12*q+deep*.058).toFixed(3))
   }
   for(const child of [...rack.children])if(!shown.has(child))child.remove();
   mark(board,'--wide',w+'px');mark(board,'--tall',height+'px')
 }
 function updateScene(next,flag=false){
    const c=where();if(!c)return;
    const {prev,next:neighbor}=library.neighbors(c);
    const same=currentKey===person;
    if(!same){
       currentKey=person;
       stories=library.days(c).map(sentence);
       update(meta,String(+person).padStart(3,'0')+' / '+count());
       update($('span',previous),prev.arche);previous.setAttribute('aria-label','前因 '+prev.arche);
       update($('span',following),neighbor.arche);following.setAttribute('aria-label','后果 '+neighbor.arche);
       previous.onclick=()=>choose(prev.id,true);following.onclick=()=>choose(neighbor.id,true);
       $('span',picked).innerHTML=code(c)||esc(c.arche);
       picked.setAttribute('aria-label','打开'+c.arche+'的人物卡');
       $$('.domain-key',domains).forEach((b,i)=>b.setAttribute('aria-pressed',families[i].domain===c.domain));
       select.value=c.domain;
       fan()
    }
    if(!same||n!==next||flag){
      n=clamp(next,0,7);
      board.classList.toggle('has-letter',n>0);
      tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===n-1));
      leaf.inert=!n;
      if(n){
        $('.letter-badge',leaf).innerHTML=F.nightMark(n);
        update($('strong',leaf),c.arche+'　/　第'+digits[n-1]+'夜');
        const line=$('p',leaf);update(line,stories[n-1]);
        line.getAnimations().forEach(a=>a.cancel());
        animate(line,[{clipPath:'inset(0 0 86% 0)',opacity:.2,translate:'0 6px'},{clipPath:'inset(0)',opacity:1,translate:'0 0'}],{duration:415})
      }
      info()
    }
 }
 const choose=(id,written,night=0)=>{
    person=norm(id);updateScene(night,true);
    if(written){save();F.coast.setLocal('game',night?dayPos(night):0)}
 };
 const showBoard=(id,night=0,write=false)=>{
    visible=true;person=norm(id);el.clearCast();shade();
    if(library){updateScene(night,true);fan()}
    else n=night;
    if(write){save();F.coast.setLocal('game',night?dayPos(night):0)}
 };
 mapButton.onclick=()=>showBoard(visible?person:el.readCard().id,0,true);
 tabs.forEach((b,i)=>b.onclick=()=>{if(n===i+1)open('reader',n);else choose(person,true,i+1)});
 $('.read-whole',leaf).onclick=()=>open('reader',n);
 $('.return-cast',leaf).onclick=()=>choose(person,true);
 picked.onclick=()=>open('cards');
 reset.onclick=()=>visible?showBoard(primary,0,true):oldReset();
 buttons.forEach((b,i)=>{
    const old=b.onclick;
    b.onclick=()=>{if(visible)open(['index','reader','cards','arg'][i],n||undefined);else old()}
 });
 // A horizontal movement turns the names in the hand. A vertical gesture
 // still belongs to the site's reading path. No extra nested scrollbar.
 rail.addEventListener('pointerdown',e=>{
    if(!library||!e.isPrimary||e.button||n&&surface.clientWidth<675)return;
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,start:+person-1,on:false,unit:clamp(surface.clientWidth/18,36,93)}
 });
 rail.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.on&&Math.abs(dy)>Math.max(7,Math.abs(dx))){drag=null;return}
    if(Math.abs(dx)<7&&!drag.on)return;
    if(!drag.on){rail.setPointerCapture(e.pointerId);rail.classList.add('scrubbing');drag.on=true}
    const shift=-dx/drag.unit,delta=Math.round(shift),index=wrap(drag.start+delta);
    if(person!==get(index).id){person=get(index).id;updateScene(0)}
    fan(delta-shift)
 });
 const release=e=>{
    if(!drag||drag.id!==e.pointerId||e.type==='lostpointercapture'&&e.target!==rail)return;
    const moved=drag.on;drag=null;rail.classList.remove('scrubbing');
    if(moved){suppress=performance.now()+350;fan();save();F.coast.setLocal('game',0)}
 };
 ['pointerup','pointercancel','lostpointercapture'].forEach(k=>rail.addEventListener(k,release));
 new ResizeObserver(()=>fan()).observe(surface);
 F.collection().then(lib=>{
   if(!lib||!lib.lib?.length){
     mapButton.hidden=true;
     if(visible)open('index');
     return
   }
   library=lib;families=lib.lib.filter((c,i,ls)=>!i||ls[i-1].domain!==c.domain);
   families.forEach((c,i)=>{
     const b=dom('button','domain-key',stamp(c));b.title=c.domainName;
     b.setAttribute('aria-label','浏览'+c.domainName+'人物卡');
     b.onclick=()=>choose(c.id,true);domains.append(b);
     const op=dom('option','',esc(c.domainName));op.value=c.domain;select.append(op)
   });
   select.onchange=()=>choose(families.find(c=>c.domain===select.value).id,true);
   ready=true;
   if(visible){updateScene(n,true);fan()}
 });
 el.flowAt=(u,o)=>{
    if(!visible)return;
    if(o.hand&&o.k===0&&ready){
       const a=clamp(Math.round(u*7),0,7);
       if(a!==n){updateScene(a);save()}
       mark(board,'--lifting',ease(u,.02,.31).toFixed(3))
    }
    if(o.settled&&ready&&!rack.children.length)fan()
 };
 F.routes.game=()=>{
    const mode=F.params.get('mode');
    if(!mode||mode==='map'||mode==='letters'){
      showBoard(F.params.get('person')||person,mode==='letters'?day(F.params):0);
      return
    }
    el.releaseMap();otherRoute()
 };
 el.inMap=()=>visible;
 el.samplePerson=()=>({person,n});
 showBoard(primary)
};
})();
/* Fortune table */

/* Records occupy the same space as the paper covers. The dial is usable
   while the file is paused too. No audio starts on scroll or hover. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,dom,icon,esc,pad}=F;
const {clamp,mark,update,aim}=F.desk;
F.bindings.music=el=>{
 const tracks=window.portfolioTracks51;
 if(!tracks?.length||!F.vinyl)return;
 const audio=$('audio',el),pocket=$('.record-pocket',el),disc=$('.record',el),sleeve=$('.music-cover',el);
 const platter=$('.platter',el),wave=$('.wave51',el),progress=$('input',wave),title=$('.player-title51',el);
 const buttons=$$('.playlist51 button',el),art=$('.music-layout',el),stamp=$('.lp-name h1',el);
 el.classList.add('listen');
 stamp.innerHTML='止焰息流<span>四首作品</span>';
 $('.lp-name a',el).innerHTML='网易云音乐'+icon('out');
 const meter=$('p',title);
 const readout=dom('span','tick-time');
 const minsec=t=>Math.floor(t/60)+':'+pad(Math.floor(t%60));
 const surface=dom('div','turntable');
 pocket.before(surface);surface.append(pocket);
 const edge=dom('span','needle','');
 edge.innerHTML='<svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><path d="M83.5 16.5a47.38 47.38 0 0 1 0 67" pathLength="1"/><path class="timestamp" d="M83.5 16.5a47.38 47.38 0 0 1 0 67" pathLength="1"/></svg>';
 disc.append(edge,readout);
 disc.setAttribute('aria-hidden','false');
 disc.tabIndex=0;disc.setAttribute('role','slider');disc.setAttribute('data-interactive','');
 disc.setAttribute('aria-label','转动唱片调整播放位置');disc.setAttribute('aria-valuemin','0');
 const stack=dom('div','collection');
 pocket.prepend(stack);
 const ridge=dom('span','chamfer');sleeve.append(ridge);
 const covers=tracks.map((t,i)=>{
   const b=dom('button','other-side','<img alt="" loading="lazy" draggable="false" src="assets/'+esc(t.cover)+'"><b>'+pad(i+1)+'</b>');
   b.setAttribute('aria-label','选择《'+t.title+'》');
   b.addEventListener('click',()=>el.chooseSide(i,!audio.paused));
   b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!F.stage.classList.contains('moving'))hover(i)});
   b.addEventListener('pointerleave',()=>hover(-1));
   b.addEventListener('focus',e=>{if(e.target.matches(':focus-visible'))hover(i)});b.addEventListener('blur',()=>hover(-1));
   stack.append(b);
   const btn=buttons[i];
   btn.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!F.stage.classList.contains('moving'))hover(i)});
   btn.addEventListener('pointerleave',()=>hover(-1));
   btn.addEventListener('focus',e=>{if(e.target.matches(':focus-visible'))hover(i)});
   btn.addEventListener('blur',()=>hover(-1));
   return b
 });
 const dial=dom('span','scale-guide');
 dial.setAttribute('aria-hidden','true');
 const probe=dom('span','wave-probe');probe.setAttribute('aria-hidden','true');
 wave.append(probe);
 surface.append(dial);
 let active=0,currentAngle=0,nowDrag=null,lift=-1;
 function hover(i){
   if(lift===i)return;
   lift=i;
   covers.forEach((b,j)=>{
     b.classList.toggle('lift',j===i&&j!==active);
     buttons[j].classList.toggle('found',j===i);
   });
   if(i>=0&&i!==active)update(dial,tracks[i].title);
   else update(dial,'');
   mark(pocket,'--opening',i>=0&&i!==active?'1':'0')
 }
 const length=()=>Number.isFinite(audio.duration)?audio.duration:tracks[active].duration;
 const updateTime=()=>{
   const t=nowDrag?.to??audio.currentTime??0;
   mark(edge,'--current',clamp(t/length()).toFixed(5));
   if(!nowDrag)update(readout,'转动定位');
   else update(readout,minsec(t));
   if(disc.getAttribute('aria-valuenow')!==String(Math.floor(t))){
      disc.setAttribute('aria-valuenow',Math.floor(t));disc.setAttribute('aria-valuetext',minsec(t))
   }
 };
 function chooseSide(i){
   active=i;
   update(meter,pad(i+1)+' / '+pad(tracks.length));
   disc.setAttribute('aria-valuemax',Math.round(tracks[i].duration));
   let s=1;
   covers.forEach((b,j)=>{
     const selected=i===j;
     const order=selected?0:s++;
     b.inert=selected;b.setAttribute('aria-hidden',String(selected));
     b.dataset.order=order;mark(b,'--n',order);
     b.style.zIndex=String(5-order);
   });
   hover(-1);updateTime();
   surface.dataset.record=String(i);
 }
 el.setTrack=chooseSide;chooseSide(F.vinyl().index);
 function point(e){
   const b=wave.getBoundingClientRect();
   const ratio=clamp((e.clientX-b.left)/b.width);
   mark(probe,'--point',(ratio*100).toFixed(2)+'%');
   update(probe,minsec(ratio*length()))
 }
 wave.addEventListener('pointermove',point);
 wave.addEventListener('pointerdown',point);
 wave.addEventListener('pointerleave',()=>update(probe,''));
 const seek=t=>{
   if(audio.readyState===0&&audio.preload==='none'){audio.preload='metadata';audio.load()}
   audio.currentTime=clamp(t,0,length());
   progress.value=String(Math.round(audio.currentTime/length()*1000));
   updateTime()
 };
 const angle=e=>Math.atan2(e.clientY-nowDrag.y,e.clientX-nowDrag.x);
 disc.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button||nowDrag)return;
    const b=disc.getBoundingClientRect();
    nowDrag={x:b.x+b.width*.5,y:b.y+b.height*.5,at:audio.currentTime||0,to:audio.currentTime||0,moved:false,turn:0,id:e.pointerId,playing:!audio.paused};
    nowDrag.from=angle(e);
    disc.setPointerCapture(e.pointerId);
    pocket.classList.add('holding');
    e.stopPropagation()
 });
 disc.addEventListener('pointermove',e=>{
   if(!nowDrag||e.pointerId!==nowDrag.id)return;
   const g=nowDrag,a=angle(e),da=a-g.from;
   g.from=a;g.turn+=Math.atan2(Math.sin(da),Math.cos(da));
   if(!g.moved&&Math.abs(g.turn)<.037)return;
   if(!g.moved){audio.pause();g.moved=true}
   // A quarter-turn takes the listener half a minute along the track.
   g.to=clamp(g.at+g.turn*60/Math.PI,0,length());
   platter.style.rotate=(currentAngle+g.turn)+'rad';
   progress.value=String(Math.round(1000*g.to/length()));
   mark($('.player51',el),'--played51',g.to/length()*100+'%');
   update($('.time51 span',el),minsec(g.to));updateTime()
 });
 const release=e=>{
    if(!nowDrag||e.pointerId!==nowDrag.id)return;
    const g=nowDrag;nowDrag=null;pocket.classList.remove('holding');
    if(!g.moved){if(e.type==='pointerup')$('.transport-main51 [data-control=play]',el).click();return}
    currentAngle+=g.turn;seek(e.type==='pointercancel'?g.at:g.to);
    if(g.playing&&F.id==='music')$('.transport-main51 [data-control=play]',el).click()
 };
 ['pointerup','pointercancel','lostpointercapture'].forEach(k=>disc.addEventListener(k,release));
 disc.onkeydown=e=>{
   const offset={ArrowLeft:-5,ArrowRight:5,ArrowDown:-5,ArrowUp:5,Home:-length(),End:length()}[e.key];
   if(offset!=null){e.preventDefault();seek(audio.currentTime+offset)}
   if(e.key==='Enter'||e.key===' '){e.preventDefault();$('.transport-main51 [data-control=play]',el).click()}
 };
 document.addEventListener('sleeve-progress',updateTime);
 audio.addEventListener('loadedmetadata',updateTime);
 aim(sleeve,(x,y)=>{mark(pocket,'--tilt-x',((x-.5)*-4.5)+'deg');mark(pocket,'--tilt-y',((y-.5)*3.75)+'deg')});
 sleeve.addEventListener('pointerleave',()=>{mark(pocket,'--tilt-x','0deg');mark(pocket,'--tilt-y','0deg')});
 el.onShelve=()=>{hover(-1);if(!audio.paused)audio.pause()};
 el.flowAt=(u,o)=>{
   if(audio.preload==='none'&&o.settled)audio.preload='metadata';
   if(!F.quiet())mark(pocket,'--pull',(clamp(1-Math.abs(o.k)*1.4)*(.72+.28*u)).toFixed(3))
 };
 el.approach=(u,k)=>mark(pocket,'--pull',F.quiet()?1:clamp(1-Math.abs(k)*1.4).toFixed(3))
};
})();
/* End of audio chapter */

/* The work a visitor actually picked stays with the folio. Only explicit
   choices in this document count. No form data, persistence or telemetry. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,dom,url,items,esc,leaf}=F;
const map=new Map(),names={
 report:'view sector reason',editorial:'story reason column',posters:'print',culture:'voice split',book:'focus',video:'t',
 bili:'clip sort',mv:'film pair t',film:'t',class:'animal part answer',activities:'issue',emotion:'word response',
 product:'mode',game:'mode person night',music:'track'
};
const state=id=>map.get(id);
const capture=(id,p)=>{
 const params=new URLSearchParams();
 for(const k of names[id].split(' ')){
    const v=p.get(k);
    if(v&&/^[A-Za-z0-9._-]{1,26}$/.test(v))params.set(k,v)
 }
 if(id==='game'&&['wish','arg'].includes(params.get('mode')))return;
 const value=params.toString();
 if(!value)return;
 const item=items.find(i=>i.id===id);
 if(!item)return;
 let label=item.short,src=item.img;
 const val=k=>params.get(k),n=k=>Number(val(k))||0;
 const time=t=>F.pad(Math.floor(t/60))+':'+F.pad(Math.floor(t%60));
 if(id==='report'){
    label=({industry:'各赛道的招聘需求',pay:'年薪分布',city:'九座城市的 AI 企业',move:'跳槽时看重什么'})[val('view')]||label;
    if(val('view')==='move'&&val('reason')&&F.motives[n('reason')])label=F.motives[n('reason')][0]+' '+F.motives[n('reason')][1]+'%';
 }else if(id==='editorial'){
    const k=['mobility','report','astra'].indexOf(val('story'));
    src='assets/articles38/image-'+['00','03','16'][Math.max(k,0)]+'.jpg';
    label=['跳槽专题','白皮书发布','2009 年的一个午后'][Math.max(k,0)]
 }else if(id==='posters'){
    const k=F.prints.indexOf(val('print'));if(k<0)return;
    src=F.studioPrints.art[k][0];label=F.studioPrints.prints[k][2]
 }else if(id==='culture'){
    const k=n('voice')-1;if(!F.studioPrints.voice[k])return;
    src=F.studioPrints.voice[k][0];label=F.studioPrints.checks[k][0]
 }else if(id==='book'){
    label=F.bookProof.zones[n('focus')]?.[0]||label
 }else if(id==='bili'){
    const p=window.publicBili21.find(q=>q.id===val('clip'));
    if(!p)return;
    src=p.image;label=$('#bili .title-credit h2')?.textContent||label
 }else if(id==='mv'&&val('film')==='self'){
    label='Self Control'
 }else if(id==='mv'&&n('pair')){
    const k=n('pair')-1;
    src=F.frameFor('mv',[44,20,32,4][k])||src;
    label='Best to You · '+(['取景框','粉笔画','双人舞','校门'][k]||'MV')
 }else if(id==='video'||id==='film'||id==='mv'){
    const t=n('t'),available={video:[0,5,7,15,23,24,33,36,42],film:[0,20,55,65,90,105,125,160,175,260,270],mv:[0,4,20,28,32,44,56,68,80,100,104,120,136,148,168,184,192,196,200]}[id];
    const nearest=available.filter(k=>F.frameFor(id,k)).reduce((a,b)=>Math.abs(a-t)<Math.abs(b-t)?a:b);
    src=F.frameFor(id,nearest);label=item.short+' · '+time(t)
 }else if(id==='game'){
    const card=$('#game .face-card[data-position="center"] b');
    const day='一二三四五六七'[n('night')-1];
    label=(card?.textContent||'三符契')+(day?' · 第'+day+'夜':'')
 }else if(id==='product'){
    label='笔搭子 · '+($('#product [data-demo][aria-pressed=true]')?.textContent||'原文')
 }else if(id==='music'){
    const t=window.portfolioTracks51[n('track')-1];if(!t)return;
    src='assets/'+t.cover;label=t.title
 }
 const itemAt={id,params,src,label:label.trim(),href:url(id)+'?'+value};
 map.delete(id);map.set(id,itemAt);
 const link=$('[data-tick="'+id+'"]');
 if(link)link.href=itemAt.href
};
F.chosenPrint=state;
const remember=e=>{
 const id=F.id,el=e.target.closest?.('.scene');
 if(!e.isTrusted||!el||el.id!==id||!names[id]||!e.target.closest('button,a,input,select,[role=slider],.arc-hand'))return;
 if(e.target.closest('[data-notes],[data-index],[data-action],a[target],.enlarge,.desk-link[href]'))return;
 setTimeout(()=>{
    if(F.id!==id)return;
    const p=new URLSearchParams(F.params);
    if(id==='music'&&!p.has('track'))p.set('track','1');
    if(id==='posters'){
       const b=e.target.closest('[data-no]');
       if(b&&F.prints[+b.dataset.no])p.set('print',F.prints[+b.dataset.no])
    }
    if(id==='editorial'&&!p.has('story'))p.set('story',el.dataset.story||'mobility');
    capture(id,p)
 },60)
};
F.stage.addEventListener('click',remember);
F.stage.addEventListener('pointerup',e=>{
   if(e.target.closest('.arc-hand,.page-fold,.record'))remember(e)
});
F.stage.addEventListener('change',remember);
document.addEventListener('project-opened',e=>{
   const id=e.detail;
   if(names[id]&&F.params.size&&!history.state?.drift&&!map.has(id)){
      requestAnimationFrame(()=>{if(F.id===id)capture(id,F.params)})
   }
});
function take(id){
 const selected=state(id);if(selected)return selected;
 const info=items.find(t=>t.id===id);
 return {id,href:url(id),src:info.img,label:info.title}
}
function piece(which){
 const a=dom('a','enclosure '+which);
 a.draggable=false;
 a.addEventListener('dragstart',e=>e.preventDefault());
 const heading=$('#contact .address h1');
 const label=()=>{heading.textContent='回到 '+a.dataset.label+' ↗'};
 const reset=()=>{heading.textContent='联系任颢天'};
 a.onpointerenter=e=>{if(e.pointerType==='mouse'&&!F.stage.classList.contains('moving'))label()};
 a.onpointerleave=a.onblur=reset;
 a.onfocus=()=>{if(a.matches(':focus-visible'))label()};
 return a
}
function render(a,entry){
 if(a.getAttribute('href')===entry.href)return;
 a.href=entry.href;a.dataset.label=entry.label.length>22?entry.label.slice(0,21)+'…':entry.label;
 a.dataset.enclosed=entry.id;a.setAttribute('aria-label','回到 '+entry.label);
 const graphic=entry.src?'<img draggable="false" alt="" referrerpolicy="no-referrer" src="'+esc(leaf(entry.src))+'">':'<em>600<sup>+</sup></em>';
 a.innerHTML='<span>'+graphic+'</span>';
 if(entry.id==='game'&&entry.params.get('person')){
    F.collection().then(lib=>{
       if(a.getAttribute('href')!==entry.href||!lib?.card)return;
       const c=lib.card(entry.params.get('person'));if(!c)return;
       const day=Number(entry.params.get('night'));
       const name=c.arche+(day>0&&day<=7?' · 第'+'一二三四五六七'[day-1]+'夜':'');
       a.dataset.label=name;a.setAttribute('aria-label','回到 '+name);
       const badge=dom('span','person-slip',(day>0&&day<=7?F.nightMark(day):'')+'<b>'+esc(c.arche)+'</b><small>'+String(+c.id).padStart(3,'0')+'</small>');
       if(c.arche.length>3)badge.classList.add('long-name');
       a.replaceChildren(badge)
    })
 }
 const img=$('img',a);
 if(img)img.onerror=()=>{img.replaceWith(dom('b','',esc(a.dataset.label)))}
}
F.bindings.contact=el=>{
 const mail=$('.fold-mail',el),holder=dom('div','mail-packet');
 const left=piece('left-sheet'),right=piece('right-sheet');
 mail.before(holder);holder.append(left,mail,right);
 const stamp=()=>Array.from(map.values()).slice(-2).map(p=>p.href).join('|');
 let last;
 function insert(){
    last=stamp();
    const sequence=Array.from(map.keys()).reverse();
    const first=sequence[0]||'report',other=sequence[1]||(first==='report'?'mv':'report');
    render(left,take(other));render(right,take(first));
    $('.address h1',el).textContent='联系任颢天';
 }
 insert();el.approach=()=>{if(!el.hidden&&last!==stamp())insert()};
 document.addEventListener('project-opened',e=>{if(e.detail==='contact')insert()});
};
})();
