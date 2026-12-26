/* Practical reading surfaces. The original routes & data are the source of
   truth -- in particular the report row and the figure cited in the article. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,dom,pad,esc,icon,quiet,animate}=F;
F.startView={};F.bindings={};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=(v,a=0,b=1)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const pct=v=>(v*100).toFixed(3)+'%';
const aim=(el,fn)=>{
 let raf=0,event;
 el.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||quiet()||el.closest('[inert]')||F.stage.classList.contains('moving'))return;
    event=e;if(!raf)raf=requestAnimationFrame(()=>{
      raf=0;const r=el.getBoundingClientRect();
      if(r.width&&r.height&&el.matches(':hover'))fn(clamp((event.clientX-r.left)/r.width),clamp((event.clientY-r.top)/r.height),event);
    })
 })
};
const update=(el,str)=>{if(el.textContent!==str)el.textContent=str};
const mark=(el,k,v)=>{if(el.style.getPropertyValue(k)!==String(v))el.style.setProperty(k,v)};
function roll(el,items,duration=430){
 if(!items?.length||quiet())return;
 const positions=items.map(t=>t.getBoundingClientRect());
 return ()=>items.forEach((e,i)=>{
   const now=e.getBoundingClientRect(),last=positions[i],dy=last.top-now.top,dx=last.left-now.left;
   if(Math.abs(dy)+Math.abs(dx)>.5)animate(e,[{translate:dx+'px '+dy+'px'},{translate:'0px 0px'}],{duration})
 })
}
F.desk={clamp,mix,ease,pct,aim,update,mark,roll};
function migrate(){
 const hash=location.hash,p=new URLSearchParams(hash.split('?')[1]);if(!p.has('spread'))return;
 const id=p.get('spread'),k=clamp(+p.get('at')/1000);
 p.delete('spread');p.delete('at');
 let route=hash.split('?')[0];
 const to=(id,args={})=>{route='#project/'+id;for(const key of [...p.keys()])p.delete(key);for(const [key,val] of Object.entries(args))p.set(key,val)};
 const person=p.get('person')||'0000018';
 switch(id){
   case'report': to(k<.54?'report':'editorial',k<.54?{view:'move',reason:p.get('reason')||0}:{reason:p.get('reason')||0});break;
   case'editorial': if(k>.42)to('posters',{print:'meet'});else to('editorial',{story:'mobility'});break;
   case'posters': to('culture',k<.48?{voice:2,comic:1}:{voice:2,split:50});break;
   case'culture': if(k<.36)to('culture',{voice:4});else to('book');break;
   case'book': if(k<.42)to('book',{format:2});else to('video',{t:23});break;
   case'video': if(k<.51)to('video',{t:31});else to('bili',{clip:'BV1CK421h7iW'});break;
   case'bili': if(k<.49)to('bili',{clip:'BV16t421K7ZB',metric:'coins'});else to('mv',{t:24});break;
   case'mv': if(k<.58)to('mv',{t:Math.round(24+184*ease(k,.19,.48))});else to('film',{t:80});break;
   case'film': if(k<.5)to('film',{t:120});else to('class',{part:0});break;
   case'class': if(k<.54)to('class',{part:k<.4?1:2});else to('activities',{issue:2});break;
   case'activities': if(k<.4)to('activities',{issue:2});else to('emotion',{response:k<.6?1:2});break;
   case'emotion': if(k<.4)to('emotion',{response:2});else to('product',{mode:'read'});break;
   case'product': if(k<.5)to('product',{mode:'authors'});else to('game',{mode:'map',person});break;
   case'game': if(k<.545)to('game',{mode:'letters',person,night:clamp(Math.round((k-.13)*18)+1,1,7)});else to('music');break;
 }
 history.replaceState({folio:route.split('/').at(-1)},'',route+(p.size?'?'+p:''))
}
migrate();window.addEventListener('hashchange',migrate);
F.startView.report=p=>({industry:0,pay:.32,city:.58,move:1}[p.get('view')]||0);
F.bindings.report=el=>{
 const chart=$('.plot-field',el),original=$('.plate-nav [data-action]',el),intro=$('.caption p',el),head=$('.title-set h1',el),reading=$('.reading-line',el);
 const next=$('.reading-line a',el),contents=$$('.plate-nav [data-figure]',el),note=$('[data-notes]',el);
 const book=dom('div','open-edition',
   '<div class="leaf-stack" aria-hidden="true"></div>'+
   '<section class="paper page-recto"><div class="running"><b>TTC</b><span>AI 人才研究院</span><i>2026</i></div>'+
    '<h1 id="edition-name">AI 人才市场图鉴</h1>'+
    '<div class="city-sky"><img alt="" src="assets/ttc-chapter.webp"></div>'+
    '<div class="contents-title">选读</div><nav class="chapter-index" aria-label="图鉴选读"></nav>'+
    '<div class="colophon"></div></section>'+
    '<section class="paper page-verso"><header class="running"><span class="folio-topic"></span><span class="leaf-link"></span></header>'+
    '<h2></h2><div class="live-figure"></div><div class="reading-foot"></div><button class="page-fold" aria-label="翻页"></button></section>'+
    '<i class="sewn" aria-hidden="true"></i>');
 const label=['企业与职位','不同学历的年薪','九座城市的 AI 企业','为什么跳槽'];
 const descriptions=['招聘结构','薪资分位','九城研究','跳槽动机'],numbers=['07','22','附','26'];
 const topics=['图鉴第 7 页','图鉴第 22 页','产业地图研究稿','图鉴第 26 页'];
 const titles=['各赛道的招聘需求','年薪分布','九座城市，158 家企业','跳槽时看重什么？'];
 const refs=['企业占比和职位占比各按 100% 计。','图鉴第三章　/　年薪分位数','样本内按主要业务归类。','图 4.2　/　多选题，各项独立计算。'];
 const notes=['我参与了封面和内页排版，主要跟进前两章的数据核对和图表修改。','右页把三个学历放在同一条纵线上，可以逐档比较年薪。','我逐家核对企业的产品、总部和研发基地，再给地图写图签。','这张图后来用在了 11 月 13 日的公众号推送里。'];
 const folio=$('.chapter-index',book),page=$('.page-verso',book),side=$('.page-recto',book);
 const toIndex=()=>Math.max(0,['industry','pay','city','move'].indexOf(el.dataset.chart));
 const quick=dom('nav','pocket-index');quick.setAttribute('aria-label','翻阅图鉴');
 const pick=n=>{if(n===toIndex())return;contents[n].click()};
 let pageNo=-1,lastTurn=false,drag=null;
 const rightFold=$('.page-fold',page),leftFold=dom('button','page-fold previous-fold');
 leftFold.hidden=true;book.append(leftFold);
 const drawer=dom('div','edition-handle');
 drawer.append(note);note.firstChild.textContent='我的分工';
 const photo=$('.city-sky',book);
 const windowOnPage=dom('button','source-line','<img alt="">');
 windowOnPage.setAttribute('aria-label','放大当前数据所在的原图');
 windowOnPage.inert=true;photo.append(windowOnPage);
 const bands=[[.207,.289,.37,.452,.532],[.489,.447,.386,.32,.266],[],[.05492,.06237,.0699,.07734,.08479,.09232,.09977,.1072]];
 function offRow(){windowOnPage.classList.remove('attached');windowOnPage.inert=true}
 function verifyPoint(e){
   const b=e.target.closest('[data-point]');if(!b||pageNo===2||!bands[pageNo]||F.stage.classList.contains('moving')||side.offsetWidth===0)return;
   if(pageNo===3&&F.reasonLocked&&e.type==='pointerover'&&+b.dataset.point!==F.moveReason)return;
   const raw=['assets/ttc-data.webp','assets/ttc-numbers.webp','','assets/articles38/image-02.jpg'][pageNo];
   if(windowOnPage.dataset.printing!==String(pageNo)){
      windowOnPage.dataset.printing=String(pageNo);
      $('img',windowOnPage).src=raw
   }
   $('img',windowOnPage).alt='原图 · '+(b.getAttribute('aria-label')||b.innerText.replaceAll('\n',' '));
   mark(windowOnPage,'--position',pct(-bands[pageNo][+b.dataset.point]));
   windowOnPage.inert=false;windowOnPage.classList.add('attached')
 }
 chart.addEventListener('pointerover',verifyPoint);
 chart.addEventListener('focusin',verifyPoint);
 chart.addEventListener('click',verifyPoint);
 windowOnPage.onclick=()=>original.click();
 book.addEventListener('pointerleave',offRow);
 photo.addEventListener('focusout',offRow);
 const cover=dom('button','original-atlas','翻阅原页 '+icon('zoom'));
 cover.dataset.action='spread';cover.dataset.page=0;drawer.append(cover);
 const link=dom('a','edition-link','读公众号 '+icon('arrow'));link.href='#project/editorial';drawer.append(link);
 const escNow=()=>{
    if(drag?.moved){
       const prev=drag.from;drag=null;
       el.turnPage(prev);align()
    }
    const tmp=$('.turning',book);
    if(tmp){tmp.getAnimations({subtree:true}).forEach(a=>a.cancel());tmp.remove()}
 };
 function turning(newIndex,apply,heldByHand=false){
    escNow();
    if(quiet()||!el.isConnected||el.hidden||el.inert||pageNo<0||newIndex===pageNo){apply();return}
    const forward=newIndex>pageNo,onePage=!side.offsetWidth;
    const turn=dom('div','turning');
    turn.setAttribute('aria-hidden','true');turn.inert=true;
    function copy(source){
      const node=source.cloneNode(true);
      for(const child of [node,...$$('[id]',node)])child.removeAttribute('id');
      node.classList.add('ghost-page');return node
    }
    const front=copy(forward||onePage?page:side);
    const held=onePage?null:copy(forward?side:page);
    apply();
    if(held)turn.append(held);
    turn.append(front);
    const reverse=onePage?null:copy(forward?side:page);
    if(reverse)turn.append(reverse);
    book.append(turn);
    const settings={duration:onePage?326:lastTurn?430:534,easing:heldByHand?'linear':'cubic-bezier(.33,.04,.18,1)',fill:'both'};
    const end=forward?-180:180;
    const face=(n,start,finish,a,b)=>{
       const at=(angle,light)=>({transform:'rotateY('+angle+'deg)',filter:'brightness('+light+')'});
       return n.animate([at(start,a),at((start+finish)*.5,.87),at(finish,b)],settings)
    };
    if(onePage&&!forward)front.style.transformOrigin='right center';
    const a=face(front,0,onePage?end*.54:end,1,.93);
    const surfaces=[a];
    if(reverse)surfaces.push(face(reverse,-end,0,.95,1));
    a.onfinish=a.oncancel=()=>turn.remove();
    if(heldByHand){
       surfaces.forEach(m=>{m.pause();m.currentTime=0});
       return {
         to(fraction){surfaces.forEach(m=>m.currentTime=fraction*settings.duration)},
         drop(accept){surfaces.forEach(m=>{m.playbackRate=accept?1.28:-1.7;m.play()})}
       }
    }
 }
 const holder=$('.colophon',book);
 const printNote=dom('p','pen-note');holder.prepend(printNote);
 const cap=dom('span','margin-number');
 holder.append(cap);
 const frame=$('.live-figure',book),gutter=$('.running .leaf-link',page);
 gutter.append(original);
 $('#edition-name',book).style.cursor='pointer';
 $('#edition-name',book).onclick=()=>cover.click();
 const quickBtns=contents.map((b,i)=>{
   const btn=dom('button','',descriptions[i]);btn.onclick=()=>pick(i);quick.append(btn);
   b.innerHTML='<span>'+label[i]+'</span><i></i><b>'+numbers[i]+'</b>';
   b.setAttribute('aria-label',descriptions[i]);
   const old=b.onclick;
   b.onclick=()=>{
      if(pageNo===i)return;
      turning(i,()=>{old();align()});
      if(!lastTurn)F.coast.setLocal('report',[0,.32,.58,1][i]);
   };
   folio.append(b);return btn
 });
 frame.append(chart);
 $('.reading-foot',page).append(reading);
 next.classList.add('to-editorial');
 const store=dom('div','source-cabinet');store.hidden=true;
 for(const c of [...el.children])store.append(c);
 const wrap=dom('div','edition-holder');wrap.append(book,quick,drawer);
 el.append(store,wrap);el.setAttribute('aria-labelledby','edition-name');
 const onward=()=>{
   link.href=pageNo<2?'#project/editorial?story=report&column='+(pageNo===1?3:0):next.getAttribute('href');
   link.innerHTML=['读行业篇','读薪酬篇','读公众号','读跳槽专题'][pageNo]+icon('arrow')
 };
 function align(){
    const index=toIndex();if(index!==pageNo){
     pageNo=index;offRow();
     quickBtns.forEach((b,j)=>b.setAttribute('aria-pressed',String(index===j)));
     update($('.folio-topic',page),(el.clientWidth<726?'AI 人才市场图鉴　':'')+topics[index]);
     update($('h2',page),titles[index]);
     update(cap,numbers[index]);update(printNote,notes[index]);
     book.dataset.chartType=index;
     leftFold.hidden=index===0&&!drag;leftFold.ariaLabel='上一页，'+(descriptions[index-1]||'');
     rightFold.ariaLabel=index===3?'读公众号跳槽专题':'下一页，'+descriptions[index+1];
     contents.forEach((b,j)=>b.setAttribute('aria-pressed',String(index===j)));
    }
    update($('.full-source',reading),refs[index]);onward()
 }
 const route=F.routes.report;F.routes.report=()=>{route();align()};
 const ready=el.readyPlot;el.readyPlot=()=>{ready();align()};
 new MutationObserver(onward).observe(next,{attributes:true,attributeFilter:['href']});
 let at=-1;
 const retain=index=>{
   if(F.id!=='report')return;
   const params={view:['industry','pay','city','move'][index]};
   if(index===3&&F.reasonLocked)params.reason=F.moveReason;
   if(index===2){const sector=$('select',chart)?.value;if(+sector>0)params.sector=sector}
   F.query(params)
 };
 const automatic=index=>{
   if(index===pageNo||index<0)return;
   lastTurn=true;
   turning(index,()=>{el.turnPage(index);align()});
   retain(index);lastTurn=false
 };
  el.flowAt=(u,o)=>{
   if(drag?.moved)escNow();
   if(!o.hand){at=u;return}
   if(Math.abs(u-at)<.00005&&o.k!==0)return;
   at=u;
   if(o.k<0||u>.80)automatic(3);
   else if(u<.15)automatic(0);
   else if(u>.22&&u<.431)automatic(1);
   else if(u>.48&&u<.745)automatic(2);
   mark(book,'--age',u.toFixed(3))
  };
 el.onShelve=()=>{escNow();drag=null;offRow()};
 aim(book,(x,y)=>{
   mark(book,'--corner',String(Math.max(0,(x+y-1.79)*4)));
   mark(book,'--paper-shift',pct(x))
 });
 book.onpointerleave=()=>mark(book,'--corner','0');
 // A hand can turn the actual sheet by its dog-ear. The route changes
 // only when the turn is accepted. A short pull reveals the next page
 // underneath and leaves the current data selection untouched.
 function bindFold(b,dir){
   let suppress=false;
   b.setAttribute('data-interactive','');b.setAttribute('data-keep-wheel','');
   b.onclick=e=>{
      if(suppress&&e.detail){e.preventDefault();return}
      if(dir===1&&pageNo===3)link.click();else if(pageNo+dir>=0)pick(pageNo+dir)
   };
   b.onpointerdown=e=>{
      suppress=false;
      if(!e.isPrimary||e.button||quiet()||F.id!=='report'||pageNo+dir<0||pageNo+dir>3||F.stage.classList.contains('moving'))return;
      escNow();
      drag={pid:e.pointerId,x:e.clientX,from:pageNo,to:pageNo+dir,width:page.offsetWidth,progress:0};
      b.setPointerCapture(e.pointerId)
   };
   b.onpointermove=e=>{
      const v=drag;if(!v||v.pid!==e.pointerId)return;
      const diff=dir*(v.x-e.clientX);
      if(!v.moved&&diff<6)return;
      if(!v.moved){
         v.leaf=turning(v.to,()=>{el.turnPage(v.to);align()},true);
         if(!v.leaf){drag=null;return}
         v.moved=true;suppress=true;
      }
      const p=clamp(diff/v.width,0,.988);
      v.progress=p;v.leaf.to(p)
   };
   const letGo=e=>{
      const v=drag;if(!v||e.pointerId!==v.pid)return;
      drag=null;
      if(!v.moved)return;
      const proceed=e.type==='pointerup'&&v.progress>=.24;
      const i=proceed?v.to:v.from;
      leftFold.hidden=i===0;
      if(!proceed){el.turnPage(i);align()}
      v.leaf.drop(proceed);
      if(proceed){retain(i);F.coast.setLocal('report',[0,.32,.58,1][i])}
   };
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=letGo;
 }
 bindFold(leftFold,-1);bindFold(rightFold,1);
};
})();
/* Treat the headline, its working material and the published copy as
   one expandable story. The byline still belongs to TTC. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,dom,icon,esc,section,note,pad,animate}=F;
const {clamp,aim,mark,update}=F.desk;
const where=p=>Math.max(0,F.newsCopies.findIndex(s=>s.id===(p.get('article')||p.get('story'))));
F.startView.editorial=p=>where(p)/2;
F.views.editorial=()=>{
 const titles=['AI 人才跳槽，<br>看重的都是什么？','《AI 人才市场图鉴》<br>行业白皮书正式发布','你醒啦，现在是<br>2009 年的一个午后'];
 const content=[
   '<p>想换赛道的人比看重薪资的人多 1.7 个百分点。图鉴发布三天后，我们把第四章这张图单独写成了一篇推送。</p>'+
   '<a class="source-point" href="#project/report?view=move"><b></b><span></span>'+icon('arrow')+'</a>',
   '<p>AI 行业里，哪类岗位招人最多？发布稿里，我们按行业、职能、学历、收入分了四段，求职者可以从自己关心的问题读起。</p><nav class="cutouts">'+['行业','职能','学历','收入'].map((s,i)=>'<button data-clipping="'+i+'">'+s+icon('zoom')+'</button>').join('')+'</nav>',
   '<p>电脑刚开机，QQ 还挂在右下角，《植物大战僵尸》占满了屏幕。向日葵吐出一颗阳光，豌豆射手朝着右边，僵尸慢吞吞地走进草坪。</p><p class="mini-credit">GPT-6 Astra　·　开篇节选</p>'
 ];
 const credit=['白皮书第四章','图鉴发布','技术选题'];
 const srcs=['image-00','image-03','image-16'];
 const full=i=>'assets/articles38/image-'+pad(i)+'.jpg';
 const archive=F.newsCopies;
 const insert=(n,s)=>'<button data-action="readArticle" data-id="'+s.id+'" class="drop-print" aria-label="阅读'+esc(s.title)+'">'+F.printImage('assets/articles38/'+srcs[n]+'.jpg')+'</button>';
 const inspect=[
   '<button class="bar-proof" data-action="motiveProof" aria-label="放大文中的原图"><span><img decoding="async" src="'+full(2)+'" alt="图 4.2　跳槽动机排序"><i></i></span><small>图鉴第 26 页　图 4.2 '+icon('zoom')+'</small></button>',
   '<button class="clipping-preview" data-clue aria-label="翻阅文章配图">'+F.printImage(full(4))+'</button>',
   '<button class="game-proof" data-action="readArticle" data-id="astra" aria-label="展开 GPT-6 Astra 稿件">'+F.printImage(full(17))+'</button>'
 ];
 const issue=(s,i)=>'<article class="news-fold" data-row="'+i+'"><h2><button data-press="'+s.id+'" aria-expanded="false"><time>'+s.date+'</time><span class="press-title">'+titles[i]+'</span><span class="column-name">'+credit[i]+'</span><i class="paper-plus">'+icon('more')+'</i></button></h2>'+
   '<div class="unroll"><div class="story-cut">'+insert(i,s)+'<div class="press-copy">'+content[i]+'<div class="in-print"><button data-action="readArticle" class="desk-link" data-id="'+s.id+'">读全文'+icon('arrow')+'</button><a class="desk-link" target="_blank" rel="noopener noreferrer" href="'+esc(s.url)+'">微信原文'+icon('out')+'</a></div></div>'+inspect[i]+'</div></div></article>';
 const el=section('editorial','<div class="news-bed"><header class="desk-line press-top"><h1 id="news-name">TTC <i>/</i> 公众号</h1><div>选题、撰稿与发布</div>'+note('选题与改稿')+'</header>'+
   '<div class="press-issues">'+archive.map(issue).join('')+'</div>'+
   '<div class="desk-line press-end"><button class="desk-link" data-action="jev"><span>写作样稿</span> Jev '+icon('arrow')+'</button><button class="desk-link" data-action="pitch">11.27 选题单'+icon('more')+'</button></div></div>');
 F.focusPrints(el);
 const rows=$$('.news-fold',el),point=$('.source-point',el),figure=$('.bar-proof',el),choices=$$('[data-press]',el);
 const locations=[0,.47,1];let story=-1,focus=0,previous=-1;
 const set=(i,write)=>{
   const next=clamp(Math.round(i),0,2);
   if(next===story)return;
   const from=story;story=next;el.dataset.story=archive[story].id;
   rows.forEach((r,n)=>{
     const visible=n===story;
     r.classList.toggle('opened',visible);
     $('.unroll',r).inert=!visible;
     const button=choices[n];button.setAttribute('aria-expanded',String(visible));
      $('.paper-plus',button).innerHTML=icon(visible?'arrow':'more');
     button.setAttribute('aria-label',(visible?'读全文　':'展开　')+archive[n].title)
   });
   if(from>=0&&write&&F.id==='editorial')F.query(story===0?{story:archive[story].id,reason:focus}:{story:archive[story].id})
 };
 choices.forEach((b,i)=>b.onclick=()=>{
   if(story===i){F.readFeature(archive[i].id);return}
   set(i,true);F.coast.setLocal('editorial',locations[i])
 });
 const pressNav=$$('.cutouts button',el),clip=$('[data-clue]',el);
 const snaps=['行业需求','职能方向','教育背景','薪酬水平'].map((t,i)=>[full(i+4),'白皮书发布稿　/　'+t]);
 let cut=0;
 function show(i){
   if(cut!==i){F.focusPrint($('img',clip),snaps[i][0]);animate($('img',clip),[{opacity:.3,translate:'0 5%'},{opacity:1,translate:'0 0'}])}
   cut=i;pressNav.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 }
 show(0);
  givePrint(clip);
  function givePrint(button){
    const sheet=$('img',button);
    aim(button,(x,y,e)=>{
      if(e.buttons||button.closest('[inert]'))return;
      const h=sheet.naturalHeight*button.clientWidth/Math.max(1,sheet.naturalWidth);
      if(h<button.clientHeight+5)return;
      const p=F.desk.ease(y,.09,.91);
      mark(sheet,'--reading-line',F.desk.pct(p));
      button.classList.add('in-hand')
    });
    button.addEventListener('pointerleave',()=>button.classList.remove('in-hand'))
  }
  $$('.drop-print',el).forEach(givePrint);
  figure.removeAttribute('data-action');figure.setAttribute('aria-label','在跳槽专题原文中定位这个数字');
  figure.onclick=()=>{F.readFeature('mobility');F.toPrint?.(1,true)};
  clip.onclick=()=>{F.readFeature('report');F.toPrint?.(cut+1,true)};
 pressNav.forEach((b,i)=>{
    b.onpointerenter=e=>{if(e.pointerType==='mouse')show(i)};
    b.onfocus=()=>show(i);b.onclick=()=>{show(i);clip.click()}
 });
 F.linkFinding=(i,source=false)=>{
   if(!F.motives[i])i=0;
   const [label,p]=F.motives[i];focus=i;
   if(source)F.moveReason=i;
   update($('b',point),p.toFixed(1)+'%');
   update($('span',point),'提到'+label);
   point.href='#project/report?view=move&reason='+focus;
   point.setAttribute('aria-label','回到图鉴核对'+label+'的提及率 '+p.toFixed(1)+'%');
   mark(figure,'--selected',String(i));
 };
 aim($('span',figure),(x,y)=>{
   const i=clamp(Math.floor((y-.19)/.0912),0,7);if(focus!==i)F.linkFinding(i,true)
 });
 figure.onkeydown=e=>{
   if(!['ArrowDown','ArrowUp'].includes(e.key))return;
   e.preventDefault();F.linkFinding((focus+(e.key==='ArrowUp'?7:1))%8,true)
 };
 F.linkFinding(F.moveReason);
 F.routes.editorial=()=>{
   const p=F.params,idx=Number(p.get('reason')??F.moveReason);
   F.linkFinding(Number.isInteger(idx)?idx:0,true);
   const which=where(p);set(which,false);
   if(which===1)show(clamp(parseInt(p.get('column'),10)||0,0,3));
   const s=archive.find(s=>s.id===p.get('article'));
   if(s&&!p.has('notes'))F.readFeature(s.id)
 };
 el.flowAt=(u,o)=>{
   if(o.hand&&u!==previous&&o.k===0){
     if(u>.79)set(2,true);
     else if(u<.16)set(0,true);
     else if(u>.28&&u<.72)set(1,true)
   }
   previous=u;
   if(o.hand&&story===1&&u>=.35&&u<.75)show(clamp(Math.floor((u-.35)*10),0,3))
 };
 el.approach=(_,k)=>{if(k>0)F.linkFinding(F.moveReason)};
 set(0,false);return el
};
})();

/* The portfolio cover is also a small working proof. The two inserts
   point at the original project; the strip runs through the user's film. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,dom,icon,quiet,pad}=F;
const {clamp,mark}=F.desk;
const page=$('#home'),book=$('.floating-object',page);
const frames=[44,120,20,192,32,196,4,200];
function negative(){
 return '<span class="perforated"><i></i><span class="samples">'+frames.map(t=>'<span><img src="'+F.frameFor('mv',t)+'" fetchpriority="low" draggable="false" alt=""></span>').join('')+'</span><i></i></span>'
}
F.negative=negative;
F.bindings.home=()=>{
 const shoot=dom('a','cover-insert insert-film',negative());
 shoot.href=F.url('mv');shoot.setAttribute('aria-label','对照 Best to You 里的两个镜头');shoot.draggable=false;
 const moon=dom('a','cover-insert insert-moon','<img src="'+F.studioPrints.art[0][0]+'" alt="">');
 moon.href=F.url('posters');moon.setAttribute('aria-label','看 TTC 节日海报');moon.draggable=false;
 const moonArt=$('img',moon);moonArt.setAttribute('fetchpriority','low');moonArt.draggable=false;
 book.prepend(shoot,moon);
 const strip=$('.samples',shoot);
 let frame=-1,t=0;
 const pull=e=>{
    if(quiet()||e.pointerType!=='mouse'||F.id!=='home')return;
    const r=shoot.getBoundingClientRect(),f=clamp((e.clientX-r.left)/(r.width*.82));
    const k=Math.min(3,Math.floor(f*4));
    if(k===frame)return;
    frame=k;
    mark(strip,'--d',(-k*200/3)+'%');
    shoot.href=F.url('mv')+'?pair='+(k+1);
    updateTip(k)
 };
 shoot.addEventListener('pointermove',pull);
 const tip=dom('span','proof-reader');
 const caption=dom('span','proof-reader','节日海报'+icon('out'));
 shoot.append(tip);moon.append(caption);
 function updateTip(k){
   const time=sec=>pad(Math.floor(sec/60))+':'+pad(sec%60);
   tip.innerHTML='<b>Best to You</b> '+time(frames[k*2])+' · '+time(frames[k*2+1])+icon('out')
 }
 updateTip(0);
 shoot.addEventListener('pointerenter',()=>clearTimeout(t));
  function restoreInserts(){
    const chosen=F.chosenPrint('mv');
    const k=chosen?clamp(+chosen.params.get('pair')-1,0,3):0;
    mark(strip,'--d',(-k*200/3)+'%');frame=-1;
    shoot.href=k?F.url('mv')+'?pair='+(k+1):F.url('mv');updateTip(k);
    const print=F.chosenPrint('posters');
    if(print){
       if(moon.href!==new URL(print.href,location.href).href){
          moon.href=print.href;moonArt.src=print.src;
          moon.setAttribute('aria-label','接着看 '+print.label);
          caption.innerHTML=F.esc(print.label)+icon('out')
       }
    }
    const song=F.chosenPrint('music');
    if(song){
       const player=$('.now-playing',page);player.href=song.href;
       $('img',player).src=song.src;$('em',player).textContent=song.label;
       player.setAttribute('aria-label','听 '+song.label)
    }
  }
  document.addEventListener('project-opened',e=>{if(e.detail==='home'){clearTimeout(t);restoreInserts()}});
  const reset=()=>{clearTimeout(t);t=setTimeout(restoreInserts,295)};
 shoot.addEventListener('pointerleave',reset);
 for(const a of [moon,shoot]){
   a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')F.cancelPreview()});
   a.addEventListener('dragstart',e=>e.preventDefault());
 }
};
})();
/* Folio inserts */

