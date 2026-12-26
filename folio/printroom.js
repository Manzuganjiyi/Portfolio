/* printroom */
(()=>{
'use strict';
const F=window.Folio,{$,$$,dom,pad,icon,section,esc,note,quiet,animate}=F;
const {clamp,mix,ease,pct,mark,aim,update}=F.desk;
const {prints,art,checks,voice,comic}=F.studioPrints;
const img=F.printImage;
const label=i=>['中秋初稿','中秋改稿','国庆 · 双圆','国庆 · 中轴','国庆 · 握手'][i];
const desc=[
 '中秋海报做了两稿。第一稿里，月亮上方伸来两只手，一只是人的手，另一只由光点组成。',
 '改稿时，我把两只手画成迎面走来的两队人。中间握手的地方，刚好露出一弯月亮。',
 '国庆稿换成青山和红日。把中间的空隙再拉开一点，能读出 10·01。',
 '同一个日期，这次我把它放在日轮里。路、城门和太阳落在一条中轴线上。',
 '我把日期放大，让数字伸出画面。红绿两条色带从纸边伸进来，又在中间握了一次手。'
];
const posterNo=p=>Math.max(0,F.prints.indexOf(p.get('print')));
F.startView.posters=p=>posterNo(p)/4;
F.views.posters=()=>{
 const el=section('posters',
   '<div class="gallery-run">'+
   '<header class="desk-line print-caption"><h1>中秋与国庆</h1><div class="print-seq">TTC　/　节日海报设计稿</div>'+note('构图草稿')+'</header>'+
   '<div class="print-leaves">'+prints.map(([k,holiday,title],i)=>
      '<button class="sheet-fold" data-no="'+i+'" data-chase><span class="sheet-fibre">'+img(art[i][0],title)+'<i></i></span></button>').join('')+
      '<div class="print-glass" aria-hidden="true"><img alt=""><i></i></div></div>'+
   '<footer class="print-label"><div class="print-meta"><div><span></span><i></i><b></b></div><h2></h2></div>'+
   '<p></p><button class="desk-link" data-blowup>看原图'+icon('zoom')+'</button></footer></div>');
 const room=$('.print-leaves',el),leaves=$$('.sheet-fold',room),glass=$('.print-glass',room),glassImg=$('img',glass);
 const meta=$('.print-meta',el),descEl=$('.print-label p',el);
 const r=leaves.map((e,i)=>i===0?2/3:9/16);
 let pos=0,who=-1,size='',w=0,h=0,rects=[];
 const unglass=()=>room.classList.remove('reading-print');
 const save=()=>{if(F.id==='posters'&&F.params.get('print')!==F.prints[who])F.query({print:F.prints[who]})};
 function select(i){
    if(who===i)return;
    const changed=who>=0;who=i;el.dataset.print=prints[i][0];unglass();
    leaves.forEach((b,j)=>{
      b.setAttribute('aria-pressed',j===i);
      b.setAttribute('aria-label',(j===i?'放大':'查看')+label(j)+'，'+prints[j][2]);
    });
    update($('span',meta),pad(i+1)+' / 05');update($('b',meta),label(i));update($('h2',meta),prints[i][2]);
    update(descEl,desc[i]);
    if(changed)[meta,descEl].forEach(n=>{n.getAnimations().forEach(a=>a.cancel());animate(n,[{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:340})});
    F.focusPrint(glassImg,art[i][0]);
 }
 // Lay the actual paper faces side by side. Their projected widths, not
 // five equal slots, determine the edges of the open accordion.
 function lay(t,force=false){
   const width=room.clientWidth,height=room.clientHeight;
   if(!width||!height){pos=t;select(Math.round(pos));return}
   if(!force&&pos===t&&width===w&&height===h)return;
   pos=t;w=width;h=height;
   select(Math.round(t));unglass();
   const narrow=w/h<1.38;
   const H=Math.min(h*.972,w*(narrow?1.14:.494));
   const gap=clamp(w*.012,7,24);
   const sizes=r.map((ratio,i)=>{
     const z=i-t,d=Math.abs(z),q=ease(d,0,1);
     const ang=(narrow?56:34)*q+clamp(d-1,0,3)*(narrow?4:8);
     const ht=H*(1-(narrow?.15:.083)*q-clamp(d-1,0,3)*.052);
     return {z,d,q,ang,ht,width:ht*ratio}
   });
   const get=(o,extra=0)=>o.width*Math.cos((o.ang+o.q*extra)*Math.PI/180);
   let factor=0;
   if(!narrow){
     let lo=-19,hi=17;
     for(let j=0;j<8;j++){
       let e=(lo+hi)/2;
       if(sizes.reduce((a,v)=>a+get(v,e),gap*4)>w*.943)lo=e;else hi=e
     }
     factor=(lo+hi)/2;
   }
   let edge=0;
   for(const o of sizes){
     o.pw=get(o,factor);o.center=edge+o.pw/2;edge+=o.pw+gap
   }
   const pivot=mix(sizes[Math.floor(t)].center,sizes[Math.ceil(t)].center,t%1);
   const align=narrow?w/2-pivot:(w-edge+gap)/2;
   rects=sizes.map((o,i)=>{
     const e=leaves[i],{z,d,q,width,center,ht}=o;
     const rot=(o.ang+q*factor)*Math.sign(z);
     const perspective=ht*4.75;
     const left=center+align-width/2+(Math.sin(rot*Math.PI/180)*o.pw*width/(4*perspective));
     const top=(h-ht)/2+Math.sin(d*1.4)*ht*.018;
     Object.assign(e.style,{width:width.toFixed(2)+'px',height:ht.toFixed(2)+'px',
        transform:'translate3d('+left.toFixed(2)+'px,'+top.toFixed(2)+'px,0) perspective('+perspective.toFixed(1)+'px) rotateY('+rot.toFixed(2)+'deg)',
        zIndex:10-Math.round(d*2)});
     mark(e,'--sheen',(q*.23+.053*clamp(d-1,0,3)).toFixed(3));mark(e,'--shore',z<0?'to left':'to right');
     return {left,top,width,ht}
   });
 }
 const to=i=>{unglass();F.coast.setLocal('posters',i/4,true);if(quiet()){lay(i);save()}};
 const open=()=>F.zoom(art,who);
 leaves.forEach((b,i)=>{
    b.onclick=()=>who===i?open():to(i);
    b.onkeydown=e=>{
      if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
      const j=clamp(who+(e.key==='ArrowLeft'?-1:1),0,4);
      if(j!==who){e.preventDefault();e.stopPropagation();to(j);leaves[j].focus({preventScroll:true})}
    };
    b.onpointerleave=unglass;
    aim(b,(x,y,e)=>{
      if(i!==who||Math.abs(pos-i)>.002||w<680||e.buttons)return;
      const r=rects[who];if(!r)return;
      room.classList.add('reading-print');
      const s=glass.offsetWidth,mag=2.6,px=r.left+r.width*x,py=r.top+r.ht*y;
      const gx=clamp(px-s/2,0,w-s),gy=clamp(py-s/2,0,h-s);
      glass.style.transform='translate3d('+gx+'px,'+gy+'px,0)';
      glassImg.style.width=r.width*mag+'px';glassImg.style.height=r.ht*mag+'px';
      glassImg.style.transform='translate3d('+(px-gx-x*r.width*mag)+'px,'+(py-gy-y*r.ht*mag)+'px,0)'
    })
 });
 $('.print-label [data-blowup]',el).onclick=open;
 room.onpointerdown=unglass;
 const show=p=>lay(posterNo(p),true);
 F.routes.posters=()=>show(F.params);
 el.flowAt=(u,o)=>{
    if(o.hand||o.settled){lay(4*u);if(o.settled)save()}
 };
 el.restAt=(u,d,origin)=>{
   let n=Math.round(u*4);
   if(d&&Math.abs(u-origin)>.067&&n===Math.round(origin*4))n+=d;
   return clamp(n/4)
 };
 el.approach=(u,k)=>{if(!F.params.has('print')&&Math.abs(k)<.93)lay(4*u)};
 el.onShelve=unglass;
 el.expose=t=>lay(clamp(t,0,4));
 new ResizeObserver(()=>lay(pos,true)).observe(room);
 F.focusPrints(el);lay(0);return el
};
})();
/* End poster run */
(()=>{
'use strict';
const F=window.Folio,{$,$$,section,dom,note,icon,esc,animate,pad}=F;
const {aim,pct,clamp,mark,ease,update}=F.desk;
const {checks,voice,comic}=F.studioPrints;
const drafts=voice.map(([s],i)=>[s.replace('voice-','draft-'),checks[i][0]+'　/　初稿']);
const edits=[
 ['不因谁在场，<br>改变对人的基本评价。','评价，经得起当面说。','我在画面里留了一把空椅子。想一想，如果同事就坐在那里，这句评价还说得出口吗？'],
 ['这是事实，<br><span class="joined">还是你的<del>判断</del><ins>揣测</ins>？</span>','','候选人说这次不合适。消息传了两次，就成了“没诚意”。我在标题里改了两个字。'],
 ['如果全过程<br>都摆出来，<br>你还会这样解释吗？','全过程公开，<br>你的解释站得住吗？','进度条上已经写了工作步骤，我把标题从三行缩到两行。'],
 ['如果所有相关的人<br>都在场，<br>你还会这样表达吗？','这句话，<br>能代表 TTC 吗？','第四张原本也在问“谁在场”。改成视频会议以后，问题变成了谁能代表公司发言。']
];
const voices=[0,1,2,3],choice=p=>{const k=+p.get('voice');return Number.isInteger(k)&&k>0&&k<5?k-1:0};
F.startView.culture=p=>voices.indexOf(choice(p))/3;
F.views.culture=()=>{
 const el=section('culture','<div class="story-board">'+
  '<header class="desk-line print-caption"><h1>公开可接受</h1><div class="print-seq">TTC　/　企业文化海报</div>'+note('漫画和改稿')+'</header>'+
  '<div class="paired-sheets">'+
  '<figure class="comic-print"><button data-action="comic" data-chase aria-label="放大六格漫画初稿"><span>'+F.printImage(comic[0],'拒绝一次机会，就成了“没诚意”？')+'</span></button>'+
  '<figcaption><button class="desk-link" data-action="comic">六格漫画初稿'+icon('zoom')+'</button></figcaption></figure>'+
  '<div class="proof-subject"><div class="proof-menu"><span class="proof-id"></span><span class="proof-kind"></span></div>'+
   '<div class="redline"><p></p><h2></h2><div></div></div>'+
   '<nav class="proof-choices" aria-label="四张海报">'+checks.map(([k],i)=>'<button data-voice="'+(i+1)+'"><span>'+pad(i+1)+'</span>'+k+'</button>').join('')+'</nav></div>'+
  '<figure class="compare-print"><div class="versions" data-interactive>'+
    '<img class="first-copy" alt=""><div class="pasteup"><img class="next-copy" alt=""></div>'+
    '<i class="straightedge"><b>⟨　⟩</b></i>'+
    '<input type="range" min="0" max="100" value="45" step="1" aria-label="左右拖动，对照海报初稿和改稿">'+
   '</div><figcaption><button class="desk-link" data-edge="100">初稿</button><button class="desk-link" data-detail>放大对照'+icon('zoom')+'</button><button class="desk-link" data-edge="0">改稿</button></figcaption></figure>'+
  '</div></div>');
 const left=$('.comic-print>button',el),comicImg=$('img',left),panel=$('.redline',el),range=$('input',el),compare=$('.versions',el);
 const choices=$$('[data-voice]',el);
 F.focusPrints(el);
 let picked=-1,split=40,auto=true,entered=-1,prev=-1,swiping=false;
 const save=()=>{if(F.id==='culture')F.query({voice:picked+1,split})};
 const part=(v,record=false)=>{
   split=Math.round(clamp(v,0,100));range.value=split;mark(compare,'--divide',split+'%');
   range.setAttribute('aria-valuetext','初稿 '+split+'%，改稿 '+(100-split)+'%');
   if(record){auto=false;save()}
 };
 const show=i=>{
   if(i===picked)return;
   const change=picked>=0;picked=i;
   const [from,to,copy]=edits[i];
   const before=$('.first-copy',compare),after=$('.next-copy',compare);
   before.alt=drafts[i][1];after.alt=checks[i][1];
   F.focusPrint(before,drafts[i][0]);F.focusPrint(after,voice[i][0]);
   choices.forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
   update($('.proof-id',el),pad(i+1)+' / 04');update($('.proof-kind',el),checks[i][0]);
   $('.redline p',el).innerHTML=to?from:'';
   $('.redline h2',el).innerHTML=to||from;
   update($('.redline div',el),copy);
   if(change)for(const node of [panel,before,after]){
     node.getAnimations().forEach(a=>a.cancel());animate(node,[{opacity:.45,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:340})
   }
 };
 // Six frames remain readable in their original arrangement. Moving close
 // looks into the cell under the reader's hand, with one-to-one registration.
 const leave=()=>{entered=-1;comicImg.style.transform='none'};
 aim(left,(x,y,e)=>{
   if(e.buttons||e.clientX===0)return;
   const col=+(x>.5),row=y<.31?0:y>.629?2:1,key=col+row*2;
   if(key===entered)return;
   entered=key;
   const px=col?97:3,py=[11,44,95][row];
   comicImg.style.transformOrigin=px+'% '+py+'%';comicImg.style.transform='scale(1.87)'
 });
 left.onpointerleave=leave;left.onblur=leave;
 choices.forEach((b,i)=>b.onclick=()=>{
   show(i);part(20);auto=false;save();F.coast.setLocal('culture',voices.indexOf(i)/3)
 });
 range.onpointerdown=()=>{auto=false;swiping=true};
 range.onpointercancel=range.onpointerup=()=>{swiping=false};
 range.oninput=()=>part(+range.value);
 range.onchange=()=>part(+range.value,true);
 $$('[data-edge]',el).forEach(b=>b.onclick=()=>{
   compare.classList.add('ease-cut');part(+b.dataset.edge,true);
   clearTimeout(compare.t);compare.t=setTimeout(()=>compare.classList.remove('ease-cut'),450)
 });
 $('[data-detail]',el).onclick=()=>F.zoom([voice[picked],drafts[picked],comic],split>50?1:0);
 F.routes.culture=()=>{
   show(choice(F.params));const set=F.params.has('split');auto=!set;
   part(set&&Number.isFinite(+F.params.get('split'))?+F.params.get('split'):20);
   if(F.params.get('comic')==='1')F.actions.comic()
 };
 el.proofIndex=()=>picked;el.proofValue=()=>split;
 el.flowAt=(u,o)=>{
   if(!o.hand||o.k!==0||swiping||prev===u)return;
   leave();
   const i=voices[clamp(Math.floor(u*3+.5),0,3)];
   if(i!==picked){auto=true;show(i)}
   if(auto){const f=u*3-Math.round(u*3);part(85-80*ease(f,-.44,.24))}
   prev=u;
   if(o.settled||Math.abs(u*3-Math.round(u*3))<.032)save()
 };
 el.onShelve=leave;show(0);part(20);return el
};
})();
/* End culture proofs */
(()=>{
'use strict';
const F=window.Folio,{$,$$,icon,section,note,animate}=F;
const {aim,clamp,ease,pct,mark,update}=F.desk;
const {sheets,projection,zones}=F.bookProof;
const all=[...sheets,projection];
const titles=['A4 宣传页','易拉宝','演讲末页'];
const cells=[null,[.026,.116,.646,.496],[.026,.792,.646,.18],[.706,.651,.28,.32]];
const copy=[
 '谭亮的新书开放预订时，我做了单页、易拉宝和演讲末页。拿着读的单页，和隔着几排座位看的投影，书名得排成两种大小。',
 '易拉宝要隔着几步也能看清。我把书名分成两行放大，接上“九问定方向，90 天打胜仗”。',
 'A4 单页给作者留了近四分之一的篇幅。到了演讲末页，作者已经讲完，介绍收在左下角。',
 '单页的二维码排在最下方。做展架时我把它们移到了作者介绍上面，现场扫码就不用弯腰。'
];
const zoom=p=>clamp(Math.floor(+p.get('focus')||0),0,3);
F.startView.book=p=>zoom(p)/3;
F.views.book=()=>{
 const part=i=>'<figure class="launch-object format-'+i+'"><button class="object" data-sheet="'+i+'" data-chase aria-label="放大'+titles[i]+'"><span class="artwork">'+
     F.printImage(all[i][0],titles[i])+'<i class="lit-area"></i></span><i class="lip" aria-hidden="true"></i></button>'+
     '<figcaption><button class="desk-link" data-sheet="'+i+'">'+titles[i]+icon('zoom')+'</button></figcaption></figure>';
 const el=section('book','<div class="launch-set">'+
   '<header class="desk-line print-caption"><h1>《1 号位的 AI 转型》</h1><div class="print-seq">TTC　/　新书预订物料</div>'+note('营销和印刷')+'</header>'+
   '<div class="room-objects">'+part(0)+part(2)+part(1)+'</div>'+
   '<div class="launch-foot"><nav class="registers" aria-label="对照三种版式">'+zones.map(([s],i)=>'<button data-loupe="'+i+'">'+(i===0?'全图':s)+'</button>').join('')+
   '</nav><p></p></div></div>');
 const list=$$('.launch-object .object',el),labels=$$('[data-loupe]',el),prose=$('.launch-foot p',el);
 let active=-1,last=-1;
 F.focusPrints(el);
 const set=(i,write=false)=>{
   if(i!==active){
     const first=active<0;active=i;el.loupe=i;
     el.classList.toggle('zoned',i>0);
     update(prose,copy[i]);
     labels.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
     if(!first){prose.getAnimations().forEach(a=>a.cancel());animate(prose,[{opacity:.42,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:300})}
     for(const b of list){
       const j=+b.dataset.sheet;
       const [x,y,w,h]=i?j===2?cells[i]:zones[i][2+j]:[0,0,1,1];
       $('.lit-area',b).style.inset=[y,1-x-w,1-h-y,x].map(pct).join(' ')
     }
   }
   if(write&&F.id==='book')F.query(i?{focus:i}:{})
 };
 const choose=i=>{set(i,true);F.coast.setLocal('book',i/3)};
 labels.forEach((b,i)=>{
   b.onclick=()=>choose(i);
   b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!F.stage.classList.contains('moving'))set(i)};
   b.onfocus=()=>b.matches(':focus-visible')&&set(i)
 });
 $$('[data-sheet]',el).forEach(b=>b.onclick=()=>F.zoom(all,+b.dataset.sheet));
 list.forEach(b=>{
    const j=+b.dataset.sheet;
    aim(b,(x,y,e)=>{
       if(e.buttons)return;
       const i=[1,2,3].find(q=>{
          const [l,t,w,h]=j===2?cells[q]:zones[q][2+j];
          return x>l-.02&&x<l+w+.02&&y>t-.02&&y<t+h+.02
       });
       if(i)set(i)
    })
 });
 el.inspect=set;
 F.routes.book=()=>set(zoom(F.params));
 el.flowAt=(u,o)=>{
   if(o.hand&&o.k===0&&u!==last){
     const edge=Math.round(u*3);
     set(edge,o.settled);
     last=u
   }
 };
 set(0);return el
};
})();
/* End launch set */
