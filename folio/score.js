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
const warmFiles=new Map(),frameSources=new Map();
function quickSheet(id){
 if(!frameSources.has(id)){
   const bytes=Uint8Array.from(atob(instantSheets[id]),c=>c.charCodeAt(0));
   frameSources.set(id,URL.createObjectURL(new Blob([bytes],{type:'image/webp'})))
 }
 return frameSources.get(id)
}
F.quickSheet=quickSheet;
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
// The floating shot and the in-page player share the same crop. Even if
// the mp4 is still seeking, the image under the controls is this frame.
F.drawStill=(node,id,t)=>{
 const [file,gap,count]=mediaFiles[id];
 const cell=clamp(Math.round(t/gap),0,count),hd=warmFiles.get(file);
 const src=F.frameFor(id,t),sheet='folio/'+file+(hd?.naturalWidth?'-scan.webp':'-timeline.jpg');
 const position=cell%8*100/7+'% '+Math.floor(cell/8)*100/8+'%';
 node.style.backgroundImage=(src?'url("'+src+'"),':'')+'url("'+sheet+'"),url("'+quickSheet(id)+'")';
 node.style.backgroundSize=(src?'cover,':'')+'800% 900%,800% 900%';
 node.style.backgroundPosition=(src?'center,':'')+position+','+position;
 node.style.backgroundRepeat='no-repeat'
};
function shutter(S,el){
 const {add,focal,leave,fade}=S,id=el.id;
 const [file,gap,count,title]=mediaFiles[id];
 const movie=$('video',el),original=$('.moving-picture',el);
 let shot=null,hold=null,decoded=-1,lastKey='',chosen=null,approaching=false,previewing=false;
 // Seek once, while the moving frame still covers the destination. A
 // reverse sweep or a direct jump to a chosen time keeps its own position.
 function arrive(progress,at){
   if(progress<.765){approaching=true;return}
   if(!approaching||progress<.823)return;
   approaching=false;
   if(F.id!==id||!movie.paused||hold!==null||el.dataset.film==='self')return;
   const saved=F.params.has('t')?Number(F.params.get('t')):NaN;
   el.setShot?.(Number.isFinite(saved)?saved:at)
 }
 function restoreClock(){
   if(previewing){previewing=false;el.showTime?.(movie.currentTime)}
 }
 leave(restoreClock);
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
   if(power<=.84)restoreClock();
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
     F.drawStill(mask,id,t);
     still.style.opacity=shot===decoded?'1':'0';
     write($('time',view),stamp(t));write($('b',view),desc?.[1]||title);
     view.setAttribute('aria-label','从 '+stamp(t)+' 播放 '+title);glass.setAttribute('aria-label',title+' · 从 '+stamp(t)+' 播放');
   }
   // A passing wheel event cannot seek a running video or start audio.
   if(rest&&movie.paused&&power>.23&&hold==null){
      el.setShot?.(t);paint()
   }
   if(power>.84&&movie.paused){previewing=true;el.showTime?.(t)}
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
 return {anchor,arrive,putFrame,glass,view,mask,locate,initial:el.currentShot?.()||0,source:movie,get time(){return shot},get text(){return chosen},get pinned(){return hold!==null}}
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
   cine.arrive(t,31);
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
   cine.arrive(t,32);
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
   // Hold the lane until the player is in place. The following gesture,
   // in the film itself, moves on to the diagram at 01:45.
   right.arrive(t,80);
   right.putFrame(80,r,pulse(t,.48,.538,.813,.924),rest,t>=.585);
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

// Low-resolution copies of the same three local scan sheets. Decode a
// single sheet when it is first needed and share the URL across scrubs.
const instantSheets={
 "video": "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",
 "mv": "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d8sqlmiguf8a3giHONkPOOENTkNJlW51R5/rM5NMkhWtED1dqkUedFbo/iBofgINqvVXCBM31ovwhyzVRvEQoaIyp2t5htv+yFM6Xal9HjsCe1MroJzyUXNrjmwKV+cipNEd18SWLyrFi4YmkSCOVLen9QAmUTKwGEOIuT8v08DyJakly04XXlyklOM+k9M/eR+fknyjlC65RwKFDozAgoetXWfl0MIi7DW52iDBQs662dr+aSdjqQfDmc+eBdElJjlwRHYnzyZV6Q06VW9+SktFUt5BpfsqazVZFj8nLPgIq5LabjFCkZdDqzVrflllUXchguLqXpYyrbIpIN9Db0uV0I1EbmU83veedMSVLogfUNQd1t0FgAZhZTkFTV6UUx977q9sPugk/nrebO113l6mbPfkfnj/bda520++2ytnlTmXhyaergPa93owWfgjhGoEiD3xUszICt/AbCtq/SDbyGA92aZhy0UMFv+6xlgVCsPAgpfQwY4Rkcu90PEN7aR/8sMQ++/LDfldk+YgomJTSde6Dgjz6G8bRAb/DfHsV25OxMjB17obbVknH6IDgE/Z0vTzHbvFck4NukV9VBXgtvK72X/PjeRuRJxRWkCW02XgC6SJQpnNEkksvV4mzW7qkIeiu1vgtarvYmf97THxYq+Ntzf5fsVgF6LkuQgldKxEukhD++4b3doeZJGAmVOvBeZe5Dsc8w6iDZwE/02PdJxmfXfqblVQ281J5uehcZymcy22NaixS6f3J9/o9eAbH6loXh0iD+JotGS6zZICmkwotfL3trPDmRM0IiVD5lm6mejiETl8yboL/PSBGMfyo7gfhMliwBsC95BvZQ9xV7ubsfa2daAPahAUN2SsTNiSf5FTiR0YplTatypN+JJUodyQUKrcesDo1cqLilU0usavSS3HexBOWXCesK/KNHnnFX2387M1iHizEEmG/LQXUI4b5wFjrfYZlV5RK6HcoZO1EAF9QPI9GhzBqJ1saND8kImUaYPUHdwKzYmKBw5WRubRty1ONJUOWfMtC+pwCYD53Wom9xU5fqcWzDKvkbKagHrHNe2uAL9ZuoNSvPmNa6O1OopjdG+3puJgXUNcUJ4qtKqLJAygSwBl7CJhxcfIqMTX4uAz3GpNLKZw46ZBshY70coXtlj2GtYNkXcMOFKRjLYdgf+9nHgqAGwApPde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",
 "film": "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"
};
})();