/* The right margin in the article reader is a scaled copy of the actual
   publication. Its viewfinder is also a scrubber for this same manuscript. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,dom,icon,quiet}=F,{clamp,pct,mark}=F.desk;
const dims=[[1080,1543],[1080,434],[1080,6109],[1080,2935],[1080,3107],[1080,2519],[1080,3347],[1080,2639],[1080,2879],[1080,1325],[400,400],[400,400],[1080,350],[1080,150],[1080,360],[48,40],[1080,835],[1080,608],[1080,1131]];
const lines=[.05492,.06237,.0699,.07734,.08479,.09232,.09977,.1072];
F.readPrint=(id,a)=>{
 const panel=$('#detail'),body=$('.detail-body',panel),page=$('article',body);
 if(!page||!panel.open)return;
 const images=$$('img',page);
 for(const im of images){
    const i=+im.getAttribute('src').match(/image-(\d+)/)?.[1];
    if(!dims[i])continue;
    const [w,h]=dims[i];im.width=w;im.height=h;im.style.aspectRatio=w+' / '+h;im.style.height='auto'
 }
 // Video embeds in the WeChat export repeat the page title as fallback
 // text. Preserve the article itself and link to the source for playback.
 if(id==='astra'){
    for(const p of $$('p',page)){
       if(/^GPT-6 Astra：你醒啦，现在是\s*2009\s*年的一个午后$/.test(p.textContent.trim()))p.remove()
    }
    for(const [i,link] of $$('a',page).entries()){
       const prev=link.parentElement.previousElementSibling;
       if(prev?.matches('h3')&&/链接/.test(prev.textContent))prev.remove();
       link.textContent=['打开《清明上河图》 ↗','走进梵高小镇 ↗','打开作品清单 ↗'][i]||link.textContent
    }
    const original=$('.read-links a',body);
    if(original)original.innerHTML='微信原文与视频'+icon('out')
 }
 const chapters=id==='report'?
    [['导语',images[0]],['行业',images[1]],['职能',images[2]],['学历',images[3]],['收入',images[4]],['领取',images[5]]]:
   id==='mobility'?
    [['导语',images[0]],['新机会',images[1]],['换工作',images[1],.302],['好工作',images[1],.626]]:
    [['开场',page],...$$('h3',page).filter(p=>/^0\d\s*\//.test(p.textContent)).map((p,i)=>[['游戏','绘画','工作','结尾'][i],p])];
 const aside=dom('aside','print-side','<div class="proof-overview"><div class="all-print" aria-hidden="true"></div><div class="view-rail" role="slider" tabindex="0" aria-label="在原文中滑动" aria-valuemin="0" aria-valuemax="100"><i></i></div></div><nav aria-label="文中小节"></nav>');
 const mini=$('.all-print',aside),map=$('.proof-overview',aside),rail=$('.view-rail',aside),theView=$('i',rail);
 const nav=$('nav',aside);
 const labels=chapters.map(([label],i)=>{
    const b=dom('button','',label);b.onclick=()=>jump(i);
    nav.append(b);return b
 });
 const copy=page.cloneNode(true);copy.removeAttribute('id');copy.inert=true;
 for(const n of $$('[id]',copy))n.removeAttribute('id');
 for(const img of $$('img',copy))img.loading='lazy';
 const replica=dom('div',copy.className);replica.inert=true;replica.append(...copy.childNodes);mini.append(replica);
 panel.classList.add('reading-proof');panel.dataset.publication=id;panel.append(aside);
 const clicked=id==='mobility'?clamp(Number(F.moveReason)||0,0,7):0;
 if(id==='mobility'&&images[1]){
   const line=dom('i','cited-in-article');
   const host=dom('div','quoted-chart');images[1].before(host);host.append(images[1],line);
   line.style.top=pct(lines[clicked]);
   const [topic,v]=F.motives[clicked];
   const to=dom('button','proof-return','<span>'+topic+'</span> <b>'+v.toFixed(1)+'%</b>'+icon('arrow'));
   to.ariaLabel='在原文中找到'+topic+'，'+v.toFixed(1)+'%';
   to.onclick=()=>jump(1);$('.read-links',body).firstChild.replaceWith(to)
 }
 const cap=() => Math.max(1,body.scrollHeight-body.clientHeight);
 const offset=(e,rate=0)=>{
   if(!e)return 0;
   let top=0;
   for(let n=e;n&&n!==body;n=n.offsetParent)top+=n.offsetTop;
   return top+e.offsetHeight*rate
 };
 const heights=()=>chapters.map(([,n,k],i)=>i===0?0:offset(n,k));
 let active=-1,sideHeight=0,dead=false,raf=0,levels=[],max=0;
 function progress(){
   if(dead)return;
   const scroll=body.scrollTop,r=clamp(scroll/cap());
   const pos=scroll+body.clientHeight*.21;
   let idx=r>.995?levels.length-1:Math.max(0,levels.findLastIndex(d=>d<=pos));
   if(active!==idx){
     active=idx;
     labels.forEach((b,i)=>{if(i===idx)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current')});
     rail.setAttribute('aria-valuetext',chapters[idx]?.[0]||'原文')
   }
   rail.setAttribute('aria-valuenow',String(Math.round(100*r)));
   mark(aside,'--progress',pct(r));
   theView.style.transform='translateY('+Math.round(r*max)+'px)'
 }
 function measure(){
   if(!panel.open||dead)return;
   levels=heights();const h=page.offsetHeight,w=page.offsetWidth;
   if(h&&map.clientHeight&&map.clientWidth){
     const s=Math.min(map.clientHeight/h,map.clientWidth/w);
     sideHeight=h*s;
     replica.style.width=w+'px';replica.style.transform='scale('+s+')';mini.style.width=w*s+'px';
     mini.style.height=rail.style.height=sideHeight+'px';
     const outline=clamp(body.clientHeight/body.scrollHeight*sideHeight,21,sideHeight);
     max=sideHeight-outline;theView.style.height=outline+'px';
     theView.style.width=Math.round(w*s+9)+'px'
   }
   progress()
 }
 let scrollFrame=0;
 const interrupt=()=>{cancelAnimationFrame(scrollFrame);scrollFrame=0};
 for(const event of ['wheel','pointerdown','touchstart','keydown'])panel.addEventListener(event,interrupt,{capture:true,passive:true});
 function jump(i,instant=false){
   if(dead||!chapters[i])return;
   measure();
   let y=levels[i];
   if(id==='mobility'&&i===1)y=Math.max(y,offset(images[1],lines[clicked])-body.clientHeight*.34);
   interrupt();
   const from=body.scrollTop,to=clamp(y-11,0,cap());
   if(quiet()||instant){body.scrollTop=to;progress();return}
   const start=performance.now(),duration=clamp(245+100*Math.log1p(Math.abs(to-from)/470),230,490);
   const beat=now=>{
      const t=clamp((now-start)/duration);
      body.scrollTop=from+(to-from)*(1-(1-t)**3*(1+3*t));
      scrollFrame=t<1?requestAnimationFrame(beat):0
   };
   scrollFrame=requestAnimationFrame(beat)
 }
 const move=e=>{if(rail.clientHeight){
    const box=rail.getBoundingClientRect(),x=clamp((e.clientY-box.top)/box.height);
    body.scrollTop=cap()*clamp((x*sideHeight-theView.offsetHeight/2)/Math.max(1,max))
 }};
 rail.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    rail.setPointerCapture(e.pointerId);move(e)
 };
 rail.onpointermove=e=>{if(rail.hasPointerCapture(e.pointerId))move(e)};
 rail.onkeydown=e=>{
    const step={ArrowUp:-.14,ArrowDown:.14,PageUp:-.86,PageDown:.86,Home:-1000,End:1000}[e.key];
    if(step!=null){e.preventDefault();e.stopPropagation();body.scrollTop+=step*body.clientHeight}
 };
 // The publication has just one scroll position, even over its margin.
 aside.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||!e.deltaY)return;
    e.preventDefault();body.scrollTop+=e.deltaY*(e.deltaMode===1?16:1)
 },{passive:false});
 const follow=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;progress()})};
 body.addEventListener('scroll',follow,{passive:true});
 const ob=new ResizeObserver(measure);ob.observe(page);ob.observe(map);ob.observe(body);
 const moved=()=>{if(!dead)measure()};document.fonts.ready.then(moved);
 measure();
 F.toPrint=jump;
 F.closeProof=()=>{
    interrupt();
    for(const event of ['wheel','pointerdown','touchstart','keydown'])panel.removeEventListener(event,interrupt,true);
    dead=true;cancelAnimationFrame(raf);ob.disconnect();body.removeEventListener('scroll',follow);
    panel.classList.remove('reading-proof');delete panel.dataset.publication;
    F.toPrint=F.closeProof=null;aside.remove()
 }
};
})();
/* End publication proof */
