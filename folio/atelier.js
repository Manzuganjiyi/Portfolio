/* The two print runs use the same artwork in the panorama, the working
   view and the loupe. Only the selected public design files are served. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,icon,pad,section,note,animate,esc}=F;
const src=name=>'assets/atelier/'+name+'.webp';
const stamp=id=>'TTC　/　'+(id==='posters'?'节日海报':'企业文化')+'设计稿';
const prints=[
 ['moon','中秋','相逢有 AI','月亮只露出两片绿色的交集。我把两个人的相遇改成两支队伍走近，握手的位置刚好落在月光里。'],
 ['way','国庆','向新而行','沿用中秋的两个圆，换成从两侧走来的人。日子藏在圆里，远看是山河，近看是 10·01。'],
 ['axis','国庆','山河正好','把 10·01 留在一轮红日里。中轴线上，路从近处的行人脚下转进城门。'],
 ['join','国庆','同心向前','这一稿让日期占了大半张纸。穿过数字的两条色带在中间握手，和中秋的画面呼应。'],
 ['meet','中秋','月有圆时','早期方案里，一只手伸向另一只由光点组成的手。我试了两句标题，把节日祝语放在月亮上方。']
];
const checks=[
 ['对人的评价','当事人在场，你还会这么说吗？','我给没出场的人留了一把空椅子。标题问的是，在那把椅子上坐着本人时，这句话还能不能当面讲。'],
 ['事实与揣测','这是事实，还是你的揣测？','我把「判断」换成「揣测」。判断可能有证据，而从一次拒绝推断对方没诚意，恰好越过了证据。'],
 ['责任与结果','全过程公开，你的解释站得住吗？','初稿的问题有三行。我把「如果全过程都摆出来」收成「全过程公开」，让画面里的四个步骤接着往下讲。'],
 ['对外表达','这句话，能代表 TTC 吗？','原句问「所有相关的人都在场」时会怎么说，跟第一张太像。最后一张把场景换成对外沟通，点明发言者代表谁。']
];
F.prints=prints.map(d=>d[0]);
F.notes.posters=['相遇的两种画法',
 '<section><h3>从指尖到握手</h3><p>第一稿用人的手和数字化的手，写「月有圆时，人有相逢」。后来我把相遇拉回 TTC 的招聘场景。两边都有人走来，月亮落在候选人和企业握手的地方。</p><button class="proof-sample" data-action="pairMoon"><img src="'+src('meet')+'" alt="手与月亮的中秋稿"><img src="'+src('moon')+'" alt="团队相遇的中秋稿"></button></section>'+
 '<section><h3>让日期成为国庆的主图</h3><p>我把 10·01 拆成圆、留白和一条路，试了三种构图。两圆相交的版本保留了中秋的轮廓，城门版把视线往远处带，握手版让两个颜色直接连在一起。</p><button class="line-link" data-action="national">对照三张国庆稿'+icon('zoom')+'</button></section>'+
 '<section><h3>我负责的部分</h3><p>节日主题、海报文案、AI 辅助画面设计和版式调整。排版时单独处理标题、标志和公众号二维码，给不同画幅留出位置。</p></section>',stamp('posters')];
F.notes.culture=['从一则漫画到四个问题',
 '<section><h3>「拒绝一次机会，就成了没诚意？」</h3><p>我最早用六格漫画讲一个人怎么被误解。候选人只说这次不合适，话传了几手，就成了「没诚意」。</p><button class="proof-sample single" data-action="comic" aria-label="放大六格漫画"><img src="'+src('comic')+'" alt="职业信用六格漫画初稿"></button></section>'+
 '<section><h3>把故事压到一句话</h3><p>竖版海报得让路过的人一眼看懂。我留下一个判断动作，配一张办公场景。照片里的屏幕、椅子、项目进度和会议桌，分别提示这句话发生在什么地方。</p></section>'+
 '<section><h3>四张海报分开问什么</h3><p>第一张谈怎样评价没在场的人，第二张区分事实和揣测，第三张看自己能不能对过程负责，最后一张回到代表公司发言的场合。</p><p>我负责系列构思、文案、AI 辅助画面设计和改稿。</p></section>',stamp('culture')];
const art=prints.map(([k,festival,title])=>[src(k),festival+'海报设计稿　/　'+title]);
const voice=checks.map(([s],i)=>[src('voice-'+(i+1)),'公开可接受　/　'+s]);
const comic=[src('comic'),'企业文化漫画初稿　/　职业信用'];
F.actions.pairMoon=()=>F.zoom([art[4],art[0]]);
F.actions.national=()=>F.zoom(art.slice(1,4));
F.actions.comic=()=>F.zoom([comic]);
const cap=(v,l,h)=>Math.max(l,Math.min(h,v));
F.views.posters=()=>{
 const el=section('posters','<div class="ink-wall"><div class="print-orbit">'+
 prints.map(([k,festival,title],i)=>'<button class="hanging" data-print-no="'+i+'" aria-label="'+festival+' · '+title+'"><img draggable="false" decoding="async" src="'+src(k)+'" srcset="'+F.leaf(src(k))+' 536w, '+src(k)+' 1080w" sizes="(max-width:720px) 59vw, 26vw" alt="'+title+'"><i></i></button>').join('')+
 '</div><div class="print-intro"><span class="label">'+stamp('posters')+'</span><h1>中秋与国庆</h1>'+
 '<div class="impression" aria-live="polite"><div class="print-number"><span></span><i></i><b></b></div><h2></h2><p></p></div>'+
 '<div class="proof-tools"><button class="line-link" data-action="zoomPrint">放大海报'+icon('zoom')+'</button>'+note('两版中秋')+'</div></div>'+
 '<nav class="swatch" aria-label="选择节日设计稿">'+prints.map(([k,festival,title],i)=>'<button aria-label="'+title+'" data-edition="'+i+'">'+pad(i+1)+'</button>').join('')+'</nav></div>');
 const pieces=$$('.hanging',el),labels=$$('[data-edition]',el),copy=$('.impression',el),wrap=$('.print-orbit',el);
 let active=-1,lastW=0,lastH=0,lastX=null;
 const choose=i=>F.coast.selectPrint(i);
 function set(i){
  if(i===active)return;
  const [k,holiday,title,desc]=prints[i];
  $('.print-number span',el).textContent=pad(i+1)+' / '+pad(prints.length);
  $('.print-number b',el).textContent=holiday;
  $('h2',copy).textContent=title;$('p',copy).textContent=desc;
  if(active>=0&&!F.coast?.sweeping()){
   copy.getAnimations().forEach(a=>a.cancel());
   animate(copy,[{opacity:.35,translate:'0 6px'},{}],{duration:240});
  }
  active=i;el.dataset.print=k;
  for(const [j,b] of pieces.entries()){
    b.setAttribute('aria-pressed',j===i);labels[j].setAttribute('aria-pressed',j===i);
    b.setAttribute('aria-label',prints[j][2]+(j===i?'，放大海报':'，移到中央'));
  }
 }
 function pose(x){
  const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;
  if(x===lastX&&lastW===w&&lastH===h)return;
  lastX=x;lastW=w;lastH=h;
  const thin=w<540||innerWidth<820;
  const ph=Math.min(h*(thin?.91:.89),w*(thin?.97:.74));
  const step=Math.min(w*(thin?.494:.31),ph*.71);
  const pivot=w*.5;
  const radius=pieces.length;
  for(const [i,b] of pieces.entries()){
   let d=i-x;if(d< -radius/2)d+=radius;if(d>radius/2)d-=radius;
   const ad=Math.abs(d),r=Math.sign(d);
   const dx=(Math.min(ad,1)*1.01+Math.max(0,ad-1)*.536)*r*step;
   const sh=Math.min(1.8,ad),yaw=-r*Math.min(53,sh*36);
   const sc=1-.34*Math.min(1,ad)-.22*Math.max(0,sh-1);
   const angle=(thin?2.2:3.4)*r*Math.min(1,ad)*Math.sin(ad*1.8);
   const dy=(Math.sin(ad*Math.PI*.78)*.085+(d<0?.018:-.042)*ad)*h;
   const pw=ph*(prints[i][0]==='meet'?2/3:9/16);
   b.style.width=pw+'px';b.style.height=ph+'px';
   b.style.transform='translate3d('+(pivot+dx-pw/2)+'px,'+((h-ph)/2+dy)+'px,0) perspective('+Math.max(800,w*1.3)+'px) rotateZ('+angle+'deg) rotateY('+yaw+'deg) scale('+sc+')';
   b.style.zIndex=String(Math.round(60-20*ad));b.style.opacity=String(cap((2.49-ad)*2.5,0,1));
   b.style.setProperty('--shade',Math.min(.59,.25*ad));b.tabIndex=ad<=1.25?0:-1;
   b.style.pointerEvents=ad<2.26?'':'none'
  }
  set((Math.round(x)%radius+radius)%radius)
 }
 pieces.forEach((b,j)=>b.onclick=()=>j===active?F.zoom(art,j):choose(j));
 labels.forEach((b,j)=>b.onclick=()=>choose(j));
 F.actions.zoomPrint=()=>F.zoom(art,Math.max(0,active));
 el.expose=pose;
 F.routes.posters=()=>{let i=F.prints.indexOf(F.params.get('print'));if(i>=0)pose(i)};
 set(0);return el
};
F.views.culture=()=>{
 const el=section('culture','<div class="proof-press">'+
 '<div class="proof-copy"><span class="label">'+stamp('culture')+'</span><h1>公开可接受</h1><div class="proof-word"><span></span><h2></h2><p></p></div>'+
 '<div class="proof-tools"><button class="plain" data-action="comic">六格漫画初稿'+icon('zoom')+'</button>'+note('改稿记录')+'</div></div>'+
 '<div class="proof-board" data-interactive><div class="rewrite"><img class="later" alt=""><div class="earlier"><img alt=""></div><div class="knife"><i>↔</i></div>'+
 '<input type="range" min="0" max="100" value="48" step="1" aria-label="拖动对照初稿和修改稿"></div>'+
 '<div class="two-proofs"><button data-proof="0">初稿</button><button data-detail>放大对照'+icon('zoom')+'</button><button data-proof="1">修改稿</button></div></div>'+
 '<nav class="wall-strip" aria-label="切换四个工作场景">'+checks.map(([title],i)=>'<button data-voice="'+i+'" aria-label="'+title+'"><img draggable="false" src="'+F.leaf(src('voice-'+(i+1)))+'" alt=""><span>'+pad(i+1)+'　'+title+'</span></button>').join('')+'</nav></div>');
 const range=$('.rewrite input',el),wrap=$('.rewrite',el),choices=$$('[data-voice]',el);
 let picked=-1,adjusted=false;
 function expose(n,user){
   range.value=n;wrap.style.setProperty('--position',n+'%');
   range.setAttribute('aria-valuetext','初稿 '+Math.round(n)+'%，修改稿 '+(100-Math.round(n))+'%');
   if(user)adjusted=true
 }
 function change(i,update){
   if(picked===i)return;
   const [topic,question,body]=checks[i];
   const old=picked;picked=i;adjusted=false;
   const before=$('.earlier img',el),after=$('.later',el);
   before.src=src('draft-'+(i+1));before.alt=topic+'初稿';after.src=voice[i][0];after.alt=question;
   $('.proof-word span',el).textContent=pad(i+1)+'　'+topic;
   $('.proof-word h2',el).innerHTML=question.split('，').map((q,j,all)=>'<span>'+esc(q)+(j<all.length-1?'，':'')+'</span>').join('');$('.proof-word p',el).textContent=body;
   choices.forEach((b,n)=>{b.setAttribute('aria-pressed',n===i)});
   expose(i===1?13:10);
   if(old!==-1){
    animate(wrap,[{opacity:.45,rotate:'-1deg',scale:.974},{}],{duration:320});
    animate($('.proof-word',el),[{opacity:.3,translate:'0 6px'},{}],{duration:260})
   }
   if(update)F.query({voice:i+1});
 }
 choices.forEach((b,i)=>b.onclick=()=>change(i,true));
 const saveComparison=()=>F.query({voice:picked+1,split:+range.value});
 range.oninput=()=>expose(+range.value,true);
 range.onchange=saveComparison;
 $$('[data-proof]',el).forEach(b=>b.onclick=()=>{expose(+b.dataset.proof===1?0:100,true);saveComparison()});
 $('[data-detail]',el).onclick=()=>F.zoom([voice[picked],[src('draft-'+(picked+1)),checks[picked][0]+'　/　初稿'],comic],Number(range.value)>=50?1:0);
 F.routes.culture=()=>{
   const k=Number(F.params.get('voice'))-1,split=Number(F.params.get('split'));
   change(Number.isInteger(k)&&k>=0&&k<4?k:1,false);
   const set=F.params.has('split')&&Number.isFinite(split);
   adjusted=set;expose(set?cap(Math.round(split),0,100):picked===1?13:10,set)
 };
 el.reveal=offset=>{if(!adjusted)expose(Math.round((picked===1?13:10)+cap(offset,-.3,.3)*128))};
 change(1,false);return el
};
})();
