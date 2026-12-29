(()=>{
'use strict';
const F=window.Folio,{$,$$,section,esc,icon,note,pad,animate}=F;
const {folders,drafts,studies,comic,inventory}=F.studioPrints;
const pairs=rows=>rows.map(t=>[t.src,t.name]);
const culture=folders[0].list;
F.actions.comic=()=>F.zoom(pairs([comic]));
F.actions.launchSet=()=>F.zoom(pairs(folders[1].list));
F.actions.spares=()=>F.zoom(pairs(studies));
F.actions.revisions=()=>{
 const index=Math.max(0,culture.findIndex(v=>v.id===F.params.get('print')));
 F.detail('企业文化海报','<div class="press-check"><div class="check-deck">'+
  '<div class="check-pictures"><img alt=""><img alt=""></div>'+
  '<input type="range" min="0" max="100" value="50" aria-label="比较初稿和定稿"></div>'+
  '<div class="check-key"><span>初稿</span><button data-show-print>放大原稿'+icon('zoom')+'</button><span>定稿</span></div>'+
  '<nav aria-label="选择海报">'+['对人的评价','事实与揣测','过程与结果','对外表达'].map((t,i)=>'<button data-proof="'+i+'">'+t+'</button>').join('')+'</nav></div>',
  '<button data-notes>‹ 工作说明</button>','checkroom');
 const dock=$('#detail .press-check'),slider=$('input',dock),images=$$('img',dock),buttons=$$('nav button',dock);
 function select(i){
    const row=[drafts[i],culture[i]];
    images.forEach((img,n)=>{img.alt=row[n].name;F.focusPrint(img,row[n].src)});
    $('[data-show-print]',dock).onclick=()=>F.zoom(pairs(row));
    buttons.forEach((b,n)=>b.setAttribute('aria-pressed',i===n))
 }
 const split=()=>{
    dock.style.setProperty('--split',slider.value+'%');
    slider.setAttribute('aria-valuetext','初稿 '+slider.value+'%，定稿 '+(100-slider.value)+'%')
 };
 slider.oninput=split;buttons.forEach((b,i)=>b.onclick=()=>select(i));select(index);split()
};
F.views.posters=()=>{
 const el=section('posters','<div class="print-room">'+
  '<header><h1>TTC 企业视觉</h1>'+note('工作说明')+'</header>'+
  '<div class="print-triptych">'+folders.map(g=>{
     const lead=g.list[0];
     return '<button class="print-object print-'+g.id+'" data-no="'+F.prints.indexOf(lead.id)+'">'+
       '<span class="print-leaf">'+F.printImage(lead.src,lead.name)+'</span>'+
       '<span class="print-label">'+g.title+icon('zoom')+'</span></button>'
  }).join('')+'</div></div>');
 const buttons=$$('.print-object',el);
 const which=key=>folders.findIndex(g=>g.list.some(v=>v.id===key));
 const place=(target,work)=>{
    const b=buttons[target],img=$('img',b);
    const at=F.prints.indexOf(work.id);
    b.setAttribute('aria-label',folders[target].title+'，查看'+work.name+'等原稿');
    if(+b.dataset.no!==at){
       b.dataset.no=at;img.alt=work.name;
       F.focusPrint(img,work.src)
    }
    b.dataset.shape=work.id==='talk'?'wide':'tall';
 };
 const reveal=key=>{
   const work=inventory.find(v=>v.id===key);
   let target=which(key);
   if(target<0)target=studies.includes(work)?2:0;
   buttons.forEach((b,i)=>place(i,target===i&&work?work:folders[i].list[0]));
   el.dataset.chosen=folders[target].id
 };
 const persist=key=>{
    if(F.id!=='posters')return;
    if(!F.params.has('notes')&&F.params.get('print')!==key){
       if($('#lightbox').open){
          F.params=new URLSearchParams({print:key});
          history.replaceState({folio:'posters'},'',F.url('posters')+'?'+F.params.toString())
       }else F.query({print:key})
    }
    F.keepPrint(key)
 };
 buttons.forEach((b,j)=>{
   b.onclick=()=>{
      const key=F.prints[+b.dataset.no];
      const list=which(key)>=0?folders[j].list:studies.some(t=>t.id===key)?studies:key==='comic'?[comic]:drafts;
      const selected=list.findIndex(t=>t.id===key);
      const rows=pairs(list);
      rows.onSelect=i=>{reveal(list[i].id);persist(list[i].id)};
      F.zoom(rows,Math.max(0,selected))
   }
 });
 F.routes.posters=()=>reveal(F.params.get('print'));
 F.enter.posters=()=>F.focusPrints(el);
 el.approach=()=>F.focusPrints(el);
 el.flowAt=()=>F.focusPrints(el);
 reveal(null);
 return el
};
})();
