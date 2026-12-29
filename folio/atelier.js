/* The three commissions each have one opening print. Variations share its reader. */
(()=>{
'use strict';
const F=window.Folio;
const studio='assets/atelier/';
const item=(id,name,src=studio+id+'.webp')=>({id,name,src});
const themes=['当事人在场，你还会这么说吗？','这是事实，还是你的揣测？','全过程公开，你的解释站得住吗？','这句话，能代表 TTC 吗？'];
const folders=[
 {id:'cultural',title:'企业文化',caption:'公开可接受',list:themes.map((s,i)=>item('voice-'+(i+1),s))},
 {id:'launch',title:'新书宣传',caption:'《1 号位的 AI 转型》',list:[
    item('a4','A4 宣传页','assets/ttc-book-a4.png'),
    item('banner','易拉宝','assets/ttc-book-banner.png'),
    item('talk','演讲末页')
 ]},
 {id:'festival',title:'节日海报',caption:'中秋与国庆',list:[
    item('moon','中秋明月，相逢有 AI'),item('axis','山河正好，万象向新')
 ]}
];
const drafts=themes.map((s,i)=>item('draft-'+(i+1),'企业文化 · 初稿 '+(i+1)));
const studies=[item('meet','中秋 · 月有圆时'),item('way','国庆 · 向新而行'),item('join','国庆 · 同心向前')];
const comic=item('comic','六格漫画 · 职业信用');
const inventory=folders.flatMap(f=>f.list).concat(studies,drafts,comic);
F.prints=inventory.map(t=>t.id);
F.studioPrints={folders,drafts,studies,comic,inventory,art:inventory.map(t=>[t.src,t.name]),prints:inventory.map(t=>[t.id,'',t.name])};
F.restorePrint=hash=>{
 const name=hash.split('?')[0].replace(/^#(project\/)?/,'');
 if(!['book','ttc-book','ttc-culture','culture','brand'].includes(name))return hash;
 const q=new URLSearchParams(hash.split('?')[1]);
 const n=Number(q.get('voice'));
 const key=name.endsWith('book')?(['a4','banner','talk'][Number(q.get('format'))]||'a4'):
           q.get('comic')==='1'?'comic':'voice-'+([1,2,3,4].includes(n)?n:1);
 const next=new URLSearchParams({print:key});
 if(q.get('notes')==='1')next.set('notes','1');
 return '#project/posters?'+next
};
F.notes.posters=['TTC 企业视觉',
 '<section><h3>企业文化系列</h3><p>六格漫画里，候选人说“这次不合适”，传了几手就变成了“没诚意”。后来我把同事可能遇到的情况写成四个问题，分别做成海报。我负责构思、文案和改稿，用 AI 辅助画面设计。</p>'+
 '<div class="proof-links"><button data-action="comic">六格漫画'+F.icon('zoom')+'</button><button data-action="revisions">对照初稿和定稿'+F.icon('arrow')+'</button></div></section>'+
 '<section><h3>《1 号位的 AI 转型》</h3><p>我参与讨论新书的预订推广方案，沿用原书封和作者照片，制作 A4 宣传页、易拉宝和演讲末页，整理印刷文件。</p><button class="line-link" data-action="launchSet">三份原稿'+F.icon('zoom')+'</button></section>'+
 '<section><h3>中秋与国庆</h3><p>中秋海报里，企业和候选人走到月光下握手。国庆海报沿用了圆形构图，把日期放进红日里。两组海报的主题、文案和排版由我完成，画面用 AI 辅助制作。</p><button class="line-link" data-action="spares">其他草稿'+F.icon('zoom')+'</button></section>',
 '海报与印刷'];
})();
