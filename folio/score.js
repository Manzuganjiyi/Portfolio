/* A project keeps its own controls, material and layout throughout its reading.
   Each function below works in the coordinate between two existing routes.
   The pivot is where the next work receives input, not an extra destination. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,dom,esc,icon,pad}=F;
const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(t,b));
const mix=(a,b,k)=>a+(b-a)*k;
const ramp=(t,a,b)=>clamp((t-a)/(b-a));
const smooth=u=>u*u*(3-2*u);
const ease=(t,a,b)=>smooth(ramp(t,a,b));
const pulse=(t,a,b,c,d)=>ease(t,a,b)*ease(t,d,c);
const num=(t,p=3)=>Number(t.toFixed(p));
const px=v=>num(v,2)+'px';
const pct=v=>num(v*100)+'%';
const xy=(x,y)=>'translate3d('+px(x)+','+px(y)+',0)';
const stamp=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
const asset=n=>'assets/atelier/'+n+'.webp';
const centroid=(x,y,w,h)=>({x,y,w,h});
const blend=(u,v,t)=>Object.fromEntries(['x','y','w','h'].map(key=>[key,mix(u[key],v[key],t)]));
const fit=(w,h,r)=>Math.min(w,h*r);
const frame=(w,h,r,x,y)=>{const W=fit(w,h,r);return centroid(x,y,W,W/r)};
const pt=(u,v,a=1)=>mix(u,v,a);
const write=(node,text)=>{if(node.textContent!==text)node.textContent=text};
const action=(title,code='arrow')=>'<span>'+title+'</span>'+icon(code);
const pWord=(f,s)=>f?'<b>'+s+'</b>':s;
const scripts={};
const pivot=F.pivot={report:.58,editorial:.56,posters:.46,culture:.48,book:.435,video:.57,bili:.55,mv:.60,film:.58,class:.61,activities:.50,emotion:.52,product:.51,game:.58,music:.53};
const warmFiles=new Map();
const warm=name=>{
 if(warmFiles.has(name)||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return;
 const im=new Image();im.fetchPriority='low';im.decoding='async';im.src='folio/'+name+'-scan.webp';
 warmFiles.set(name,im);if(warmFiles.size>3)warmFiles.delete(warmFiles.keys().next().value)
};
const picture=F.printImage;
function presentCover(node,post){
 const pic=$('img',node);
 pic.onerror=()=>{node.classList.add('no-print')};
 pic.onload=()=>{node.classList.remove('no-print')};
 node.dataset.title=post.name;
 node.dataset.length=post.duration;
 pic.src=post.image
}
const plate=(w,h)=>w<630||innerHeight>1.28*w;
function put(el,rect,alpha=1,tail=''){
 if(!el)return;
 const {w,h,x,y}=rect;
 if(w<1||h<1||alpha<.002){el.style.visibility='hidden';el.style.pointerEvents='none';return}
 const s=el.style;
 s.visibility='visible';
 s.width=px(w);s.height=px(h);
 s.transform=xy(x-w*.5,y-h*.5)+' '+tail;
 s.opacity=num(alpha);
 s.pointerEvents=el.localName==='button'&&alpha>.50?'auto':'none';
}
function words(el,cx,cy,width,alpha=1,tail=''){
 if(!el)return;
 const s=el.style;
 if(alpha<.003){s.visibility='hidden';s.pointerEvents='none';return}
 s.visibility='visible';s.opacity=num(clamp(alpha));
 s.width=px(width);
 s.transform=xy(cx-width*.5,cy)+' translateY(-50%) '+tail;
 s.pointerEvents=alpha>.59&&el.localName==='button'?'auto':'none'
}
function line(el,x,y,l,k=1){
 el.style.transform=xy(x,y)+' scaleX('+num(k)+')';el.style.width=px(l)
}
function crop(el,t,x=.5,y=.5){
 el.style.clipPath='circle('+pct(1.45*clamp(t))+' at '+pct(x)+' '+pct(y)+')'
}
function measure(el,root){
 const a=el?.getBoundingClientRect(),b=root.getBoundingClientRect();
 if(!a?.width||!a.height)return;
 return centroid(a.left-b.left+a.width*.5,a.top-b.top+a.height*.5,a.width,a.height)
}
function videoRect(el,root,w,h){
 const r=measure($('.moving-picture',el),root);
 return r||frame(.9*w,h*.64,16/9,w*.5,h*.5)
}
// Every change to a live element is scoped to the current interval. If the visitor
// opens another piece, restores a URL or starts dragging backwards we undo exactly
// our own styles and leave their app selection, video position and inputs alone.
F.score=({stage,seam,focus})=>{
 let cue,mode='';
 function begin(key,a,b){
   end();mode=key;
   const previous=[],writing=new Map(),after=[];
   const putStyle=(el,key,value)=>{
     if(!el)return;
     if(!writing.has(el))writing.set(el,new Set());
     if(!writing.get(el).has(key)){
       writing.get(el).add(key);
       previous.push([el,key,el.style.getPropertyValue(key),el.style.getPropertyPriority(key)])
     }
     const s=String(value);
     if(el.style.getPropertyValue(key)!==s)el.style.setProperty(key,s)
   };
   const fade=(el,z)=>{
     putStyle(el,'opacity',num(clamp(z)));putStyle(el,'visibility',z<.008?'hidden':'visible');
     putStyle(el,'pointer-events',z<.51?'none':'')
   };
   const where=(root,sel)=>typeof sel==='string'?$$(sel,root):sel;
   const set=(root,sel,key,value)=>where(root,sel).forEach(n=>putStyle(n,key,value));
   const adjust=(root,sel,z,offsetY=0,scale=1,offsetX=0)=>{
     where(root,sel).forEach(n=>{
       fade(n,z);putStyle(n,'translate',px(offsetX)+' '+px(offsetY));
       putStyle(n,'scale',num(scale));
     })
   };
   const show=(left,right)=>{fade(a,left);fade(b,right)};
   const add=(name,html='',callback,label)=>{
     const el=dom(callback?'button':'div','piece '+name,html);
     if(callback){el.type='button';el.onclick=callback}
     if(label)el.setAttribute('aria-label',label);
     seam.append(el);F.focusPrints(el);return el
   };
   const wiped=(el,f,slant=0,reverse=false)=>{
     const cut=mix(1+Math.abs(slant),-Math.abs(slant),clamp(f));
     putStyle(el,'clip-path',f>.999?'none':'polygon('+pct(cut-slant)+' 0,'+(reverse?'0':'100%')+' 0,'+(reverse?'0':'100%')+' 100%,'+pct(cut+slant)+' 100%)')
   };
   const leave=fn=>after.push(fn);
   const clear=()=>{
     for(const [el,prop,old,flag]of previous){
       if(old)el.style.setProperty(prop,old,flag);else el.style.removeProperty(prop)
     }
     after.forEach(fn=>fn());seam.replaceChildren();seam.hidden=true;
     delete stage.dataset.reading
   };
   const change=(el,value,action,restore)=>{
     let prev;
     leave(()=>restore?.());
     return next=>{if(next===prev)return;prev=next;action(next)}
   };
   const focal=(el,factor=1)=>measure(el,stage);
   const make=scripts[key];
   seam.dataset.work=key;seam.hidden=false;stage.dataset.reading=key;
   const tools={a,b,stage,seam,putStyle,fade,set,adjust,show,add,wiped,leave,change,focal};
   const run=make?make(tools):({t})=>{const v=ease(t,.33,.67);show(1-v,v)};
   cue={a,b,clear,run}
 }
 function end(){if(cue){cue.clear();cue=null}mode=''}
 function run(key,a,b,t,w,h,rest,quiet){
    if(!cue||mode!==key||cue.a!==a||cue.b!==b)begin(key,a,b);
    const mobile=plate(w,h),inset=Math.max(18,w*.0455);
    cue.run({t,w,h,rest,quiet,mobile,inset});
 }
 function skip(a,b,k,sign){
   if(!cue||mode!=='jump')begin('jump',a,b);
   cue.run({t:k,sign})
 }
 return {end,run,skip,warm}
};
scripts.jump=({a,b,show,putStyle})=>({t,sign})=>{
 const q=smooth(clamp(t));
 show(1-ease(q,.15,.54),ease(q,.36,.84));
 putStyle(a,'transform','translateY('+-sign*q*12+'%) scale('+num(1-.06*q)+')');
 putStyle(b,'transform','translateY('+sign*(1-q)*19+'%) scale('+num(1.07-.07*q)+')')
};
// The question in the second article is the fourth chapter of the report.
// Keep the person's selection, its denominator and the printed figure together.
scripts.report=({a,b,add,show,adjust,putStyle,fade,focal,leave})=>{
 const headline=$('.news-head',b),paper=$('.news-object',b),proof=$('.pull-proof',paper);
 const number=add('carried-number','<span>图 4.2　/　跳槽动机</span><b></b><em></em>',F.actions.motiveProof,'查看图鉴原图');
 const trace=add('hair');
 let last=-1,source=null,goal=null,span='';
 leave(()=>a.followChapter(false));
 return ({t,w,h,mobile:m,quiet})=>{
   a.followChapter(t>.104);
   const i=Math.max(0,F.moveReason||0),[name,p]=F.motives[i]||F.motives[0];
   const selected=$('.reason[aria-pressed=true] b',a);
   if(last!==i||span!==w+'-'+h||(!source&&selected)){
     last=i;span=w+'-'+h;F.linkFinding?.(i);
     $('b',number).textContent=p.toFixed(1)+'%';$('em',number).textContent=name+' · 提及率';
     source=selected&&focal(selected);goal=focal($('b',proof))
   }
   const src=source||centroid(w*.68,h*.35,60,33),dest=goal||centroid(w*.83,h*.66,64,28);
   const out=ease(t,.29,.425),land=ease(t,.345,.484);
   const push=ease(t,.281,.467),dock=ease(t,.526,.689);
   const leadRight=w>=630&&innerHeight>=560&&(w<=819||(w<=929&&innerHeight<=930));
   const power=pulse(t,.343,.414,.507,.557);
   const column=blend(blend(src,centroid(w*(leadRight?.788:m?.50:.269),h*(leadRight?.342:m?.259:.36),w*(m?.82:.416),h*.30),push),dest,dock);
   column.y+=Math.sin(Math.PI*dock)*h*(leadRight?.026:m?-.042:.335);
   if(h<442)column.y=clamp(column.y,39,h-48);
   const peak=Math.min(leadRight?.092*w:m?.199*w:w*.092,h*.159);
   number.style.setProperty('--digits',px(mix(mix(clamp(src.h*.85,17,44),peak,push),Math.min(39,dest.h*.95),dock)));
   number.style.setProperty('--annotation',power);
   $('span',number).hidden=$('em',number).hidden=power<.01;
   const bw=leadRight?w*.344:Math.min(w*(m?.88:.39),Math.max(88,Math.min(column.x,w-column.x)*1.98));
   words(number,clamp(column.x,bw*.5,w-bw*.5),column.y,bw,pulse(t,.269,.333,m?.539:.582,m?.581:.632));
   line(trace,w*(leadRight?.669:m?.201:.139),h*(leadRight?.532:m?.407:.573),w*(m&&!leadRight?.598:.24),pulse(t,.35,.46,.51,.572));
   const incoming=ease(t,.631,.77);
   show(1-out,land);
   adjust(a,'.plot-field',1-out,-h*.03*out,1-.12*out,-out*.12*w);
   adjust(a,'.source-paper',1-ease(t,.23,.39),0,1,out*.1*w);
   adjust(a,'.plate-nav,.caption,.reading-line',1-ease(t,.25,.366),-out*h*.046);
   if(selected)fade(selected,1-ease(t,.256,.329));
   fade(proof,ease(t,.605,.677));
   adjust(b,'.news-side,.news-launch',incoming,h*.068*(1-incoming));
   const step=1-ease(t,.516,.681);
   adjust(b,'.news-head',land,step*h*(leadRight?.03:m?.164:-.032),1,step*w*(leadRight?-.01:m?.153:.166));
   adjust(b,'.news-object',ease(t,.593,.682),0,1+.20*step,step*w*.14)
 }
};
// Enlarge the column the visitor is reading. The folder illustration in
// its opening gives way to a different TTC commission about a meeting.
scripts.editorial=({a,b,add,show,fade,adjust,focal,putStyle})=>{
 const page=$('.news-object .paper-clip',a);
 const spread=add('full-crop editorial-crop contained',picture('assets/articles38/image-00.jpg')+picture(asset('meet'))+'<i></i>',()=>tNow<.424?F.readFeature('mobility'):F.actions.pairMoon());
 const [column,moon]=$$('img',spread);
 const quote=add('issue-line','<span class="imprint-label">TTC　/　跳槽专题开篇</span><h2>怎样的工作，<br>会让你心动？</h2><p>报告里并列的行业和薪资，到了推送里，成了求职者在做的选择。</p><span class="cue-link">'+action('阅读全文')+'</span>',()=>F.readFeature('mobility'));
 const lead=add('meeting-line','<span class="imprint-label">TTC　/　中秋海报初稿</span><h2>一轮月亮，两种相遇</h2><p>推送写的是求职者。这次画中秋，我想让企业也入画。第一稿是人和 AI 的指尖，第二稿是候选人和企业在月光下握手。</p><span class="cue-link">'+action('对照两稿','zoom')+'</span>',F.actions.pairMoon);
 let tNow=0;
 return ({t,w,h,mobile:m})=>{
   tNow=t;
   const src=focal(page)||centroid(.8*w,.46*h,.14*w,.32*h);
   const dest=focal($('.lens-print',b))||centroid(.66*w,.46*h,.31*w,.31*w);
   const lift=ease(t,.044,.247),swap=ease(t,.32,.535),returning=ease(t,.59,.876),land=ease(t,.625,.901);
   const newspaper=frame(w*(m?.87:.403),h*(m?1.05:1.28),1080/1543,.68*w,h*.59);
   const camera=centroid(w*(m?.5:.534),h*(m?.32:.525),w*(m?1:.945),h*(m?.596:1.05));
   const crop=blend(blend(blend(src,newspaper,lift),camera,swap),dest,returning);
   if(m&&swap<1){
     crop.x=mix(src.x,w*.5,lift);
     crop.y=mix(src.y,h*.285,lift);
     crop.w=mix(src.w,w*.94,lift);
     crop.h=mix(src.h,h*.50,lift)
   }
   const alpha=pulse(t,.023,.089,.8,.907);
   put(spread,crop,alpha,'rotate('+num((1-lift)*3)+'deg)');
   spread.style.borderRadius=pct(.5*returning);
   spread.style.setProperty('--wash',num(swap*(1-returning)));
   column.style.opacity=num(1-ease(t,.366,.498));column.style.objectPosition='center '+pct(mix(0,.54,ease(t,.115,.399)));
   moon.style.clipPath='circle('+pct(swap*1.04)+' at 50% 39%)';
   moon.style.objectPosition='center 43%';moon.style.transformOrigin='49% 39%';
   moon.style.transform='scale('+num(1.09+returning*.87)+')';
   spread.setAttribute('aria-label',t<.424?'阅读跳槽专题':'对照两版中秋海报');
   show(1-ease(t,.069,.267),land);
   fade(page,1-ease(t,.02,.076));
   adjust(a,'.news-side',1-lift,h*.13*lift);
   const q=pulse(t,.108,.211,.337,.391),v=pulse(t,.407,.482,.646,.731);
   words(quote,w*(m?.5:.248),h*(m?.776:.5),w*(m?.865:.363),q,xy(0,12*(1-q)));
   words(lead,w*(m?.5:.22),h*(m?.788:.51),w*(m?.866:.335),v,xy(0,15*(1-v)));
   adjust(b,'.print-intro,.swatch',ease(t,.748,.866),h*.03*(1-land));
   adjust(b,'.impression,.print-intro>h1,.print-intro>.label,.proof-tools',ease(t,.741,.865),0);
   fade($('.lens-print',b),ease(t,.814,.878));
 }
};
// Detail on the final print is a handshake. The first two panels of the
// original comic tell what happens when the candidate declines instead.
scripts.posters=({a,b,stage,add,show,adjust,putStyle,fade,leave,focal})=>{
 const page=add('sketch-pair contained',picture(asset('comic'))+'<i></i>',F.actions.comic,'展开六格漫画原稿');
 const revision=add('revision','<span class="imprint-label">企业文化　/　《公开可接受》</span><h2>拒绝一次机会，<br>就是没诚意？</h2><p>海报上，双方握了手。我给同事画的六格漫画从一次婉拒讲起。话传到招聘群里，意思变了。</p><span class="cue-link">'+action('读六格漫画','zoom')+'</span>',F.actions.comic);
 const exchange=add('from-comic','<p>“这个机会暂时不推进了。”</p><strong>“根本没诚意。”<i></i></strong>');
 const word=add('corrected','<span>这是事实，还是你的</span><b>判断<i></i></b><em>揣测</em><span>？</span>');
 const area=$('.rewrite',b);
 const lens=$('.lens-print',a);
 let split=b.proofValue();
 leave(()=>b.proofSlide(split));
 return ({t,w,h,mobile:m})=>{
   const rise=ease(t,.06,.258),printed=ease(t,.497,.589),editor=ease(t,.58,.838);
   const src=focal(lens)||centroid(w*.49,h*.47,h*.62,h*.62);
   const draw=frame(w*(m?.925:.68),h*(m?.49:.698),560/207,w*(m?.5:.613),h*(m?.333:.496));
   if(!m){draw.w=Math.min(w*.59,h*1.38);draw.h=draw.w*.367;draw.x=w*.65}
   const at=blend(src,draw,rise);
   const bias=ease(t,.308,.514);
   at.x+=bias*w*(m?0:-.15);at.y-=bias*h*(m?.02:.094);
   const cl=pulse(t,.051,.161,.488,.562);
   put(page,at,cl,'scale('+num(1-.10*bias)+')');
   page.style.borderRadius=pct((1-rise)*.50);
   $('.sketch-pair img',stage).style.clipPath='inset(0 '+pct(.49*ease(t,.254,.145))+' 0 0)';
   $('i',page).style.transform='scaleX('+num(pulse(t,.27,.401,.432,.53))+')';
   const copy=pulse(t,.124,.195,.302,.364);
   words(revision,w*(m?.5:.175),h*(m?.71:.501),w*(m?.87:.268),copy,xy(0,(1-copy)*18));
   const said=pulse(t,.318,.405,.462,.523);
   words(exchange,w*.5,h*(m?.659:.818),w*(m?.87:.731),said,xy(0,16*(1-said)));
   $('i',exchange).style.transform='scaleX('+num(ease(t,.374,.521))+')';
   const edit=pulse(t,.506,.56,.716,.814)*(b.proofIndex()===1?1:0);
   words(word,w*(m?.5:.232),h*(m?.803:.482),w*(m?.92:.38),edit);
   word.style.setProperty('--strike',num(ease(t,.512,.663)));
   word.style.setProperty('--reveal',num(ease(t,.566,.699)));
   show(1-ease(t,.024,.142),printed);
   const early=1-ease(t,.584,.864);
   if(b.proofIndex()===1)b.proofSlide(mix(split,96,early));
   adjust(b,m?'.proof-word,.proof-tools,.proof-copy>.label,.proof-copy>h1':'.proof-copy',b.proofIndex()===1?ease(t,.781,.879):printed,early*7);
   adjust(b,'.wall-strip,.two-proofs',ease(t,.739,.912),19*early);
   adjust(b,'.proof-board',1,early*h*(m?.009:0),1+early*(m?.01:.065),early*w*(m?0:.068));
   adjust(a,'.print-intro,.swatch',1-rise,rise*h*.23);
   fade(lens,1-ease(t,.043,.151))
 }
};
// The phrase on the fourth company poster concerns speaking for TTC.
// Zoom to the words on the material I actually sent to print, then to
// their placement on the stand, as the reader moves further away.
scripts.culture=({a,b,add,show,fade,adjust,putStyle,leave,focal})=>{
 const prev=a.proofIndex(),at=a.proofValue(),zone=b.loupe;
 const cover=add('variable-print contained',picture('assets/ttc-book-a4.png')+'<i></i><i></i>',()=>F.zoom([['assets/ttc-book-a4.png','A4 宣传页']]),'放大宣传页');
 const heading=add('press-question','<span class="imprint-label">对外表达　/　这句话，能代表 TTC 吗？</span><h2><em>九问</em>定方向，<br><em>90 天</em>打胜仗。</h2><p>给《1 号位的 AI 转型》做宣传页，我把书里的九个诊断问题和 90 天的行动计划提到书名下面。</p>');
 const list=$$('.sheet-piece',b);
 let selected=-1;
 leave(()=>{if(a.proofIndex()===3&&prev!==3){a.changeProof(prev);a.proofSlide(at)}if(b.loupe===selected)b.inspect(zone)});
 return ({t,w,h,mobile:m})=>{
    const out=ease(t,.29,.496),arrive=ease(t,.49,.679),zoom=pulse(t,.299,.448,.52,.702);
    if(t<.38)a.changeProof(t>.109?3:prev);
    const n=t<.59||t>.89?zone:1;
    if(n!==selected){selected=n;b.inspect(n)}
    const start=focal($('.rewrite',a))||centroid(.54*w,.51*h,w*.21,h*.72);
    const dest=focal($('.original-print',list[0]))||centroid(.224*w,.49*h,w*.22,h*.71);
    const hero=centroid(w*(m?.5:.695),h*(m?.3:.5),w*(m?.96:.526),h*(m?.447:.756));
    const sheet=blend(blend(start,hero,out),dest,arrive);
    put(cover,sheet,pulse(t,.281,.394,.618,.676));
    const scan=$('img',cover);scan.style.objectPosition='50% '+pct(.04+ease(t,.46,.725)*.46);
    scan.style.transform='scale('+num(1+.068*zoom)+')';scan.style.transformOrigin='14% 22%';
    // Track the two numbers on the original A4 sheet through the crop.
    const scale=1+.068*zoom;
    const ratio=scan.naturalWidth/scan.naturalHeight||.71;
    const pw=Math.max(sheet.w,sheet.h*ratio),ph=pw/ratio;
    if(t>.313&&t<.64)for(const [i,rule] of $$('i',cover).entries()){
      const x=pw*(i?.335:.071)+(sheet.w-pw)*.5;
      const y=ph*.221+(sheet.h-ph)*(.04+ease(t,.46,.725)*.46);
      const drawn=ease(t,.346+.05*i,.415+.05*i)*(1-ease(t,.508,.586));
      Object.assign(rule.style,{left:px(.14*sheet.w+(x-.14*sheet.w)*scale),top:px(.22*sheet.h+(y-.22*sheet.h)*scale),width:px(pw*scale*(i?.106:.094)*drawn)})
    }
    cover.style.clipPath='inset(0 0 '+pct(ease(t,.431,.274))+' 0)';
    words(heading,w*(m?.5:.225),h*(m?.739:.487),w*(m?.857:.338),pulse(t,.299,.414,.524,.596),xy(-w*.04*(1-out),0));
    show(1-ease(t,.28,.431),ease(t,.601,.697));
    adjust(a,'.proof-copy,.wall-strip',1-ease(t,.29,.4),-h*.05*out);
    const read=ease(t,.56,.834);
    fade(list[0],ease(t,.629,.736));
    adjust(b,'.sheet-1',read,h*.16*(1-read));
    adjust(b,'.print-detail',read,0,1,(1-read)*.08*w);
    adjust(b,'.caption,.print-tabs',ease(t,.59,.784),-h*.04*(1-read))
 }
};
// One projected frame, wherever its source happens to be. The webp sheet
// is a low-latency stand-in during movement. At rest the actual local
// player seeks to the frame; clicking watches it with ordinary controls.
const mediaFiles={video:['ttc-final-roadshow',1,51,'TTC　/　PICK ME 最终路演'],mv:['best-to-you',4,56,'独立影像　/　Best to You'],film:['twenty',5,64,'心理短片　/　二十而已，我正要长大']};
function shutter(S,el){
 const {add,focal,leave,fade}=S,id=el.id;
 const [file,gap,count,title]=mediaFiles[id];
 const movie=$('video',el),original=$('.moving-picture',el);
 let shot=null,hold=null,decoded=-1,lastKey='',chosen=null;
 const target=()=>({t:shot??0,...(id==='mv'?{film:'best'}:{})});
 const locate=play=>{
    hold=shot;stopRoll();
    F.go(id,target());
    if(play)el.playCut?.()
 };
 const glass=add('exposure-window contained '+id+'-window','<div class="frame-grab"></div><canvas></canvas><i class="film-pulse"></i><i class="crop-frame"></i><i class="edit-tick"></i>',()=>locate(true),'播放选中镜头');
 const mask=$('.frame-grab',glass),still=$('canvas',glass),cue=$('.crop-frame',glass);
 const ctx=still.getContext('2d',{alpha:false});
 const view=add('live-time', '<time></time><b></b><span>'+action('从此播放','play')+'</span>',()=>locate(true));
 const paint=()=>{
   if(!glass.isConnected||!movie.paused||movie.seeking||movie.readyState<2||shot===null||Math.abs(movie.currentTime-shot)>.16||shot===decoded)return;
   const width=Math.min(1540,movie.videoWidth||0);if(!width)return;
   still.width=width;still.height=Math.round(width*movie.videoHeight/movie.videoWidth);
   try{ctx.drawImage(movie,0,0,still.width,still.height);decoded=shot;still.style.opacity='1'}catch{}
 };
 for(const event of ['loadeddata','seeked','canplay'])movie.addEventListener(event,paint);
 leave(()=>{
   for(const event of ['loadeddata','seeked','canplay'])movie.removeEventListener(event,paint)
 });
 // Brief silent movement uses the user's own clip, only after a stop. A
 // separate decoder keeps the real watch position and sound settings intact.
 let sample=null,scheduled=-1,timer=0;
 const stopRoll=()=>{
    clearTimeout(timer);timer=0;scheduled=-1;glass.classList.remove('replaying');
    if(sample){sample.pause();sample.style.opacity='0'}
 };
 const forget=()=>{
    stopRoll();
    if(sample){sample.removeAttribute('src');sample.load();sample.remove();sample=null}
 };
 const protect=()=>{if(document.hidden||F.quiet())stopRoll()};
 document.addEventListener('visibilitychange',protect);
 document.addEventListener('motion-changed',protect);
 leave(()=>{forget();document.removeEventListener('visibilitychange',protect);document.removeEventListener('motion-changed',protect)});
 const playSample=(time,alpha,rest)=>{
   if(!rest||alpha<.79||!movie.paused||document.hidden||hold!=null||F.quiet()||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'')){
     if(scheduled>=0)stopRoll();return
   }
   if(time===scheduled)return;
   stopRoll();scheduled=time;
   timer=setTimeout(()=>{
     if(scheduled!==time||!movie.paused||!glass.isConnected||!movie.getAttribute('src')||document.hidden||F.quiet())return;
     if(!sample){
       sample=document.createElement('video');sample.className='cut-film';sample.setAttribute('aria-hidden','true');
       sample.muted=true;sample.defaultMuted=true;sample.playsInline=true;sample.tabIndex=-1;
       sample.disablePictureInPicture=true;sample.src=movie.currentSrc||movie.src;still.after(sample);
       sample.addEventListener('playing',()=>{
         if(!sample||scheduled<0)return;
         sample.style.opacity='1';glass.classList.add('replaying')
       });
       sample.addEventListener('timeupdate',()=>{
         if(!sample||scheduled<0)return;
         const elapsed=sample.currentTime-scheduled;
         if(elapsed>2.78||!movie.paused||!glass.isConnected)sample.pause();
         if(elapsed>=0&&elapsed<3.1)glass.style.setProperty('--time',num(sample.currentTime/(count*gap)))
       })
     }
     sample.muted=true;sample.currentTime=time;
     sample.play()?.catch(()=>{})
   },110)
 };
 warm(file);
 const anchor=(w,h)=>videoRect(el,S.stage,w,h);
 function putFrame(time,rect,power,rest,control=true,inspect=null,trackShift=0){
   if(power<.003||el.dataset.film==='self'&&movie.closest('.cinema').hidden){
     if(scheduled>=0)stopRoll();
     glass.style.visibility=view.style.visibility='hidden';fade(original,1);return
   }
   const cell=clamp(Math.round(time/gap),0,count);
   const t=hold??cell*gap;
   shot=t;
   const desc=F.cueAt(id+'?t='+t);chosen=desc;
   const hd=warmFiles.get(file);
   const stampPic=F.frameFor(id,t);
   const key=t+(stampPic?'p':hd?.naturalWidth?'h':'l');
   if(key!==lastKey){
     lastKey=key;
     const x=cell%8,y=Math.floor(cell/8);
     mask.style.backgroundImage='url("'+(stampPic||'folio/'+file+(hd?.naturalWidth?'-scan.webp':'-timeline.jpg'))+'")';
     mask.style.backgroundSize=stampPic?'cover':'800% 900%';
     mask.style.backgroundPosition=stampPic?'50% 50%':x*100/7+'% '+y*100/8+'%';
     still.style.opacity=shot===decoded?'1':'0';
     write($('time',view),stamp(t));write($('b',view),desc?.[1]||title);
     view.setAttribute('aria-label','从 '+stamp(t)+' 播放 '+title);glass.setAttribute('aria-label',title+' · 从 '+stamp(t)+' 播放');
   }
   // A passing wheel event cannot seek a running video or start audio.
   if(rest&&movie.paused&&power>.23&&hold==null){
      el.setShot?.(t);paint()
   }
   if(power>.6&&movie.paused)el.showTime?.(t);
   const active=movie.paused||hold!==null?power:0;
   playSample(t,power,rest);
   put(glass,rect,active);fade(original,active>.84?0:1);
   glass.style.setProperty('--time',num(t/(count*gap)));
   if(inspect){
      const [x,y,width,height,intensity]=inspect;
      Object.assign(cue.style,{left:pct(x),top:pct(y),width:pct(width),height:pct(height),opacity:num(intensity)})
   }else cue.style.opacity=0;
   const show=control&&hold===null&&active>.23?active:0;
   const timeRow=rect.y+rect.h*.5+trackShift+Math.min(36,rect.h*.125);
   words(view,rect.x,innerHeight<558?Math.min(timeRow,S.stage.clientHeight-19):timeRow,rect.w,show);
   return desc
 }
 return {anchor,putFrame,glass,view,mask,locate,initial:el.currentShot?.()||0,source:movie,get time(){return shot},get text(){return chosen},get pinned(){return hold!==null}}
}
// Page sizes converge on the projection at the talk. The next project is
// also for a room with a screen, but here the speaker must remain visible.
scripts.book=S=>{
 const {a,b,add,show,fade,adjust,focal,leave,putStyle}=S;
 const cine=shutter(S,b);
 const image=add('projected-page',picture(asset('talk')),()=>F.zoom([[asset('talk'),'新书宣传　/　演讲末页']]),'放大演讲末页');
 const label=add('projection-caption','<b>演讲末页</b><p>宣传单上能细读的内容，投到大屏上就得取舍。我把预订码留在最后一页，等听众举起手机。</p>');
 const title=add('projection-title','<span>四支团队</span><b>52<small> 秒</small></b><em>PICK ME　/　路演剪辑</em>');
 const note=add('notes-rail','<i></i><p></p>');
 const start=a.loupe;
 let prev=-1;
 leave(()=>{if(prev===a.loupe)a.inspect(start)});
 return ({t,w,h,mobile:m,rest})=>{
   const aOut=ease(t,.17,.262),open=ease(t,.336,.471),last=ease(t,.64,.918),power=pulse(t,.346,.455,.827,.955);
   const zone=t>.051&&t<.197?3:start;
   if(prev!==zone){prev=zone;a.inspect(zone)}
   const target=cine.anchor(w,h);
   const wide=frame(w*(m?.956:.756),h*.705,16/9,w*(m?.5:.5),h*(m?.451:.458));
   const scene=frame(w*(m?.958:.696),h*.701,16/9,w*(m?.5:.379),h*(m?.396:.45));
   const source=focal($('.lecture-slide img',a))||centroid(w*(m?.49:.761),h*(m?.63:.535),w*.24,w*.135);
   const screen=blend(blend(wide,scene,open),target,last);
   const print=blend(source,screen,ease(t,.142,.265));
   const iris=ease(t,.332,.453);
   put(image,print,pulse(t,.118,.191,.421,.48));
   image.style.clipPath='inset(0 '+pct(iris)+' 0 0)';
   words(label,w*.5,h*(m?.73:.921),w*(m?.869:.795),pulse(t,.19,.267,.346,.414));
   show(1-aOut,ease(t,.649,.843));
   adjust(a,'.sheet-piece',1-aOut,h*.235*aOut,1-.08*aOut);
   adjust(a,'.caption,.print-tabs',1-aOut,h*-.08*aOut);
   adjust(a,'.print-detail>*:not(.lecture-slide)',1-aOut);
   const ts=t<=.54?mix(0,23,ramp(t,.389,.54)):mix(23,31,ramp(t,.54,.845));
   const held=F.id==='video'&&F.params.has('t')&&!rest&&t>.68;
   const desc=cine.putFrame(held?Number(F.params.get('t')):ts,screen,power,rest,t>.424,[.382,.845,.254,.09,pulse(t,.475,.509,.587,.623)]);
   cine.glass.style.clipPath='inset(0 0 0 '+pct(1-iris)+')';
   const box=pulse(t,.36,.457,.638,.734);
   words(title,w*(m?.5:.845),h*(m?.129:.275),w*(m?.898:.238),box);
   words(note,w*(m?.5:.845),h*(m?.76:.617),w*(m?.87:.219),box);
   write($('p',note),ts<8?'路演也在大屏前。剪现场视频时，演示、字幕和发言人得同时看得清。':desc?.[2]||'');
   adjust(b,'.caption,.editor-note,.reel-title',ease(t,.715,.917),0);
   adjust(b,'.transport',ease(t,.79,.921),10*(1-last));
 }
};
scripts.video=S=>{
 const {a,b,add,show,adjust,fade,focal,putStyle}=S;
 const cine=shutter(S,a);
 const clip=add('live-cover contained','<img draggable="false" referrerpolicy="no-referrer" alt=""/>',()=>F.go('bili',{clip:b.comparison().post.id}),'查看这支投稿的制作和数据');
 const copy=add('from-stage','<small>路演剪辑　/　比奇堡财团</small><h2>“一个是企业端，<br>一个是个人端。”</h2><p></p>');
 const actor=add('from-stage character-copy','<small>独立填词　/　B 站</small><h2></h2><p></p>');
 const channel=add('voice-track','<b></b><span></span>');
 let current='';
 return ({t,w,h,mobile:m,rest})=>{
   const post=b.comparison().post||F.featuredFilms[0];
   if(current!==post.id){
     current=post.id;presentCover(clip,post);
     write($('h2',actor),post.name);write($('small',actor),post.theme+'　/　B 站');write($('span',channel),post.theme);write($('b',channel),post.duration);
     write($('p',actor),post.decision||'我独立完成了这支投稿的声音制作、剪辑和发布。')
   }
   const src=cine.anchor(w,h),dest=focal($('.player-host',b))||src;
   const take=ease(t,.05,.225),edit=ease(t,.37,.553),land=ease(t,.61,.913);
   const mask=frame(w*(m?.96:.636),h*.739,16/9,w*(m?.5:.343),h*(m&&h<1.48*w?.289:m?.343:.492));
   const dive=ease(t,.333,.565);
   const open=frame(w*(m?.999:1.05),h*(m?.62:1.056),16/9,w*.5,h*(m?.314:.5));
   const screen=blend(blend(blend(src,mask,take),open,dive),dest,land);
   const when=mix(mix(cine.initial,35,ease(t,.01,.174)),49,ramp(t,.328,.486));
   cine.putFrame(when,screen,pulse(t,.019,.122,.483,.57),rest,t<.372,[.032,.71,.275,.142,pulse(t,.113,.174,.255,.36)]);
   cine.glass.style.clipPath='inset(0 0 0 '+pct(edit)+')';
   put(clip,screen,pulse(t,.312,.4,.837,.951));
   clip.style.setProperty('--vignette',num(m?0:pulse(t,.386,.519,.656,.797)));
   clip.style.clipPath='inset(0 '+pct(1-edit)+' 0 0)';
   const info='剪路演时，我对照转写稿回听原片，留下发言人的原话。给选手填词时，我试着从他的处境出发，替他写一段独白。';
   write($('p',copy),info);
   const pre=pulse(t,.134,.198,.337,.386),after=pulse(t,.418,.527,.648,.739);
   words(copy,w*(m?.5:.822),h*(m&&h<1.48*w?.778:m?.755:.49),w*(m?.864:.254),pre,xy(0,-(1-pre)*20));
   words(actor,w*(m?.5:.267),h*(m?.746:.558),w*(m?.864:.384),after,xy(0,19*(1-after)));
   words(channel,Math.max(108,screen.x-screen.w*.5+.18*screen.w),screen.y+screen.h*.358,Math.max(210,.291*screen.w),m?0:pulse(t,.296,.373,.399,.46));
   show(1-ease(t,.041,.179),ease(t,.736,.894));
   adjust(a,'.caption,.reel-title,.editor-note,.transport',1-take,-take*h*.065);
   fade($('.player-host',b),ease(t,.797,.899));
   adjust(b,'.ranking',land,0,1,w*.08*(1-land));
 }
};
// Performance is attached to the editorial choice. For the pair about
// Chalice, switch the live comparison to coins before rolling into the MV.
scripts.bili=S=>{
 const {a,b,add,show,fade,adjust,putStyle,focal,leave}=S,cine=shutter(S,b);
 const base=a.comparison().metric,pair=F.featuredFilms.slice(0,2);
 let committed=false;
 const focus=add('duet-copy','<span class="imprint-label">同一个选手　/　两首填词</span><div></div><p></p>');
 const cover=add('duet-poster contained','<img referrerpolicy="no-referrer" draggable="false" alt=""><b></b>',()=>{const id=focus.dataset.post;if(id){committed=true;F.go('bili',{clip:id,sort:'coins'})}});
 const ghost=add('chalk-note','<span class="imprint-label">Best to You　/　非官方 MV</span><h2>粉笔画里的两个人</h2><p>填词时，我写一个人的独白。做这支 MV 时，我让两个女孩各拿一支粉笔，用黄、紫两条线画出她们共同的城市。</p>');
 const meter=add('duet-stats','<div></div>');
 const stand=$('.current-film',a),plate=$('.player-host',a);
 // The two rule lengths come from real coin counts. Their endpoints
 // travel to the chalk marks in the frame at 00:24 (478 x 269 reference).
 const chalk=add('chalk-arc','<svg viewBox="0 0 1000 1000" preserveAspectRatio="none" fill="none" aria-hidden="true"><path/><path/></svg>');
 const strokes=$$('path',chalk);
 const marks=[
   [302,206,308,182,271,177,247,160,219,140,287,118,287,105,288,92,247,92,255,78,258,72,270,69,287,63],
   [197,203,206,196,239,183,228,168,201,145,199,142,228,129,282,108,275,102,258,92,221,77,257,71,285,63]
 ];
 let fromBars;
 function traceBars(w,h,shot,t,off){
   const alpha=off?0:pulse(t,.374,.402,.572,.681);
   put(chalk,centroid(w*.5,h*.5,w,h),alpha);
   if(alpha<.002)return;
   const bars=$$('i',meter);
   if(t<.475||!fromBars||fromBars[0]?.width!==w||fromBars[0]?.height!==h){
     const fresh=Array.from(bars,el=>focal(el));
     if(fresh.length&&fresh.every(r=>r?.w>0))fromBars=fresh.map(r=>({...r,width:w,height:h}))
   }
   if(!fromBars)return;
   for(let j=0;j<strokes.length;j++){
     const bar=fromBars[j],path=strokes[j];
     if(!bar||!bars[j]){path.style.opacity=0;continue}
     const lift=ease(t,.391+.016*j,.535+.016*j);
     const coords=marks[j].map((val,i)=>{
        const u=Math.floor(i/2)/12;
        const at=i%2?bar.y:bar.x+bar.w*(u-.5);
        const to=i%2?shot.y+shot.h*(val/269-.5):shot.x+shot.w*(val/478-.5);
        return num(mix(at,to,lift)*1000/(i%2?h:w),2)
     });
     path.setAttribute('d','M'+coords.slice(0,2).join(' ')+'C'+coords.slice(2).join(' '));
     path.style.strokeWidth=num(mix(5,1.35,lift));
     path.style.opacity=num(mix(.94,.61,lift))
   }
 }
 let current='',last=-1;
 leave(()=>{if(!committed&&a.comparison().metric===last&&base>=0)a.measureBy(base)});
 return ({t,w,h,mobile:m,rest})=>{
   const from=a.comparison().post||pair[0],compare=pair.some(p=>p.id===from.id)||!Number.isFinite(from.coins);
   const post=compare?pair[1]:from;
   const stat=(committed||t>.106&&t<.5)?1:base;
   if(stat!==last&&stat>=0){last=stat;a.measureBy(stat)}
   if(post.id!==current){
     current=focus.dataset.post=post.id;fromBars=null;
     const coins=Number(pair[1].coins)-Number(pair[0].coins);
     const count=Number(post.coins||0).toLocaleString('en-US');
     presentCover(cover,post);cover.setAttribute('aria-label','查看《'+post.name+'》的六项数据');
     $('b',cover).textContent=post.name;
     $('.imprint-label',focus).textContent=compare?'Chalice　/　两首填词':'我的投稿　/　'+post.name;
     $('div',focus).innerHTML=compare?'多了 <b> '+coins.toLocaleString('en-US')+' </b> 枚投币':'<b>'+count+'</b> 枚投币';
     $('p',focus).textContent=compare?'《像我这样的人》播放更高，《嘉宾》收到的投币更多。写《嘉宾》时，我借他受邀又被质疑的处境填词，用 ACE 的雀河音色制作人声。':post.decision||'我独立完成了声音制作、剪辑、封面和发布。';
     meter.innerHTML=(compare?pair:[post]).map(z=>'<p><span>'+esc(z.name)+'</span><i style="--votes:'+pct(z.coins/Math.max(...pair.map(p=>p.coins),z.coins,1))+'"></i><b>'+Number(z.coins).toLocaleString('en-US')+'</b></p>').join('')
   }
   const rect=focal(plate)||centroid(.32*w,.479*h,.49*w,.28*w);
   const at=frame(.94*w,h*(m?.44:.57),16/9,w*(m?.50:.296),h*(m?.285:.475));
   if(!m&&at.w>w*.486){at.w=.486*w;at.h=.2734*w}
   const wide=frame(w*(m?.984:1.068),h*(m?.462:.979),16/9,w*.5,h*(m?.339:.5));
   const step=ease(t,.15,.273),unfold=ease(t,.387,.584);
   const emerge=blend(blend(restoreAspect(rect),at,step),wide,unfold);
   const wipe=ease(t,.409,.536);
   const brightness=pulse(t,.15,.238,.473,.597);
   put(cover,emerge,brightness);
   cover.style.clipPath='none';
   cover.inert=wipe>.41;
   $('b',cover).style.opacity=num(1-ease(t,.361,.429));
   const content=pulse(t,.153,.23,.36,.433);
   words(focus,w*(m?.50:.75),h*(m?.653:h<440?.324:h<571?.331:.367),w*(m?.87:.384),content);
   words(meter,w*(m?.50:.75),h*(m?.875:h<440?.8:h<571?.738:.67),w*(m?.87:.385),Math.max(.003,content));
   if(content<.003)meter.style.visibility='hidden';
   meter.style.setProperty('--grown',num(ease(t,.18,.378)));
   meter.style.setProperty('--bar-ink',num(1-ease(t,.373,.392)));
   const isSelf=b.dataset.film==='self';
   show(1-ease(t,.149,.223),isSelf?ease(t,.394,.556):ease(t,.771,.919));
   adjust(a,'.caption,.ranking',1-step,-.101*h*step);
   fade(stand,1-ease(t,.175,.26));
   const target=cine.anchor(w,h);
   const dissolve=ease(t,.675,.939);
   const scene=blend(blend(at,wide,unfold),target,dissolve);
   const launch=pulse(t,.347,.436,.821,.935);
   const frameTime=t<.442?mix(0,24,ease(t,.36,.442)):mix(24,32,ease(t,.722,.865));
   cine.putFrame(frameTime,scene,launch,rest,m&&t>.565&&t<.78);
   // Let the ink enter from the same edge as the two metric lines. The
   // curve follows the nearer chalk mark and straightens as it clears.
   const reach=Math.sin(wipe*Math.PI);
   const edge=Array.from({length:27},(_,i)=>{
      const v=i/26;
      const u=1-wipe+reach*(.063*Math.cos(3.8*Math.PI*v)-.112*Math.sin(Math.PI*v));
      return (m?pct(v)+' '+pct(u):pct(u)+' '+pct(v))
   });
   cine.glass.style.clipPath=wipe===1?'none':'polygon('+edge.join(',')+(m?',100% 100%,0 100%)':',100% 100%,100% 0)');
   if(!isSelf)cover.style.clipPath=wipe===0?'none':'polygon('+edge.join(',')+(m?',100% 0,0 0)':',0 100%,0 0)');
   if(wipe<.41)cine.glass.style.pointerEvents='none';
   cine.glass.classList.toggle('full-picture',t>.458&&t<.93);
   cine.glass.style.setProperty('--veil',num(m?0:pulse(t,.475,.56,.70,.842)));
   const text=isSelf?0:pulse(t,.508,.557,.707,.791);
   words(ghost,w*(m?.5:.211),h*(m?.784:.502),w*(m?.865:.316),text,xy(0,(1-text)*18));
   traceBars(w,h,scene,t,isSelf);
   adjust(b,'.caption,.editor-note,.chapters,.mv-pick',isSelf?ease(t,.474,.591):ease(t,.793,.93),0)
 }
};
function restoreAspect(r){return {...r,h:r.w*.5625}}
// Match a real drawn line to a second line from another film. One is a
// chalk landscape. The other is the space between two stages of growing up.
scripts.mv=S=>{
 const {a,b,add,show,adjust,putStyle,focal}=S,left=shutter(S,a),right=shutter(S,b);
 const echo=add('frame-quote','<small>Best to You　/　雨</small><h2>雨水冲散了粉笔画。</h2>');
 const thought=add('age-title','<small>二十而已，我正要长大</small><h2>在心理短片里，<br>我把长大的压力画进了跑道。</h2>');
 // Normalised coordinates on the two existing frames at 03:28 and 01:20.
 // Both chalk trails straighten into the edges of the first running lane.
 const lineEl=add('paired-line','<svg viewBox="0 0 1000 562" preserveAspectRatio="none" fill="none" aria-hidden="true"><path pathLength="1"/><path pathLength="1"/></svg>');
 const trails=[
   [301,362,318,324,427,321,440,282,454,246,329,238,403,203,445,182,600,168,544,149,476,123,559,113,611,98],
   [635,381,553,338,697,332,520,271,404,228,450,195,528,181,580,168,627,159,566,145,470,123,576,106,613,98]
 ];
 const curve=$$('path',lineEl);
 const ribbon=(points,t)=>{
   // Trace the actual cubic curves rather than drawing a diagonal wipe.
   if(t<=.512)return 'inset(50%)';
   if(t>.661)return 'none';
   const bend=ease(t,.512,.576),lift=ease(t,.559,.661),pair=[[],[]];
   for(let i=0;i<=24;i++){
      const k=Math.min(3,Math.floor(i/6)),u=i/6-k,z=1-u;
      const sample=(line,j)=>{const start=6*k+j;return (line[start]*z*z*z+3*line[start+2]*z*z*u+3*line[start+4]*z*u*u+line[start+6]*u*u*u)};
      for(let j=0;j<2;j++){
         const start=points[j],finish=points[1-j];
         const x=mix(sample(finish,0),sample(start,0),.5+.5*bend),y=mix(sample(finish,1),sample(start,1),.5+.5*bend);
         pair[j].push(pct(mix(x/1000,-.04+i/24*1.08,lift))+' '+pct(mix(y/562,j?1.035:-.035,lift)))
      }
   }
   return 'polygon('+pair[0].concat(pair[1].reverse()).join(',')+')'
 };
 let shape='inset(50%)';
 const trace=(box,t)=>{
   const draw=ease(t,.484,.667);
   const visible=a.dataset.film!=='self'?pulse(t,.417,.461,.669,.743):0;
   put(lineEl,box,visible);
   if(visible<.002){shape=t<=.512?'inset(50%)':'none';return}
   lineEl.style.setProperty('--stroked',num(ease(t,.408,.506)));
   const pathPoints=[];
   for(const [j,node] of curve.entries()){
     const pts=trails[j].map((v,i)=>{
       const f=Math.floor(i/2)/12;
       return num(mix(v,i%2?mix(320+j*97,143+j*94,f):mix(37,1000,f),draw),1)
     });
     node.setAttribute('d','M'+pts.slice(0,2).join(' ')+'C'+pts.slice(2).join(' '));pathPoints.push(pts)
   }
   shape=ribbon(pathPoints,t)
 };
 const mask=add('framing-box','<span></span><span></span>');

 return ({t,w,h,mobile:m,rest})=>{
   const origin=left.anchor(w,h),dest=right.anchor(w,h);
   const screen=frame(w*(m?.987:.887),h*(m?.467:.748),16/9,w*.5,h*(m?.351:.514));
   const zoom=ease(t,.06,.26),hand=ease(t,.44,.59),shrink=ease(t,.70,.924);
   const r=blend(blend(origin,screen,zoom),dest,shrink);
   const filmTime=t<.277?mix(left.initial||32,88,ramp(t,.022,.22)):t<.368?mix(88,120,ramp(t,.277,.317)):mix(120,208,ramp(t,.368,.437));
   const first=pulse(t,.039,.158,.642,.69);
   if(a.dataset.film==='self'){
     left.putFrame(0,r,0,false);show(1-ease(t,.489,.641),ease(t,.76,.88));
     adjust(a,'.self-context',1-ease(t,.479,.56));adjust(a,'.self-screen',1-ease(t,.506,.645),0,1+.072*zoom)
   }else{
     left.putFrame(filmTime,r,first,rest,t<.585);
     show(1-ease(t,.095,.22),ease(t,.739,.88));
     adjust(a,'.caption,.mv-pick,.editor-note,.reel-title,.scrub-frames,.transport',1-zoom,-h*.07*zoom)
   }
   const storyTime=t<.745?80:mix(80,105,ramp(t,.756,.881));
   right.putFrame(storyTime,r,pulse(t,.48,.538,.813,.924),rest,t>=.585);
   left.glass.style.clipPath='none';
   // Keep one operable screen at the seam. Both frames can be visible.
   if(t<.585&&a.dataset.film!=='self'){
     right.glass.style.pointerEvents='none';right.glass.inert=true;left.glass.inert=false
   }else{
     left.glass.style.pointerEvents='none';left.glass.inert=true;right.glass.inert=false
   }
   const closed=pulse(t,.252,.315,.362,.428)*(a.dataset.film==='self'?0:1);
   put(mask,r,closed);
   trace(r,t);
   right.glass.style.clipPath=a.dataset.film==='self'?'inset(0 0 '+pct(1-ease(t,.476,.647))+' 0)':shape;
   const sentence=t<.298?'一场雨，冲掉了她们画的街道。':t<.41?'手机里还留着她们一起画的城。':'两条粉笔线从脚下蜿蜒到城里。';
   write($('small',echo),'Best to You　/　'+(t<.298?'下雨':t<.41?'镜头里':'重画'));
   write($('h2',echo),sentence);

   words(echo,w*.5,h*(m?.756:.069),w*.874,pulse(t,.125,.209,.526,.585)*(a.dataset.film==='self'?0:1));
   words(thought,w*.5,h*(m?.759:.067),w*.88,pulse(t,.583,.648,.756,.84));
   adjust(b,'.caption,.editor-note,.chapters',ease(t,.783,.939),0);
 }
};
scripts.film=S=>{
 const {a,b,add,show,adjust,fade,focal}=S;
 const screen=shutter(S,a);
 const blackboard=$('.slide-media',b);
 const opening=add('blackboard-clip contained',picture('assets/image27.webp'),()=>F.go('class',{part:0}),'进入同伴交往课');
 const chalk=add('transition-copy','<span class="imprint-label">心理短片　/　成人初显期</span><h2>二十岁，夹在两个阶段之间。</h2><p></p>');
 const ask=add('chalk-question','<small>同伴交往课　/　开场</small><h2><span class="keep">在这座农场里，</span><wbr><span class="keep">你想做哪种动物？</span></h2>');

 return ({t,w,h,mobile:m,rest})=>{
   const src=screen.anchor(w,h),dest=focal(blackboard)||src;
   const close=frame(w*(m?.945:.648),h*(m?.441:.735),16/9,w*(m?.5:.619),h*(m?.333:.511));
   const lift=ease(t,.045,.229),open=ease(t,.421,.649),putBack=ease(t,.739,.928);
   const full=frame(w*(m?.965:.758),h*(m?.49:.72),16/9,w*.5,h*(m?.351:.45));
   const through=blend(blend(blend(src,close,lift),full,open),dest,putBack);
   const chapter=pulse(t,.117,.174,.428,.496);
   const time=t<=.24?mix(screen.initial||80,105,ramp(t,.02,.162)):mix(105,120,ramp(t,.24,.33));
   screen.putFrame(time,through,pulse(t,.034,.169,.552,.646),rest,t<.484);
   const iris=ease(t,.474,.673);
   screen.glass.style.clipPath='none';
   put(opening,through,pulse(t,.451,.50,.81,.944));
   crop(opening,iris,.801,.574);
   const explain=screen.time<113?'我把青春期和成年期放在一条线上。中间那段留给二十岁上下、还在试着独立的人。':'给同龄人讲成人初显期，我借了丑小鸭长大前的尴尬模样。到了初中课堂，我请学生自己选一种动物来介绍自己。';
   write($('p',chalk),explain);
   write($('h2',chalk),screen.time<113?'从青春期到成年期':'丑小鸭的尴尬期');
   words(chalk,w*(m?.5:.154),h*(m?.79:.472),w*(m?.874:.224),chapter);
   words(ask,.5*w,h*(m?.748:.888),w*.842,pulse(t,.499,.64,.746,.857));
   show(1-ease(t,.071,.192),ease(t,.774,.929));
   fade(blackboard,ease(t,.824,.921));
   adjust(b,'.class-band,.teaching',ease(t,.779,.943),h*.04*(1-putBack))
 }
};

// A classroom exercise in three beats. The ID is the actual piece of the
// blackboard, not a newly drawn version. A pupil's chosen role travels with it.
function snip(el,r,part,opacity,turn=''){
 const [left,top,width,height]=part;
 put(el,r,opacity,turn);
 if(opacity<=.002)return;
 Object.assign($('img',el).style,{position:'absolute',width:pct(1/width),height:pct(1/height),left:pct(-left/width),top:pct(-top/height)})
}
const campusStory=['assets/image33.webp','我想听你说，我不念的'];
const openCampus=()=>F.zoom([campusStory]);
scripts.class=S=>{
 const {a,b,add,fade,adjust,show,putStyle,leave,focal}=S;
 const intro=a.lessonPage(),original=b.issuePage();
 let n=intro,wasIssue=null;
 const card=add('school-id contained',picture('assets/image26.webp'),()=>F.go('class',{part:1}),'看动物身份证课件');
 const fox=add('school-fox contained',picture('assets/image25.webp'),()=>F.go('class',{part:2}),'看友谊黄牌课件');
 const turn=add('school-say','<span class="imprint-label">同伴交往课　/　接龙</span><h2></h2><p></p>');
 const back=add('school-ask','<span class="imprint-label">课堂情境　/　起外号</span><h2>“他们都这样叫你，<br> 我为什么不可以？”</h2>');
 const reply=add('school-reply','<h2>“我不喜欢这个外号。<br>你可以直接<em>叫我的名字</em>。”</h2>');
 const issue=add('campus-start contained',picture(...campusStory),openCampus,'放大校园推送《我想听你说，我不念的》');
 const label=add('campus-open','<span class="imprint-label">南京师范大学　/　校心理气象站</span><h2>我想听你说</h2><p>上课时，我请学生试着说出自己的界限。大学时在心理气象站做活动，我们从一句问候开始，听同学说说新学期的心情。</p>');
 const face=$('[data-issue="1"]',b),board=$('.slide-media',a);
 const restoreSlide=()=>F.id==='class'&&/^[012]$/.test(F.params.get('part'))?Number(F.params.get('part')):intro;
 const restoreIssue=()=>F.id==='activities'&&/^[123]$/.test(F.params.get('issue'))?Number(F.params.get('issue'))-1:original;
 leave(()=>{
   if(a.lessonPage()===n)a.tryLesson(restoreSlide());
   if(b.issuePage()===wasIssue&&wasIssue!=null)b.openNews(restoreIssue())
 });
 return ({t,w,h,mobile:m})=>{
   const next=t<.096?restoreSlide():t<.30?1:2;
   if(n!==next){a.tryLesson(next);n=next}
   const issueNumber=t>.39&&t<.92?1:restoreIssue();
   if(issueNumber!==wasIssue){b.openNews(issueNumber);wasIssue=issueNumber}
   const step=ease(t,.051,.18),swivel=ease(t,.285,.42),tilt=ease(t,.534,.738),dock=ease(t,.688,.895);
   const animal=a.lessonAnimal();
   write($('h2',turn),animal==='兔子'?'“我是活泼开朗的兔子。”':'“我是活泼开朗的兔子后面的、喜欢画画的小松鼠。”');
   write($('p',turn),animal==='兔子'?'下一位同学得先说出兔子的名字和特点，才能接上自己的介绍。轮到讨论外号时，叫对方什么就有了另一层意思。':'记住前一位同学想让别人怎么称呼自己。再换个情境，讨论一个不受欢迎的外号。');
   const panel=focal(board)||frame(.82*w,h*.54,16/9,w*.5,h*.418),idHome=centroid(panel.x+panel.w*.316,panel.y,panel.w*.319,panel.h*.836);
   const r=frame(w*(m?.438:.26),h*(m?.43:.693),.665,w*(m?.5:.298),h*(m?.276:.496));
   const badge=blend(idHome,r,step);
   const school=blend(badge,centroid(w*(m?.5:.32),h*(m?.239:.46),r.w*.74,r.h*.74),swivel);
   const stretch=frame(w*(m?.77:.347),h*(m?.371:.647),.95,w*(m?.50:.247),h*(m?.25:.51));
   const toPaper=centroid(.5*w,.42*h,stretch.w*.27,stretch.w*.27);
   const open=frame(w*(m?.90:.431),h*(m?.535:.88),.631,w*(m?.5:clamp(.498-.275*h/w,.270,.315)),h*(m?.31:.488));
   const end=focal(face)||open;
   show(1-ease(t,.093,.167),ease(t,.726,.916));
   adjust(a,'.class-band,.teaching',1-ease(t,.022,.11),-h*.041*step);
   snip(card,school,[.653,.086,.323,.84],pulse(t,.092,.152,.311,.40),'rotate('+num(-4*step-14*swivel)+'deg)');
   const one=pulse(t,.121,.193,.277,.342);
   words(turn,w*(m?.5:.666),h*(m?.68:.488),w*(m?.874:.43),one,xy((1-one)*.026*w,0));
   const lift=ease(t,.272,.405);
   const rising=blend(centroid(stretch.x,h*1.04,stretch.w*.49,stretch.h*.49),stretch,lift);
   const foxR=blend(rising,toPaper,tilt);
   snip(fox,foxR,[.093,.045,.514,.948],pulse(t,.29,.376,.56,.67),'rotate('+num((1-lift)*12+tilt*17)+'deg)');
   const two=pulse(t,.302,.39,.544,.603),answer=pulse(t,.37,.464,.546,.613);
   const qx=w*(m?.5:.706),space=w*(m?.874:.466);
   words(back,qx,h*(m?.564:.336),space,two);
   words(reply,qx,h*(m?.79:.655),space,answer,xy(0,(1-answer)*h*.056));
   reply.style.setProperty('--said',num(ease(t,.415,.569)));
   const paper=blend(blend(toPaper,open,ease(t,.538,.695)),end,dock);
   put(issue,paper,pulse(t,.54,.652,.788,.899),'rotate('+num(-3*dock+tilt*6-6)+'deg)');
   issue.style.setProperty('--crop',num(dock));
   words(label,w*(m?.50:.695),h*(m?.775:.503),w*(m?.88:.36),pulse(t,.614,.68,.746,.789));
   fade(face,ease(t,.792,.875));
   adjust(b,'.field-notes,.campus-cap',ease(t,.777,.921),.058*h*(1-dock));
 }
};
scripts.activities=S=>{
 const {a,b,add,show,fade,adjust,focal,putStyle,leave}=S;
 const baseline=a.issuePage(),face=$('[data-issue="1"]',a);
 const page=add('campus-wide contained',picture(...campusStory)+'<i></i>',openCampus,'放大校园推送');
 const note=add('campus-query','<span class="imprint-label">校心理气象站　/　我想听你说</span><h2>你现在好吗？</h2><div><b>快乐</b><small>还是</small><b>失落</b></div><p>做情绪模型评测时，我经常要判断，一条回复有没有同时读出两种心情。</p>');
 const title=add('campus-echo','<h2>快乐，<i>还是</i>失落？</h2>');
 const section=$('.proofreading',b),start=+section.dataset.response;
 let issue=baseline;
 leave(()=>{if(a.issuePage()===issue)a.openNews(baseline);if(+section.dataset.response===0&&start)b.readReply(start)});
 return ({t,w,h,mobile:m})=>{
   const slot=t<.038?baseline:1;
   if(issue!==slot){issue=slot;a.openNews(issue)}
   if(t<.883)b.readReply(0);
   const org=focal(face)||centroid(w*.5,h*.5,w*.29,w*.38);
   const focused=frame(w*(m?.94:.488),h*(m?.439:.82),m?1.19:1.07,w*(m?.5:.277),h*(m?.275:.488));
   const up=ease(t,.067,.235),pan=ease(t,.087,.31),over=ease(t,.32,.455);
   const paper=blend(blend(org,focused,up),centroid(focused.x-(m?0:w*.23),focused.y-(m?h*.3:0),focused.w,focused.h),over);
   const plain=pulse(t,.066,.145,.322,.414);
   const beat=pulse(t,.119,.21,.32,.372);
   show(1-ease(t,.063,.169),ease(t,.383,.47));
   put(page,paper,plain,'rotate('+num(-3*(1-up))+'deg)');
   // At the end of the pan the two lines are exactly where they were set
   // in the original post. The marker travels with this scan.
   const pic=$('img',page),height=Math.max(paper.h,paper.w*1.581);
   const offset=pan*(height*.558-paper.h*.512);
   Object.assign(pic.style,{height:px(height),transform:xy(0,-offset)});
   const under=$('i',page);
   Object.assign(under.style,{top:px(height*.591-offset),left:pct(.412),width:pct(.18*ease(t,.196,.339))});
   const point=blend(centroid(w*(m?.5:.745),h*(m?.734:.51),w*(m?.879:.348),0),centroid(w*.5,h*.51,w*.51,0),over);
   words(note,point.x,point.y,point.w,beat);
   const spotlight=pulse(t,.336,.421,.678,.749);
   words(title,m?w*.5:mix(.79,.5,over)*w,m?mix(.71,.272,over)*h:mix(.49,.235,over)*h,w*(m?.93:.62),spotlight);
   title.style.setProperty('--answer',num(ease(t,.397,.48)));
   const second=ease(t,.44,.532);
   const clause=$('.coming-home',b);
   putStyle(clause,'clip-path','inset(0 '+pct(1-second)+' 0 0)');
   fade(clause,ease(t,.429,.50));
   adjust(b,'.review-copy,.response-select',ease(t,.709,.855),h*.032*(1-second));
   fade($('.proofreading>.eyebrow',b),ease(t,.729,.847));
   putStyle($('.proofreading blockquote',b),'translate','0 '+px(ease(t,.864,.68)*(m?.097:.084)*h))
 }
};

// Carry the underline from one way of reading to the other. At the end
// the line is the line in the live editor. Never reach into external frames.
function publicationMark(stage,holder,pattern){
 const iframe=$('iframe:not([hidden])',holder);
 if(!iframe?.contentDocument?.body)return;
 const editor=iframe.contentDocument;
 const tree=editor.createTreeWalker(editor.body,NodeFilter.SHOW_TEXT);
 while(tree.nextNode()){
   const node=tree.currentNode,k=node.nodeValue.indexOf(pattern);
   if(k<0||/^(SCRIPT|STYLE)$/.test(node.parentElement.tagName))continue;
   const item=editor.createRange();item.setStart(node,k);item.setEnd(node,k+pattern.length);
   const r=item.getClientRects()[0];if(!r||!r.width||r.x<0||r.left>iframe.offsetWidth||r.top<0||r.top>iframe.offsetHeight)continue;
   const orig=measure(iframe,stage);if(!orig)return;
   return centroid(orig.x-orig.w/2+r.left+r.width/2,orig.y-orig.h/2+r.top+r.height/2,r.width,r.height)
 }
}
scripts.emotion=S=>{
 const {a,b,stage,show,adjust,add,putStyle,focal,leave}=S;
 const paragraph=$('.proofreading',a),base=+paragraph.dataset.response;
 const pair=$$('em',paragraph);
 const sample=add('spring-read','<span class="imprint-label">笔搭子　/　朱自清《春》</span><h2><b>盼望着</b>，<b>盼望着</b>，<br>东风来了，春天的脚步近了。</h2>');
 const line1=add('hair spring-pen'),line2=add('hair spring-pen');
 const report=add('spring-mark','<p>两个“盼望着”连在一起，读者先感到人的心情，才看见春景。</p><p>我给笔搭子做了原句定位。点批注，可以回到这一句。</p>');
 const pen=add('editor-hook','<svg viewBox="0 0 480 140" preserveAspectRatio="none" fill="none" aria-hidden="true"><path pathLength="1" d="M 1 2 C 58 19 114 117 240 101 S 389 98 479 138"/></svg>');
 const align=$$('b',sample),destination=$('.real-app',b);
 let seek,lineWhere,prevSize='';
 leave(()=>{if(+paragraph.dataset.response===1)a.readReply(base)});
 return ({t,w,h,mobile:m,rest})=>{
   const split=ease(t,.258,.392),enter=ease(t,.621,.793),fly=ease(t,.575,.81);
   const now=t<.117?base:1;
   if(seek!==now){a.readReply(now);seek=now}
   show(1-ease(t,.246,.34),enter);
   adjust(a,'.review-copy,.proofreading>.eyebrow',1-ease(t,.17,.262),-h*.1*split);
   adjust(a,'.response-select',1-ease(t,.246,.331),h*.05*split);
   const focus=pulse(t,.319,.405,.6,.694);
   const lift=pulse(t,.354,.454,.569,.667);
   // Two short, separately set phrases can share a long typographic line.
   const paper=focal(destination);
   const start=centroid(w*(m?.5:.37),h*(m?.32:.486),w*(m?.895:.544),h*.27);
   const key=w+' '+h;
   if(t>.52&&(key!==prevSize||!lineWhere||rest)){
      prevSize=key;lineWhere=publicationMark(stage,b,'盼望着')
   }
   const end=lineWhere||centroid(paper.x-.36*paper.w,paper.y-.20*paper.h,50,20);
   const dx=end.x-(start.x-start.w*.5),dy=end.y-start.y;
   words(sample,start.x,start.y,start.w,focus,
     xy(dx*fly,dy*fly)+' scale('+num(1-.59*fly)+')');
   const where=centroid(w*(m?.5:.79),h*(m?.696:.56),w*(m?.85:.275),0);
   words(report,where.x,where.y,where.w,lift,xy((1-lift)*.027*w,0));
   const topCorner=centroid(start.x+start.w*.18,start.y+start.h*.008,0,0);
   put(pen,centroid(m?w*.562:w*.59,h*(m?.53:.402),w*(m?.475:.18),h*(m?.117:.152)),pulse(t,.344,.512,.583,.692));
   pen.style.setProperty('--draw',num(ease(t,.336,.514)));
   for(let i=0;i<2;i++){
     const begin=focal(pair[i]),draw=blend(begin,focal(align[i])||topCorner,ease(t,.243+i*.071,.423+i*.063));
     const under=blend(draw,centroid(end.x+i*end.w*1.31,end.y,end.w,end.h),ease(t,.558,.865));
     line(i?line2:line1,under.x-.5*under.w,under.y+.56*under.h,under.w,pulse(t,.035+i*.07,.16+i*.083,.797,.92))
   }
   adjust(b,'.walk,.next-try,.caption',ease(t,.751,.904),h*.038*(1-enter));
   const carve=ease(t,.618,.803);
   const cx=(end.x-paper.x)/paper.w+.5,cy=(end.y-paper.y)/paper.h+.5;
   putStyle(destination,'clip-path',carve===1?'none':'circle('+pct(1.62*carve)+' at '+pct(cx)+' '+pct(cy)+')')
 }
};

// The same on-device library used by the installed reader builds the diagram.
// Nothing typed in either app is requested, retained or sent here.
let cast=null,job=null;
function storyBook(){
 if(!job){
  job=new Promise(done=>{
    const script=document.createElement('script');
    script.src='originals/sanfu/engine-bundle.js';
    script.onload=()=>{
      try{
       const lib=__story.buildLibrary();
       cast={lib,card:id=>lib.find(card=>card.id===id),neighbors:c=>__story.getPrevNext(c,lib),days:c=>__story.renderStory(c,lib)};
       done(cast)
      }catch{done(null)}
    };
    script.onerror=()=>{job=null;done(null)};
    document.head.append(script)
  })
 }
 return job
}
const primary='0000018',nights='一二三四五六七';
F.castName=id=>cast?.card(id)?.arche;
if(location.hash.startsWith('#project/game'))storyBook();
const person=(id,mode='cards',day)=>F.go('game',{mode,person:id,...(day?{night:day}:{})});
const twoPi=2*Math.PI;
const polar=(x,y,r,angle)=>[num(x+Math.cos(angle)*r,2),num(y+Math.sin(angle)*r,2)];
function mapSeal(plate,id,origin=id){
 const shapes=[];
 const d=cast?.card(id)||{arche:'逐利贾',id:primary,prevId:'0000017',nextId:'0000019',domain:'财',targetName:'自己',sentimentName:'渴求',actionName:'求取'};
 const {prev,next}=cast?.neighbors(d)||{prev:{arche:'未央客',id:d.prevId},next:{arche:'守财虏',id:d.nextId}};
 const pos=Math.max(0,Number(d.id)-1),ary=cast?.lib;
 const start=-Math.PI*.5-(Math.max(0,Number(origin)-1)%208)/208*twoPi;
 const [hx,hy]=polar(250,250,214,start+twoPi*pos/208);
 for(let i=0;i<208;i++){
   const angle=start+twoPi*i/208;
   const tick=ary?ary[i].domain!==ary[(i+207)%208].domain:i<136?i%17===0:(i-136)%16===0;
   const self=i===pos,friend=i+1===Number(prev.id)||i+1===Number(next.id);
   const c=polar(250,250,214,angle),e=polar(250,250,self?179:tick?188:(i%4===1?197:203),angle);
   shapes.push('<path class="'+(self?'chosen':friend?'neighbor':tick?'division':'minor')+'" d="M'+c.join(' ')+'L'+e.join(' ')+'"/>');
   if(tick&&ary){
     const g=ary[i],name=g.domain==='void'?'空':g.domain;
     let count=1;while(count<208&&ary[(i+count)%208].domain===g.domain)count++;
     const [x,y]=polar(250,250,234,angle+Math.PI*(count-1)/208);
     shapes.push('<text x="'+x+'" y="'+y+'" dy=".35em">'+esc(name)+'</text>')
   }
 }
 plate.innerHTML='<svg viewBox="0 0 500 500" fill="none" aria-hidden="true"><circle cx="250" cy="250" r="175" stroke-dasharray="1 6"/><circle cx="250" cy="250" r="219" opacity=".64"/><g>'+shapes.join('')+'</g><circle class="pin-dot" cx="'+hx+'" cy="'+hy+'" r="4"/></svg><div class="core"><span>三符契　/　'+d.id+'</span><b>'+esc(d.arche)+'</b><i>'+esc(d.domain==='void'?d.domainName:[d.targetName,d.sentimentName,d.actionName].join('　·　'))+'</i><small>'+action('人物卡库')+'</small></div>';
 $('.core b',plate).classList.toggle('long',d.arche.length>4);
 plate.setAttribute('aria-label','查看'+d.arche+'的人物卡与关系，上下键预览其他人物');
 return {d,prev,next}
}
// The profile is read from the same published Spring sample as the editor.
// Each vertex lies on its own measured axis. The line closes into the outer
// circle of the cast. No card inherits a writer's percentages.
function signature(add){
 const axes=['语言','结构','意象','情感','创新'],scores=[88,82,94,86,80];
 const at=(i,r)=>polar(250,250,r,i*twoPi/5-Math.PI*.5);
 const path=r=>axes.map((_,i)=>(i?'L':'M')+at(i,r).join(' ')).join('')+'Z';
 const defs=axes.map((label,i)=>{
   const [x,y]=at(i,216);
   return '<path d="M250 250L'+at(i,167).join(' ')+'"/><text x="'+x+'" y="'+y+'" dy=".3em">'+label+'</text>'
 }).join('');
 const dots=scores.map((v,i)=>{
    const [x,y]=at(i,167*v/100);
    return '<circle cx="'+x+'" cy="'+y+'" r="4"/>'
 }).join('');
 const figure=add('style-chart','<svg viewBox="0 0 500 500" fill="none" aria-hidden="true"><g class="spokes">'+[.25,.5,.75,1].map(r=>'<path d="'+path(167*r)+'"/>').join('')+defs+'</g><path class="outline"/><g class="scores">'+dots+'</g></svg>',()=>F.go('product',{mode:'authors'}),'查看《春》的文风特征与相似作者');
 const poly=$('.outline',figure),spokes=$('.spokes',figure),pins=$('.scores',figure);
 const segments=90,points=Array.from({length:segments},(_,i)=>{
    const z=i*5/segments,k=Math.floor(z),v=(k+1)%5;
    const a=at(k,167*scores[k]/100),b=at(v,167*scores[v]/100);
    return [mix(a[0],b[0],z-k),mix(a[1],b[1],z-k),...at(z,214)]
 });
 let prev=-1;
 return (r,t)=>{
   const round=ease(t,.445,.58);
   const intensity=pulse(t,.267,.364,.488,.574);
   put(figure,r,intensity);
   if(t>.526)figure.style.pointerEvents='none';
   if(intensity<.002||Math.abs(round-prev)<.001)return;
   prev=round;const light=num(1-ease(t,.433,.528));
   spokes.style.opacity=light;pins.style.opacity=light;
   poly.setAttribute('d',points.map(([x,y,s,b],i)=>(i?'L':'M')+num(mix(x,s,round),1)+' '+num(mix(y,b,round),1)).join('')+'Z');
   poly.style.fillOpacity=num(.135*(1-round))
 }
}
scripts.product=S=>{
 const {a,b,add,show,fade,adjust,putStyle,focal,leave}=S;
 const original=a.demoView(),app=$('.real-app',a);
 b.prepareCards();
 const explain=add('author-marks','<span class="imprint-label">笔搭子　/　相似作者</span><h2>写得像谁？</h2><p>输入《春》，先认出朱自清，再看老舍和汪曾祺。每个名字旁边都有代表作和写法上的依据。</p>',()=>F.go('product',{mode:'authors'}),'在笔搭子里看匹配结果');
 const opposite=add('two-uses','<p>我让笔搭子从一篇文章的用词、意象和节奏出发，找到笔法相近的作者。</p><h2>换成一个愿望，<br>会遇见谁？</h2>');
 const sketch=signature(add);
 const seal=add('seal-plate','',e=>{
   // A hit on a specific notch also works as a single tap on a touch screen.
   const card=e.detail?hitAt(e):null;
   person(card?.id||selected.d.id)
 },'查看人物卡');
 seal.setAttribute('aria-keyshortcuts','ArrowDown ArrowUp');
 let selected,mapAngle=0,progress,reader=b.readCard().id,peek,hover=0,at=0;
 const old=add('kin-side previous-name','',()=>person(selected.prev.id));
 const next=add('kin-side next-name','',()=>person(selected.next.id));
 const methods=add('cast-caption','<b>208 <small>张人物卡</small></b><p>我用愿望里的对象、情绪和行动匹配人物。每个人都有前因和后果，沿着关系能读到另一个人的七夜来信。</p>');
 const orbit=add('kin-lines','<svg viewBox="0 0 1200 270" preserveAspectRatio="none" fill="none" aria-hidden="true"><path pathLength="1" d="M600 135 Q348 290 110 135"/><path pathLength="1" d="M600 135 Q850 -20 1090 135"/></svg>');
 const render=()=>{
   const origin=cast?.card(reader)?reader:primary;
   selected=mapSeal(seal,peek||origin,origin);
   for(const [btn,rel,cap] of [[old,selected.prev,'前因'],[next,selected.next,'后果']]){
      btn.innerHTML='<span>'+cap+'</span><b>'+esc(rel.arche)+'</b>';
      btn.setAttribute('aria-label',cap+'，查看'+rel.arche+'的人物卡')
   }
 };
 const hitAt=e=>{
   if(!cast||at<.581||at>.742)return;
   const r=seal.getBoundingClientRect();
   const x=(e.clientX-r.x)/r.width-.5,y=(e.clientY-r.y)/r.height-.5,rho=Math.hypot(x,y);
   if(rho<.341||rho>.518)return;
   const anchor=Number(cast.card(reader)?.id||primary)-1;
   const index=Math.round(((Math.atan2(y,x)+Math.PI*.5)/twoPi-mapAngle/360)*208+anchor);
   return cast.lib[(index+416)%208]
 };
 const explore=id=>{
   if(!id||id===selected.d.id)return;
   peek=id;render()
 };
 seal.onpointermove=e=>{
   if(e.pointerType!=='mouse'||e.buttons||F.coast.unsettled)return;
   const target=hitAt(e);clearTimeout(hover);
   if(target)hover=setTimeout(()=>explore(target.id),42)
 };
 seal.onpointerleave=()=>clearTimeout(hover);
 seal.onkeydown=e=>{
   if(!['ArrowUp','ArrowDown'].includes(e.key)||!cast)return;
   e.preventDefault();e.stopPropagation();
   explore(cast.lib[(Number(selected.d.id)-1+(e.key==='ArrowDown'?1:-1)+208)%208].id)
 };
 const refresh=e=>{
    if(reader===e.detail||!seal.isConnected)return;
    reader=e.detail;peek=null;render()
 };
 b.addEventListener('reader-person',refresh);
 render();storyBook().then(()=>{if(seal.isConnected)render()});
 // Explicit clicks and history restores take precedence over the automated reading.
 const restoreView=()=>F.id==='product'&&['authors','read'].includes(F.params.get('mode'))?F.params.get('mode'):original;
 leave(()=>{
   clearTimeout(hover);b.removeEventListener('reader-person',refresh);
   a.tryAuthor(restoreView())
 });
 return ({t,w,h,mobile:m})=>{
   at=t;
   if(reader!==b.readCard().id||peek&&(t<.497||t>.849)){reader=b.readCard().id;peek=null;render()}
   const mode=t<.062?restoreView():'authors';
   if(progress!==mode){progress=mode;a.tryAuthor(mode)}
   const mark=ease(t,.019,.16),close=ease(t,.255,.384),growing=ease(t,.438,.602);
   const bye=ease(t,.718,.887);
   const hit=pulse(t,.054,.154,.255,.308);
   const work=original==='read'||original==='authors';
   const side=work?hit:0;

   show(1-ease(t,.288,.367),ease(t,.744,.845));
   adjust(a,'.caption,.walk,.next-try',1-ease(t,.01,.132),-h*.056*mark);
   putStyle(app,'transform-origin',m?'center 15%':'right center');
   putStyle(app,'scale',num(1-mark*(m?.105:Math.max(.136,1-w*.635/Math.max(1,app.offsetWidth)))));
   putStyle(app,'translate',m?'0 '+px(h*(-.165*mark-.024*close)):px(w*close*.20)+' 0');
   putStyle(app,'clip-path',close<.002?'none':'circle('+pct(1.29*(1-close))+(m?' at 50% 41%)':' at 12% 63%)'));
   words(explain,w*(m?.50:.16),h*(m?.819:.50),w*(m?.87:.23),side);
   const compact=pulse(t,.286,.366,.467,.541);
   const anchor=centroid(w*(m?.50:.237),h*(m?.788:.508),w*(m?.86:.327),0);
   words(opposite,anchor.x,anchor.y,anchor.w,compact);
   const scale=Math.min(w*(m?.84:.464),h*(m?.52:.738));
   const pivot=centroid(.5*w,h*(m?.339:.429),scale,scale);
   const entrance=centroid(w*(m?.50:.694),h*(m?.315:.498),scale*.97,scale*.97);
   const land=focal($('.real-app',b))||pivot;
   const ring=blend(blend(entrance,pivot,growing),centroid(land.x,land.y,scale*.55,scale*.55),bye);
   const pen=blend(centroid(w*(m?.50:.528),h*(m?.316:.602),scale*.291,scale*.291),ring,ease(t,.264,.387));
   sketch(pen,t);
   const circle=pulse(t,.491,.574,.743,.828);
   put(seal,ring,circle);
   if(t<.539||t>.768)seal.style.pointerEvents='none';
   mapAngle=num(-95*(1-growing)+44*bye);
   seal.style.setProperty('--angle',mapAngle+'deg');
   seal.style.setProperty('--inscription',num(pulse(t,.493,.557,.724,.784)));
   const holder=pulse(t,.554,.607,.705,.753);
   const ly=m?.665:.432;
   const lx=m?.238:w<1030?.15:.182;
   words(old,w*lx,h*ly,w*(m?.326:.19),holder);
   words(next,w*(1-lx),h*ly,w*(m?.326:.19),holder);
   put(orbit,centroid(w*.5,h*ly,w*(m?.464:.616),h*(m?.089:.367)),holder);
   orbit.style.setProperty('--length',num(ease(t,.466,.602)));
   words(methods,w*.5,h*(m?.839:.885),w*(m?.872:.79),pulse(t,.515,.602,.709,.77));
   adjust(b,'.walk,.caption,.next-try',ease(t,.8,.931));
   const focus=$('.real-app',b);
   putStyle(focus,'clip-path',bye>.999?'none':'circle('+pct(1.16*bye)+' at 50% 50%)')
 }
};

// A single letter passes under the reading line. Each fragment opens its
// exact night in the native reader. The topography of the letter at the end
// is traced from the piece of paper on the front of the Tidings sleeve.
const sampleLetters=[
 '你把历年自己喂进一个账号，说让世界记住我。',
 '第二天那物又更了，写的全是你的口气，可你今天什么都没想说。',
 '第三天有人扒出那物是空壳，你本该澄清，手却没动，澄清了，谁还记你。',
 '第四天你妈打电话，说看见那物里的你，真精神。',
 '第五天那物接了香火，台上是你的脸你的话，台下没人问真人去哪。',
 '第六天那物替你“活”到深夜，声音比你还稳。',
 '第七夜那物还在更，热闹得很，没人问真人睡没睡。'
];
function letterArt(S){
 const paper=S.add('floating-note','<svg viewBox="-8 -8 116 106" preserveAspectRatio="none" aria-hidden="true"><path class="skin"/><g class="ruled">'+Array.from({length:8},()=>'<path/>').join('')+'</g><path class="margin"/><path class="edge"/></svg>');
 const rule=$$('.ruled path',paper),border=$('.skin',paper),margin=$('.margin',paper),hem=$('.edge',paper);
 let old=-1;
 return (rect,alpha,warp,angle=0,tx=0)=>{
    put(paper,rect,alpha,'rotate('+num(angle)+'deg)');
    if(alpha<.004||Math.abs(old-warp)<.0007)return;
    old=warp;
    const p=(x,y)=>mix(x,y,warp);
    const top='M'+p(3,39)+' 2 Q'+p(49,73)+' '+p(2,14)+' 98 2',edge=' Q'+p(98,95)+' 67 '+p(98,58)+' 89';
    border.setAttribute('d',top+edge+' Q'+p(52,50)+' '+p(89,74)+' '+p(3,0)+' '+p(89,60)+' Q'+p(3,45)+' '+p(44,52)+' '+p(3,39)+' 2Z');
    hem.setAttribute('d',top+edge);
    const at=(u,v)=>{
      const x=3+95*u,y=2+87*v;
      const l=39+12*v-50*v*v,r=98-2*v-38*v*v;
      return num(p(x,l+u*(r-l)),2)+' '+num(p(y,2+v*(58+u*29)+20*u*(1-u)*(1-v)),2)
    };
    rule.forEach((line,i)=>{
      const v=.19+i*.086;
      line.setAttribute('d','M'+at(.216,v)+'Q'+at(.534,v)+' '+at(i===7?.58:.876,v))
    });
    margin.setAttribute('d','M'+at(.158,.092)+'Q'+at(.212,.55)+' '+at(.158,.93))
 }
}
const nativeTrack=()=>window.portfolioTracks51[F.vinyl?.()?.index||0];
function toggleRecord(){
 const v=F.vinyl();
 F.go('music',{track:v.index+1});
 const btn=$('#music [data-control="play"]');
 if(btn&&!v.playing)btn.click()
}
const square=(p,x,y)=>centroid(x,y,p,p);
const tideSlip=art=>centroid(art.x-.03*art.w,art.y-.162*art.h,.379*art.w,.347*art.h);
scripts.game=S=>{
 const {a,b,show,putStyle,add,adjust,focal,fade}=S;
 const app=$('.real-app',a),sleeve=$('.music-cover',b);
 let id=primary,night=1;
 const sheet=add('night-strip','<div class="letter-hand"><header><small>三符契　/　七夜来信</small><b></b></header><div class="night-window"><div class="letter-roll"></div></div><div class="letter-access"></div></div>');
 const strip=$('.letter-roll',sheet),windowBox=$('.night-window',sheet);
 const open=document.createElement('button');open.className='plain';open.type='button';
 open.onclick=()=>person(id,'reader',night);$('.letter-access',sheet).append(open);
 const art=add('music-incoming contained',picture('assets/'+nativeTrack().cover),toggleRecord,'播放当前唱片');
 const paper=letterArt(S);
 const caption=add('song-opening','<span class="imprint-label"></span><h2></h2><p></p><span class="cue-link">'+action('播放全曲','play')+'</span>',toggleRecord);
 let row=[],mark='',stanza=0,source='',rendered='',initial=true,target=-1;
 const prepare=()=>{
    if(!sheet.isConnected)return;
    const current=a.readCard();
    const card=cast?.card(current.id);
    id=card?.id||primary;
    const name=card?.arche||'逐利贾';
    $('header b',sheet).textContent=name;
    let pieces=sampleLetters;
    if(card&&id!==primary){
      pieces=cast.days(card).map((day,i)=>{
         const paras=day.text.trim().split('\n'),body=paras[0].startsWith('人群里，有个人和你缠在一处')?paras[1]||paras[0]:paras[0];
         const sentences=body.split(/(?<=[。？！])/);
         const line=i===0&&card.domain!=='void'&&sentences[1]&&sentences[1].length>8?sentences[1]:sentences[0];
         if(line.length<=45)return line;
         const cut=Math.max(line.lastIndexOf('，',42),line.lastIndexOf('。',42));
         return cut>14?line.slice(0,cut)+'…':line
       })
    }
    strip.replaceChildren();row=[];
    pieces.forEach((sentence,i)=>{
       const item=dom('button','one-letter','<i>'+F.nightMark(i+1)+'</i><span>第'+nights[i]+'夜</span><b>'+esc(sentence)+'</b>');
       item.type='button';item.onclick=()=>person(id,'reader',i+1);item.tabIndex=-1;
       row.push(item);strip.append(item)
    });
    mark=current.id;stanza=0;initial=false;
    if(target>=0)roll(target)
 };
 const roll=u=>{
    target=u;
    const key=clamp(Math.round(u),0,row.length-1);
    if(!row.length||!row[key])return;
    night=key+1;
    if(stanza!==night){
       open.innerHTML=action('读第'+nights[key]+'夜的信');stanza=night
    }
    const middle=i=>row[i].offsetTop+row[i].offsetHeight*.5;
    const upper=clamp(Math.floor(u),0,row.length-1),lower=Math.min(upper+1,row.length-1);
    const base=mix(middle(upper),middle(lower),u-upper);
    strip.style.transform=xy(0,windowBox.clientHeight*.5-base);
    row.forEach((entry,i)=>{
       const d=Math.abs(i-u);
       entry.style.setProperty('--weight',num(1-ease(d,.075,1.058)));
       if(i===key)entry.setAttribute('aria-current','true');
       else entry.removeAttribute('aria-current');
       const tick=Math.abs(middle(i)-base)<windowBox.clientHeight*.412;
       entry.style.pointerEvents=tick&&sheet.style.visibility==='visible'?'auto':'none'
    })
 };
 const refresh=()=>{if(cast&&mark!==a.readCard().id)prepare()};
 a.addEventListener('reader-person',refresh);S.leave(()=>a.removeEventListener('reader-person',refresh));
 prepare();storyBook().then(prepare);
 const legacy=int=>int<.022?0:int<.103?mix(0,1,ramp(int,.022,.103)):int<.282?mix(1,5,ramp(int,.103,.282)):mix(5,6,ramp(int,.282,.348));
 return ({t,w,h,mobile:m})=>{
   const deck=F.vinyl?.(),track=nativeTrack();
   if(mark!==a.readCard().id&&cast)prepare();
   if(source!==track.cover){
     source=track.cover;F.focusPrint($('img',art),'assets/'+source);
     const [name,alt]=track.title.split(' · ');
     $('.imprint-label',caption).textContent='止焰息流　/　AI 音乐';
     $('h2',caption).innerHTML=esc(name)+(alt?'<i>'+esc(alt)+'</i>':'');
     $('p',caption).textContent=deck?.index?'我以「止焰息流」发布音乐。唱片里收了四首歌，可以从这里听完。':'在《潮信》的封面里，一张信纸落进海里。歌里有两个声音，一人唱出一句，另一个人接着唱完自己的话。';
     art.setAttribute('aria-label','播放《'+name+'》全曲')
   }
   const take=ease(t,.041,.174),fold=ease(t,.474,.668),land=ease(t,.722,.92);
   // The fold begins at the reader's own window and ends on the album art.
   const start=focal(app),dest=focal(sleeve)||square(.35*w,.277*w,.5*h);
   const close=centroid(w*.5,h*.5,w*(m?.907:.758),h*(m?.862:.894));
   const paperFrom=blend(start,close,take);
   const size=Math.min(w*(m?.84:.49),h*(m?.497:.898));
   const first=square(size,w*(m?.5:Math.min(.331,.552-size*.5/w)),h*(m?.302:.498));
   const stage=blend(first,dest,land);
   const scene=blend(square(size*1.42,w*.5,h*.523),stage,ease(t,.535,.727));
   const slip=deck?.index?centroid(scene.x,scene.y,.22*scene.w,.20*scene.h):tideSlip(scene);
   const draw=pulse(t,.032,.142,.478,.566);
   const corner=blend(paperFrom,slip,fold);
   put(sheet,paperFrom,draw,'scale('+num(1-fold*.42)+') rotate('+num(-fold*16)+'deg)');
   sheet.style.clipPath='inset('+pct(.5*(1-take))+' 0 '+pct(.5*(1-take))+' 0)';
   sheet.inert=draw<.52;
   if(draw>.002)roll(legacy(t-.123));
   const circle=ease(t,.524,.717);
   put(art,scene,pulse(t,.528,.648,.829,.951),'rotate('+num((circle-1)*21)+'deg)');
   crop(art,circle,.47,.338);
   const wave=blend(centroid(paperFrom.x,paperFrom.y,paperFrom.w*.70,paperFrom.h*.71),slip,fold);
   wave.y+=Math.sin(fold*Math.PI)*h*.121;
   wave.x-=Math.sin(fold*Math.PI)*w*.067;
   paper(wave,pulse(t,.465,.558,.618,.687),ease(t,.482,.653),Math.sin(fold*Math.PI)*-27);
   const appear=pulse(t,m?.611:.66,m?.693:.724,.753,.84);
   words(caption,w*(m?.50:.763),h*(m?.766:.509),w*(m?.87:.345),appear,xy(0,(1-appear)*20));
   show(1-ease(t,.043,.16),ease(t,.772,.919));
   adjust(a,'.caption,.walk,.next-try',1-ease(t,.01,.092),-take*16);
   putStyle(app,'clip-path','inset(0 '+pct(take*.5)+' 0 '+pct(take*.5)+')');
   fade(sleeve,ease(t,.84,.926));
   adjust(b,'.player51,.lp-name',ease(t,.814,.928),0,1,(1-land)*w*.051)
 }
};
scripts.music=S=>{
 const {a,b,show,fade,adjust,putStyle,focal}=S;
 const paper=letterArt(S),art=$('.music-cover',a),fold=$('.fold-mail',b);
 return ({t,w,h,mobile:m})=>{
   const sleeve=focal(art)||square(w*.4,.3*w,h*.44);
   const mail=focal(fold)||centroid(w*.27,h*.45,.18*w,.12*w);
   const lift=ease(t,.067,.686),thread=ease(t,.353,.875);
   const from=F.vinyl()?.index?centroid(sleeve.x,sleeve.y,.26*sleeve.w,.25*sleeve.h):tideSlip(sleeve);
   const stop=centroid(mail.x,mail.y,mail.w*.826,mail.h*.672);
   const sheet=blend(from,stop,lift),open=Math.sin(Math.PI*lift);
   sheet.x+=open*w*(m?.2:.174);
   sheet.y+=open*h*(m?.116:.101);
   sheet.w*=1+open*.62;sheet.h*=1+open*.62;
   show(1-ease(t,.152,.534),ease(t,.452,.83));
   adjust(a,'.player51,.lp-name',1-ease(t,.047,.318),-lift*48);
   adjust(b,'.address,.other-places',ease(t,.578,.932),52*(1-thread));
   putStyle($('.lid',fold),'transform','scaleY('+num(1-2*Math.sin(thread*Math.PI))+')');
   adjust(b,'.stationery',ease(t,.758,.921));
   paper(sheet,pulse(t,.071,.235,.608,.78),1-lift,open*13-6*lift);
 }
};

})();
