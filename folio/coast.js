/* One continuous, reversible coordinate drives the paper, the contact
   sheets, a section's internal motion and the position of the brass mark.
   Travel is in viewport units so dragging a screen has the same weight
   on different devices. Nothing advances on a timer while reading. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,dom,stage,items,icon,quiet,pad,esc}=F;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const lerp=(a,b,k)=>a+(b-a)*k;
const TAU=Math.PI*2;
const list=[...items,{id:'contact',short:'联系',title:'联系任颢天',img:'folio/mark.svg'}];
const dx={report:1.18,editorial:.99,posters:1.06,culture:.90,book:1.10,video:.98,bili:.94,mv:1.06,film:.95,class:.91,activities:.92,emotion:1.04,product:1.08,game:1.18,music:1};
const perPrint=.316;
let offset=0;
const track=list.map((w,i)=>{
 const a=offset,b=a+(w.id==='posters'?(F.prints.length-1)*perPrint:0);
 offset=b+(dx[w.id]||1);
 return {i,w,a,b,id:w.id}
});
const end=track.at(-1).a,at=id=>track.find(s=>s.id===id);
const anchors=track.flatMap(s=>s.id==='posters'?F.prints.map((k,i)=>s.a+perPrint*i):[s.a]);
const films={video:['ttc-final-roadshow',1,51],mv:['best-to-you',4,56],film:['twenty',5,64]};
const tracks=window.portfolioTracks51;
const poses={
 report:['.source-paper img:nth-child(2)','.plot-field'],
 editorial:['.news-object .paper-clip','.news-launch .paper-clip'],
 posters:['.hanging[aria-pressed=true]'],culture:['.rewrite','.wall-strip'],
 book:['.lecture-slide img','.sheet-0 .original-print','.sheet-1 .original-print'],
 video:['.moving-picture'],bili:['.player-host'],mv:['.moving-picture','.self-stage'],film:['.moving-picture'],
 class:['.slide-media'],activities:['.notices img'],emotion:['.proofreading blockquote'],
 product:['.real-app'],game:['.real-app'],music:['.music-cover'],contact:['.fold-mail']
};
const asset=k=>k.startsWith('/')?k.slice(1):'assets/'+k;
const paper=(k,cap,route)=>({img:asset(k),cap,route});
const filmstrip=(id,frames)=>frames.map(i=>{
 const [file,gap,total]=films[id];i=clamp(i,0,total);
 const t=gap*i;
 return {file,i,img:'assets/cuts/'+file+'-'+t+'.webp',cap:pad(Math.floor(t/60))+':'+pad(t%60),route:id+'?t='+t}
});
const bWorks=F.featuredFilms;
const bili=(i)=>({img:bWorks[i].image,cap:bWorks[i].name,route:'bili?clip='+bWorks[i].id});
const pict=(name,query,cap)=>paper('atelier/'+name+'.webp',cap,query);
const txt=(str,cap,route)=>({str,cap,route});
const letter=(day)=>({day,cap:'第'+'一二三四五六七'[day-1]+'夜',route:'game?mode=reader&person=0000018&night='+day});
/* During a crossing these are real destinations: a numbered page, cut,
   alternate poster, part of a working demo or track. */
const joins={
 report:()=>[
  paper('ttc-contents.webp','图鉴目录','report@1'),paper('ttc-data.webp','招聘结构','report@3'),
  paper('ttc-numbers.webp','薪资分位','report@4'),paper('articles38/image-03.jpg','白皮书发布','editorial?article=report'),
  paper('articles38/image-00.jpg','跳槽专题','editorial?article=mobility')],
 editorial:()=>[paper('articles38/image-00.jpg','跳槽专题','editorial?article=mobility'),pict('meet','posters?print=meet','月有圆时'),pict('moon','posters?print=moon','中秋月明'),pict('way','posters?print=way','向新而行'),pict('axis','posters?print=axis','山河正好')],
 posters:()=>[pict('meet','posters?print=meet','月有圆时'),pict('comic','culture@comic','六格漫画'),pict('draft-2','culture?voice=2&split=100','事实与判断'),pict('voice-2','culture?voice=2','事实与揣测'),pict('voice-3','culture?voice=3','责任与结果')],
 culture:()=>[pict('voice-1','culture?voice=1','对人的评价'),pict('voice-4','culture?voice=4','对外表达'),paper('ttc-book-a4.png','宣传单页','book'),paper('ttc-book-banner.png','易拉宝','book')],
 book:()=>[paper('atelier/talk.webp','演讲末页','book@talk'),...filmstrip('video',[0,5,15,23,33,42])],
 video:()=>[...filmstrip('video',[7,15,24,36]),bili(0),bili(1),bili(2)],
 bili:()=>[bili(3),bili(0),bili(1),...filmstrip('mv',[0,7,14,20,26,34,37,46])],
 mv:()=>[...filmstrip('mv',[5,14,25,42]),...filmstrip('film',[0,4,11,21])],
 film:()=>[...filmstrip('film',[18,25,35,52]),paper('image27.webp','同伴交往','class?part=0'),paper('image26.webp','介绍自己','class?part=1'),paper('image25.webp','回应同伴','class?part=2')],
 class:()=>[paper('image27.webp','动物农场','class?part=0'),paper('image25.webp','友谊黄牌','class?part=2'),paper('image34.webp','校园活动','activities?issue=1'),paper('image33.webp','学生推送','activities?issue=2'),paper('image32.webp','心理气象站','activities?issue=3')],
 activities:()=>[paper('image34.webp','活动策划','activities?issue=1'),paper('image33.webp','校园推送','activities?issue=2'),txt('终于同意','情绪文案','emotion?response=1'),txt('又不想走','模型回复','emotion?response=2')],
 emotion:()=>[txt('终于同意','评测例句','emotion?response=1'),txt('又不想走','联系上下文','emotion?response=2'),txt('盼望着','原句批注','product?mode=read'),txt('脚步近了','查看作者','product?mode=authors')],
 product:()=>[1,2,3,4,5,6,7].map(letter),
 game:()=>[letter(6),letter(7),...window.portfolioTracks51.slice(0,4).map((s,i)=>paper(s.cover,s.title.split(' · ')[0],'music?track='+(i+1)))],
 music:()=>[paper(window.portfolioTracks51[0].cover,'潮信','music?track=1'),{mail:1,cap:'rhtpsy@163.com',route:'contact'}]
};
// These time codes have matching, server-local film stills. Keep the
// same frame on screen while a cold media stream seeks to the shot.
const stills=new Map();
for(const id of ['book','video','bili','mv','film']){
 for(const d of joins[id]())if(d.file)stills.set(d.route,d.img)
}
F.frameFor=(id,t)=>stills.get(id+'?t='+t);
 // Descriptions sit on the binding and follow the piece crossing it. Timecodes
 // come from the selected shot and the words are shared with the player.
 const prompts={
   report:['图鉴的第四章','白皮书发布三天后，我参与把第四章改写成一篇关于跳槽的推送。'],
   editorial:['中秋的两次相遇','第一稿里两只手在月亮上相遇。定稿把人画成两支队伍，分别从左右走来。'],
   posters:['一句话传了六格','候选人只说这次不合适，传了几手就变成了「没诚意」。我把这则漫画改画成四张海报。'],
   culture:['同一本书，三种尺寸','宣传单可以拿到手里细读，易拉宝要在几步外认出来。演讲末页，我把预订入口留在右侧。'],
   book:['四支团队，52 秒','我参与现场视频的剪辑、字幕包装和版本修改。'],
   video:['我的 B 站投稿','我独立完成选题、填词、声音制作、素材整理、剪辑、封面和发布。'],
   bili:['画在地上的城市','两个女孩各选了一种颜色。在操场上跳的舞，接到了她们画出来的街道上。'],
   mv:['二十岁时的选择','给同龄人做心理科普时，我让画里的人先停在一片空白里，再把他面对的选择一一画出来。'],
   film:['从短片到课堂','在《友谊动物农场》里，我请同学们选一个角色，试着替它介绍自己。'],
   class:['校园里的心理活动','我和同学们一起策划活动、分配现场工作，再把活动整理成校园推送。'],
   activities:['一句话里的两种心情','我写过 600 余条情绪文案。评测回复时，要看模型有没有读出同一句话里的犹豫。'],
   emotion:['回到原句','评测时，我要查回复漏读了哪个词。做笔搭子时，我让写作者点一下批注，就能回到它对应的那句话。'],
   product:['逐利贾的七夜来信','我设计了愿望和 208 张人物卡的匹配规则。许下一个愿望，接下来七晚，每晚收到一封信。'],
   game:['止焰息流','我为《潮信》写词，安排两个人轮流主唱，桥段里再交换角色。']
 };
 const nights=[
   ['逐利贾的愿望','我把愿望和 208 张人物卡配对。逐利贾想让人记住自己，第一封信里，替他发言的账号出现了。'],
   ['账号自己更新了','本人今天无话可说，账号却用他的口吻发了一篇。读者从第二封信开始看到愿望的代价。'],
   ['一次澄清的机会','有人发现账号背后没有真人。逐利贾迟迟没有解释，怕从此再没人记得他。'],
   ['家里的电话','母亲在屏幕里看见了他，还夸他精神。这一次，认错他的是家人。'],
   ['信里出现的人名','第五封信提到承继客。我把其他人物的名字藏进来信，读者可以回人物卡查找关联。'],
   ['两个人的线索','另一人也曾在同一座天台出现。沿着人物卡的前后关系，可以把两封信放到一起读。'],
   ['第七夜之后','故事到这里有了结局。想再读一遍的人，可以留意七封信里每段的最后一个字。']
 ];
 function phrase(key,d,i){
   const clip=d.file&&F.cueAt?.(d.route);
   if(clip)return [clip[1],clip[2],d.cap];
   if(d.route.startsWith('bili?')){
     const post=bWorks.find(p=>d.route.endsWith(p.id));
     if(post)return ['《'+post.name+'》',post.decision||prompts.video[1],post.views+' 播放']
   }
   if(key==='report'&&d.finding){
     const a=d.finding;return ['图鉴里的跳槽动机','图鉴发布三天后，我们把第四章写成推送。「'+a.label+'」的提及率是 '+a.p.toFixed(1)+'%。','图 4.2']
   }
   if(d.day)return [...nights[d.day-1],d.cap];
   if(key==='game'&&i>=2){
     const t=tracks[i-2];return [t.title,'止焰息流　/　AI 音乐作品　·　全曲',Math.floor(Math.round(t.duration)/60)+':'+pad(Math.round(t.duration)%60)]
   }
   const caption={
    report:[
     ['《AI 人才市场图鉴》','从行业、职能、学历和收入四个角度，我们把图鉴介绍给公众号读者。'],
     ['岗位和企业','我把企业占比与岗位占比按赛道对齐。AI 应用这一行，两组数相差 6.9 个百分点。'],
     ['薪资分位','图鉴第 22 页并排画出本科、硕士和博士的薪资分布，三条线能在同一分位上比较。'],
     ['白皮书发布','11 月 10 日发布图鉴，三天后第四章有了自己的选题。'],
     ['AI 人才跳槽，看重什么？','我参与撰稿和排版，先问什么工作让人心动，再问换工作时为什么会犹豫。']
    ],
    editorial:[['跳槽专题','图鉴的一整章，在公众号里从一个求职者的选择讲起。'],
     ['月有圆时','中秋的早期方案里，我让两只手在月亮上相遇，试了两句不同的祝语。'],
     ['相逢有 AI','我把两个人画成两支队伍。月亮只露出两片绿色的交集，他们在这里握手。'],
     ['把日期画进山河','两个相交的圆从中秋沿用到国庆。站远了看是山水，走近才看见 10·01。'],
     ['中轴线上的国庆','我把一条路放在城门和行人之间，日期留在红日里。']],
    posters:[['两只手，一轮月亮','中秋的第一稿里，一只手伸向另一只由光点组成的手。'],null,
     ['判断，还是揣测？','「判断」可以有证据。仅凭一次拒绝就认定对方没诚意，我把它改成了「揣测」。'],
     ['事实与揣测','换掉标题里的两个字，再让电脑屏幕上的对话交代缘由。'],
     ['责任与结果','我把标题缩成一句「全过程公开」，剩下的交给画面里的四个步骤。']],
    culture:[['如果他也在场','空椅子留给没出场的那个人。海报问的是，当面还能不能把这句话说出来。'],
     ['代表谁发言','最后一张把场景换成对外沟通，发言人代表的是 TTC。'],null,
     ['从印刷到投影','我把宣传单和易拉宝上的书封、作者照片、文案和预订入口改排成演讲末页。']],
    book:[['演讲的最后一屏','A4 宣传页和竖版易拉宝上的信息，到了投影幕上要重新分配位置。']],
    film:[null,null,null,null,null,['如果要介绍自己','我让同学们借一个动物角色说出自己的特点，再听同伴怎么介绍它。'],['怎么回应同伴','同一句话换个说法，听的人会有什么不同的感受？']],
    class:[
      ['友谊动物农场','我让同学们先选一个动物角色，再借它介绍自己。'],
      ['友谊黄牌','有人给同学起了外号。讨论从一个问题开始，大家都这样叫，他自己愿意吗？'],
      ['诗歌微电影大赛','我在校心理气象站参与活动策划、现场分工和后续推送，图中是诗歌微电影大赛的活动稿。'],
      ['我想听你说，我不念的','活动结束后，我还参与整理同学们的反馈、撰写通讯稿。'],
      ['心动 Be with you','从校园心理活动到青少年成长中心，我做过现场组织，也协助过教师培训与绘本工作坊的筹备。']
    ],
    activities:[['从活动到校园推送','我参与策划、现场协调和活动后的通讯稿撰写。'],['我想听你说，我不念的','在校心理气象站，我和同学一起组织校园活动，也负责收集参与者的反馈。'],null,
      ['「又不想走了」','前半句是盼着走，后半句是舍不得。只读前半句，模型就会急着给出发建议。']],
    emotion:[['「终于同意」','只看前半句，准备出发听起来顺理成章。'],['「又不想走」','母亲在收拾行李。前面的期待和现在的不舍，可以同时成立。'],null,
     ['春天的脚步近了','《春》的开头连写两次「盼望着」。点回原句，再看相似作者各自像在哪里。']]
   };
   if(key==='report'&&i===2&&d.cap.includes('专题'))return [caption.report[4][0],caption.report[4][1],''];
   if(key==='report'&&d.cap.includes('原图'))return ['图鉴第 26 页','这里的百分比表示提及率。受访者可以同时选中多个跳槽动机。',''];
   const fixed=caption[key]?.[i]||prompts[key]||['',''];
   return [fixed[0],fixed[1],'']
 }
 function labelFor(d){
   const r=d.route;
   if(d.day)return '拆信';
   if(d.finding||r.includes('@finding'))return '看原图';
   if(d.file)return '从此播放';
   if(r.includes('article='))return '读推送';
   if(r.startsWith('bili'))return '看投稿';
   if(r.startsWith('report@'))return '翻原页';
   if(r.startsWith('music'))return '播放全曲';
   if(r.startsWith('posters'))return '看海报';
   if(r.includes('@comic'))return '读漫画';
   if(r.startsWith('culture'))return '看改稿';
   if(r.startsWith('book'))return '看原稿';
   if(r.startsWith('class'))return '看课堂';
   if(r.startsWith('activities'))return '看活动';
   if(r.startsWith('product'))return r.includes('authors')?'看匹配':'读批注';
   if(r.startsWith('emotion'))return '看评测';
   return '打开'
 }
 function legend(run,open){
   const note=dom('div','margin-note');
   note.innerHTML='<div class="piece-caption"><span class="stamp"></span><strong></strong></div><p></p>';
   const next=dom('button','join-label','<span></span>'+icon('arrow'));
   next.onclick=open;note.append(next);run.append(note);
   return {note,stamp:$('.stamp',note),name:$('strong',note),words:$('p',note),next}
 }
 function typeset(info,i,alpha,lift,parked,hurry=false){
   const {label,ds,parts}=info;
   const {note,stamp,name,words,next}=label;
   const d=info.scan?.at===i?info.scan:null;
   if(info.which!==i||hurry!==info.hurry||d?.route!==info.time){
      info.time=d?.route;
      info.hurry=hurry;
      const [title,paragraph,cue]=hurry?[joinsName[info.run.dataset.cross],'','']:d?phrase(info.run.dataset.cross,d,i):info.lines[i];
      stamp.textContent=cue;stamp.hidden=!cue;
      name.textContent=title;words.textContent=paragraph;
      parts[info.which]?.removeAttribute('data-main');info.which=i;
      parts[i].setAttribute('data-main','');
      const action=labelFor(ds[i]);
      next.firstChild.textContent=action;
      next.setAttribute('aria-label',action+'，'+[cue,title].filter(Boolean).join(' '));
      if(!quiet()&&parked&&alpha>.99){
       for(const n of [name,words,stamp]){
        n.getAnimations().forEach(a=>a.cancel());
        n.animate([{opacity:.42,translate:'0 7px'},{}],{duration:245,easing:'cubic-bezier(.16,.78,.24,1)'})
       }
      }
   }
   note.style.opacity=String(pos(alpha));
   note.style.transform='translate3d(0,'+pos(lift,1)+'px,0)';
   next.style.opacity='';next.style.pointerEvents=alpha<.65?'none':'auto'
 }
function findingParts(i){
 const [label,p]=F.motives[i];
 return [paper('articles38/image-02.jpg','跳槽动机原图','report@finding'),
  {finding:{label,p},cap:label+' · 跳槽动机提及率',route:'report@finding'},
  paper('articles38/image-00.jpg','跳槽专题','editorial?reason='+i+'&article=mobility')]
}
const joinsName={
 report:'从图鉴到推送',editorial:'中秋与国庆',posters:'企业文化 · 公开可接受',culture:'新书宣传',
 book:'PICK ME 最终路演',video:'B 站视频创作',bili:'粉笔城市 · Best to You',mv:'二十而已，我正要长大',film:'同伴交往课',
 class:'从课堂到校园',activities:'情绪语料与模型评测',emotion:'笔搭子 · 原句批注',product:'三符契 · 逐利贾的七夜来信',game:'潮信 · Tidings',music:'联系任颢天'
};
const emblems=['M20 63 42 17 64 63ZM23 48h38','M30 13a24 24 0 1 0 25 39A27 27 0 0 1 30 13Z','M42 10l7 21L70 38 49 45 42 66 35 45 14 38 35 31Z','M42 7 67 37 42 68 17 37ZM42 24l10 13-10 14-10-14Z','M16 36c10-18 42-18 52 0-10 19-42 19-52 0ZM42 28a8 8 0 1 0 .1 0','M13 44c8-9 17-9 26 0s19 9 30 0M13 32c8-9 17-9 26 0s19 9 30 0','M28 52a19 19 0 1 0 28-26 19 19 0 1 0-28 26ZM42 8v60M12 37h60'];
F.nightMark=day=>'<svg viewBox="0 0 84 76" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="'+emblems[day-1]+'"/></svg>';
function markup(d){
 if(d.finding)return '<span class="stat-plate"><i>图 4.2　/　提及率</i><b>'+d.finding.p.toFixed(1)+'<em>%</em></b><span>'+esc(d.finding.label)+'</span></span>';
 if(d.mail)return '<span class="mailing"><i></i><b></b></span>';
 if(d.day)return '<span class="folded-leaf">'+F.nightMark(d.day)+'<b>'+d.cap+'</b></span>';
 if(d.str)return '<strong>'+d.str+'</strong>';
 if(d.file)return '<span class="negative" style="background-image:url('+d.img+');background-size:cover;background-position:center"></span>';
 return '<img draggable="false" referrerpolicy="no-referrer" decoding="async" src="'+esc(F.leaf(d.img))+'" alt="">'
}
function locate(x){
 for(const st of track){
  if(x<=st.b+.000001||!track[st.i+1])return {l:st,r:st,k:0,near:st};
  const n=track[st.i+1];if(x<n.a){const k=(x-st.b)/(n.a-st.b);return {l:st,r:n,k,near:k<.5?st:n}}
 }
}
function getPoint(id,params=F.params){
 const st=at(id);if(!st)return 0;
 return st.a+(id==='posters'?Math.max(0,F.prints.indexOf(params.get('print')))*perPrint:0)
}
const nearest=x=>anchors.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);
const pos=(n,dec=4)=>Number(n.toFixed(dec));
const prop=(el,k,v)=>el.style.setProperty(k,typeof v==='number'?pos(v):v);
F.makeCoast=({mount,activate,position,onSpread})=>{
 const water=dom('canvas','print-current'),seam=dom('div','splice'),atlas=dom('div','sweep');
 for(const el of [water,atlas]){el.setAttribute('aria-hidden','true');stage.prepend(el)}
 stage.append(seam);
 seam.setAttribute('role','group');
  // The same physical bundle remains in the binding after a direct
 // navigation. It can be opened with one tap, including in reduced motion.
 const bundles={
   report:['图鉴与推送',0,2,4],editorial:['节日海报',1,3,2],posters:['漫画与改稿',1,2,3],
   culture:['新书宣传稿',2,3,1],book:['路演镜头',1,4,2],video:['视频选段',0,2,4],
   bili:['粉笔城市',4,8,6],mv:['两支短片',1,3,5],film:['同伴交往课',2,4,6],
   class:['校园活动',2,3,4],activities:['情绪语料',0,1,2],emotion:['读回原句',0,1,2],
   product:['七夜来信',0,1,2],game:['来信与唱片',0,3,2]
 };
 const bundle=dom('button','bound-sample');
 bundle.hidden=true;
 const ribbon=$('.timeline'),header=$('.topbar');
 let boundTo=null;
 const dockBundle=()=>{
   const slot=matchMedia('(min-width: 901px)').matches?header:ribbon;
   if(bundle.parentNode!==slot)slot.append(bundle)
 };
 dockBundle();window.addEventListener('resize',dockBundle);
 function sampleFor(id){
   const point=at(id),key=!point||id==='contact'?'':point.i?track[point.i-1].id:'report';
   const spec=bundles[key];
   if(boundTo===id)return;
   boundTo=id;bundle.hidden=!spec;
   if(!spec){bundle.replaceChildren();return}
   const [title,...chosen]=spec,source=joins[key]();
   const view=chosen.map((i,j)=>{
     const d=source[i];
     const image=d.day?F.nightMark(d.day):d.str?'<b>'+d.str[0]+'</b>':'<img alt="" decoding="async" draggable="false" src="'+esc(F.leaf(d.img))+'">';
     return '<i class="'+(d.file?'wide':d.str?'character':d.day?'fold':'print')+'" style="--side:'+(j===2?0:j===0?-1:1)+'">'+image+'</i>'
   }).join('');
   bundle.dataset.leaf=key;
   bundle.innerHTML='<span class="specimen" aria-hidden="true">'+view+'</span><span class="sample-title">'+esc(title)+'</span>';
   bundle.setAttribute('aria-label','展开'+title);
   bundle.onclick=()=>{
     const dir=id===key?1:-1;
     if(unfold(dir,.5)){
       stage.focus({preventScroll:true});
       if(flight)flight.bundle=true
     }
   }
 }
 document.addEventListener('project-opened',e=>sampleFor(e.detail));

 let parked='';
 function showJoint(pair){
   const key=pair?pair[0]+'|'+pair[1]:'';
   if(parked===key)return;
   parked=key;
   const liveJoint=!!key;bundle.inert=liveJoint;
   if(liveJoint){
     const leaving=panes.get(F.id);
     if(leaving){
       $$('video,audio',leaving).forEach(v=>{if(!v.paused)v.pause()});
       if(F.id==='bili')F.leave.bili?.()
     }
   }
   seam.setAttribute('aria-label',pair?joinsName[pair[0]]||'作品细节':'作品细节');
   seam.querySelectorAll('button').forEach(el=>el.tabIndex=liveJoint?0:-1);
   onSpread?.(pair)
 }
 function syncLeafFocus(){
   if(hover!==-1)return;
   const edge=trail.label.note.getBoundingClientRect().top-20,top=stage.offsetTop+18;
   const tab=trail.parts.map(b=>{
     const r=b.getBoundingClientRect();
     return b.style.pointerEvents==='none'||r.right<16||r.left>w-16||r.bottom<top||r.top>edge?-1:0
   });
   trail.parts.forEach((b,i)=>{if(b.tabIndex!==tab[i])b.tabIndex=tab[i]})
 }
 const ctx=water.getContext('2d');
 const css=getComputedStyle(document.documentElement),color=name=>css.getPropertyValue('--'+name).trim();
 const green=color('green'),rust=color('rust'),paperInk=color('ink');
 let w=0,h=0,px=1,frame=0,x=0,goal=0,prev=0;
 let live=false,flight=null,dragging=false,settle=0,heading=0,mapping=false;
 let activeSeam='',trail=[],shown=new Set();
 let gestureX=0,wheeling=0,hover=-1,lensFrame=0;
 let wheelGoal=0,glidingDirection=0,velocity=0;
 const panes=new Map(),passages=new Map();
 function resize(){
  w=stage.clientWidth;h=stage.clientHeight;px=Math.min(devicePixelRatio||1,1.65);
  water.width=Math.max(1,Math.round(w*px));water.height=Math.max(1,Math.round(h*px));
  ctx.setTransform(px,0,0,px,0,0);
  if(live)paint()
 }
 function drawFlow(n,amp,kind,source){
  ctx.clearRect(0,0,w,h);
  if(quiet()||amp<.002)return;
  const a=kind==='game'||kind==='music',isFilm=['video','bili','book','mv','film'].includes(kind);
  const scale=Math.min(w/1160,h/690,1.6),s=(source+x)*.8;
  const curve=(u,i)=>{
   const m=.5+i*.016+Math.sin(u*TAU*.88+s+i*.208)*(.115+.035*Math.cos(n*TAU))+.04*Math.cos(5*i+u*2)+.04*Math.sin(x*2.8+u*4);
   return h*lerp(m,.505+.055*Math.sin(3*u+n*1.2)+i*.01,isFilm?.78:a?.42:0)
  };
  for(let i=-2;i<=2;i++){
   const power=i===0?.74:.53;
   ctx.strokeStyle=i===0?rust:green;
   const rows=w<600?4:8;
   for(let j=0;j<rows;j++){
     const q=j/(rows-1)-.5;
     ctx.globalAlpha=power*amp*(j===0?.84:.41);ctx.lineWidth=(j===0?.95:.65)*Math.max(.9,scale);
     ctx.beginPath();
     for(let k=0;k<=60;k++){
       const u=k/60,v=curve(u,i)+(Math.sin(x*2+u*7+i*.8)+1.04)*q*(isFilm?7:31)*scale;
       k?ctx.lineTo(u*w,v):ctx.moveTo(0,v)
     }ctx.stroke();
   }
  }
  if(a){
   const player=F.vinyl?.();
   const selection=kind==='game'&&trail?.run?.dataset.cross==='game'&&!seam.hidden&&trail.which>=2?trail.which-2:player?.index||0;
   const peak=tracks[selection].peaks;
   const playing=player?.playing&&F.id==='music';
   const progress=playing?Math.round(player.progress*peak.length):0;
   for(let i=0;i<peak.length;i++){
    const t=i/(peak.length-1),line=curve(t,0),v=h*(playing?.195:.175)*peak[(i+progress)%peak.length]*(.4+.6*Math.abs(Math.sin(i*2.8+n+(playing?player.t*.92:0))));
    ctx.globalAlpha=amp*(.87-.5*Math.abs(t-.5));ctx.fillStyle=playing?Math.abs(i-peak.length*.52)<3?rust:green:i%20===0?rust:green;
    ctx.fillRect(t*w,line-v/2,Math.min(2.5,w/peak.length*.52),v)
   }
  }
  ctx.globalAlpha=1
 }
 function focus(id){
  if(!panes.has(id)){
    const el=mount(id);panes.set(id,el);el.classList.add('coastal');
    el.readyPlot?.();
    if(id==='bili'&&!$('.watch-bili',el))el.loadFilm?.()
  }
  return panes.get(id)
 }
 function isolate(el){
   el.hidden=true;el.inert=true;el.removeAttribute('data-near');
 }
 function phase(st,d,layer,keep=true){
   const el=focus(st.id);
   const dist=Math.abs(d),sign=Math.sign(d),outer=smooth((dist-.01)/.48);
   const soften=smooth((dist-.012)/.185);
   if(el.hidden)el.hidden=false;
   el.inert=!(st.id===F.id&&dist<.29&&!mapping);
   el.dataset.near=dist<.02?'still':d<0?'before':'after';
   const depth=quiet()?0:outer;
   el.style.transform=dist<.00001&&!layer?'none':'translate3d('+pos(w*d*(.14+outer*.82+.31*layer),2)+'px,'+pos((Math.sin(st.i*3.4)*.1+.016)*h*depth,2)+'px,0) scale('+pos((1-.31*depth)*(1-layer*.47))+')';
   el.style.opacity=String(pos((1-smooth((dist-.09)/.235))*(1-layer)));
   prop(el,'--offset',d);prop(el,'--sail',1-soften);prop(el,'--range',depth);
   if(st.id==='posters')el.expose(clamp((x-st.a)/perPrint,0,F.prints.length-1));
   if(st.id==='culture')el.reveal(d);
   if(el.pose)el.pose(d,depth);
   if(keep)shown.add(el);
   return el
 }
 // A print's hit region stays where it was before the lens arrived.
 // Crossing a line of shots cannot make the neighbour chase the pointer.
 let strengths=[],restBoxes=[],lastLens=0;
 function resetLens(){
    hover=-1;lastLens=0;strengths=[];
    if(lensFrame){cancelAnimationFrame(lensFrame);lensFrame=0}
 }
 function magnify(now){
    lensFrame=0;
    if(!live||seam.hidden||dragging||flight||!parked){resetLens();return}
    const dt=lastLens?clamp(now-lastLens,5,50):16;lastLens=now;
    let changed=false;
    for(let i=0;i<trail.parts.length;i++){
      const aim=hover===i?1:0,v=quiet()?aim:lerp(strengths[i]||0,aim,1-Math.exp(-dt/79));
      strengths[i]=Math.abs(v-aim)<.01?aim:v;
      if(strengths[i]!==aim)changed=true
    }
    if(changed)lensFrame=requestAnimationFrame(magnify);else lastLens=0;
    if(!frame)paint()
 }
 function pointAt(i){
   if(i===hover)return;
   hover=i;
   if(!lensFrame)lensFrame=requestAnimationFrame(magnify)
 }
 function pick(e){
   if(!parked||!live||dragging||flight||seam.inert||seam.hidden||e.target.closest('.join-label'))return -1;
   const bounds=stage.getBoundingClientRect(),cx=e.clientX-bounds.left,cy=e.clientY-bounds.top;
   let candidate=-1,score=Infinity;
   for(const [i,r] of restBoxes.entries()){
     if(!r)continue;
     const dx=cx-r.x,dy=cy-r.y,c=Math.cos(r.a),s=Math.sin(r.a);
     const u=(dx*c+dy*s)/r.w,v=(dy*c-dx*s)/r.h;
     if(Math.abs(u)>.535||Math.abs(v)>.545)continue;
     const d=u*u+v*v;
     if(d<score){candidate=i;score=d}
   }
   if(candidate>=0)return candidate;
   return trail.parts.indexOf(e.target.closest('.imprint'))
 }
 stage.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||!parked||e.buttons||heading||dragging||flight||frame)return;
    if(e.target.closest('.margin-note')||e.clientY>=trail.label.note.getBoundingClientRect().top-26)return;
    const i=pick(e);if(i>=0)pointAt(i)
 });
 stage.addEventListener('pointerleave',e=>{if(hover!==-1&&e.clientY<stage.getBoundingClientRect().bottom-20)pointAt(-1)});
 seam.addEventListener('focusin',e=>{
   if(e.target.matches(':focus-visible'))pointAt(trail.parts.indexOf(e.target))
 });
 seam.addEventListener('focusout',()=>pointAt(-1));
 stage.addEventListener('click',e=>{
   if(e.defaultPrevented||e.target!==stage||!e.detail||e.pointerType!=='mouse')return;
   const i=pick(e);
   if(i!==-1)openBridge(trail.ds[i].route,i)
 });
 function openBridge(path,index,play=false){
  const played=trail.scan?.at===index?trail.scan:trail.ds[index];
  if(played?.file)path=played.route;
  const [id,action]=path.split('@');
  if(action==='finding'){F.actions.motiveProof();return}
  if(action){
    if(action==='comic')F.actions.comic();else if(action==='talk')F.zoom([['assets/atelier/talk.webp','演讲末页']]);else F.actions.spread({dataset:{page:action}});return}
  const [k,q]=id.split('?'),data=played;
  const lift=parked&&!quiet()&&!data.str&&!data.finding&&!(q||'').includes('article=')&&
   ['posters','culture','book','video','bili','mv','film','class','activities','game','music'].includes(k);
  let shot;
  if(lift){
    const b=trail.parts[index],r=b.getBoundingClientRect(),area=stage.getBoundingClientRect();
    const angle=Number(/rotateZ\(([-\d.]+)/.exec(b.style.transform)?.[1]||0);
    shot={index,data,scene:k,cross:activeSeam,x:r.x+r.width*.5-area.left,y:r.y+r.height*.5-area.top,
          w:r.width,h:r.height,angle,opacity:trail.parts.map(p=>Number(p.style.opacity||1))};
  }
  const fromWater=!!parked,params=new URLSearchParams(q);
  F.go(k,params);
  if(fromWater&&params.has('article')&&document.querySelector('#detail[open]')){
    history.replaceState({folio:k,layer:'detail'},'',location.hash)
  }
  if(play&&data.file)document.getElementById(k)?.playCut?.();
  else if(play&&k==='music'&&!F.vinyl?.().playing)$('#music [data-control=play]')?.click();
  if(shot&&flight&&!flight.wide){
     flight.shot=shot;flight.ms=clamp(flight.ms+95,660,1030)
  }
 }
 // Three locally supplied films. Keep the printed time at each edit,
 // and resolve the intervening frames from the original film while
 // rolling. The caption, launch time and enlarged picture agree.
 const stock=new Map();
 function loadReel(d){
   if(!d?.file||stock.has(d.file)||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return;
   const film=new Image();film.decoding='async';film.fetchPriority='low';
   film.src='folio/'+d.file+'-scan.webp';stock.set(d.file,film);
   if(stock.size>2)stock.delete(stock.keys().next().value)
 }
 function develop(info,cursor,selected){
   if(!info.strip)return;
   const {ds,parts}=info,current=ds[selected],before=info.scan;
   const delta=cursor-selected,neighbour=ds[selected+Math.sign(delta)];
   let d=null;
   if(current.file&&!quiet()&&(hover===-1||hover===selected)&&neighbour?.file===current.file){
     loadReel(current);
     const reel=stock.get(current.file);
     if(reel?.complete&&reel.naturalWidth){
       const phase=.5*smooth((Math.abs(delta)-.298)/.202);
       const cell=Math.round(lerp(current.i,neighbour.i,phase));
       if(cell!==current.i){
          const id=current.route.split('?')[0],t=films[id][1]*cell;
          d={...current,i:cell,img:reel.src,route:id+'?t='+t,cap:pad(Math.floor(t/60))+':'+pad(t%60),at:selected};
       }
     }
   }
   if(before?.route===d?.route)return;
   if(before){
     const b=parts[before.at],src=ds[before.at];
     if(d?.at!==before.at){
       $('.negative',b).style.cssText='background-image:url("'+src.img+'");background-size:cover;background-position:center';
       $('small',b).textContent=src.cap;b.setAttribute('aria-label',src.cap);
     }
   }
   info.scan=d;
   if(d){
      const b=parts[d.at],ix=d.i;
      $('.negative',b).style.cssText='background-image:url("'+d.img+'");background-size:800% 900%;background-position:'+pos(ix%8*100/7,4)+'% '+pos(Math.floor(ix/8)*100/8,4)+'%';
      $('small',b).textContent=d.cap;b.setAttribute('aria-label',d.cap)
   }
 }
 function bindJoin(id,into){
  const finding=id==='report'&&(F.reportView==='move'||(F.id==='editorial'&&F.params.has('reason')));
  const key=id==='report'?(finding?'finding-':'report-')+F.moveReason:id;
  if(activeSeam===key)return;
  if(!passages.has(key)){
   const ds=finding?findingParts(F.moveReason):joins[id](),strip=!!ds.find(d=>d.file);
   if(id==='report'&&!finding)ds.push(findingParts(F.moveReason)[1]);
   const run=dom('div','imprints'+(strip?' strip':''));
   run.dataset.cross=id;
   const field=dom('div','loose-pieces');run.append(field);
   if(finding)run.dataset.transfer='reason';
   for(const [i,d] of ds.entries()){
    const b=dom('button','imprint'+(d.day?' letter-shape':'')+(d.str?' ink-word':'')+(d.file?' frame-art':'')+(d.finding?' stat-piece':''),markup(d)+'<small>'+esc(d.cap||'')+'</small>');
    b.tabIndex=-1;b.setAttribute('aria-label',d.cap||into.w.short);b.dataset.chase='';
    b.onclick=()=>openBridge(d.route,i);field.append(b)
   }
   const label=legend(run,()=>{const i=trail.which;if(i>=0)openBridge(ds[i].route,i,true)});
   const lines=ds.map((d,i)=>phrase(id,d,i));
   passages.set(key,{run,field,ds,strip,parts:$$('.imprint',run),label,more:label.next,lines,finding,which:-1});
  }
  activeSeam=key;resetLens();restBoxes=[];const obj=passages.get(key);
  seam.replaceChildren(obj.run);trail=obj;
 }
 /* As an issue opens, its first sheet is temporarily carried by the
    binding. Rectangles are read from the actual edition, so a mobile
    or a landscape proof ends in the same place that it started. */
 const lead={
   report:[1,4],editorial:[0,2],posters:[0,3],culture:[1,2],
   book:[0,1],video:[2,4],bili:[1,3],mv:[2,4],film:[1,4],
   class:[0,2],activities:[0,2],emotion:[0,2],product:[0,6],game:[1,2],music:[0,1]
 };
 // A loose proof can also be the picture already on a page. For
 // those, borrow the printed position and put it back on reversal.
 // Read positions together before writing any transforms.
 const inHand=new Set();
 function lend(targets){
   for(const el of inHand)if(!targets.has(el)){
     inHand.delete(el);el.removeAttribute('data-lent')
   }
   for(const el of targets)if(!inHand.has(el)){
     inHand.add(el);el.setAttribute('data-lent','')
   }
 }
 function sockets(mode,side,finding,n,ds){
   const seat=[],hide=new Set(),node=panes.get(side);
   if(n>=.229||!node||node.hidden||quiet()){if(inHand.size)lend(hide);return seat}
   const area=stage.getBoundingClientRect();
   const use=(i,sel,exact=true)=>{
     const el=$(sel,node);if(!el||i<0||i>=ds.length)return;
     const r=el.getBoundingClientRect();
     if(r.width<10||r.height<6||r.right<area.x||r.left>area.right||r.bottom<area.y||r.top>area.bottom)return;
     const style=getComputedStyle(el);
     let tilt=parseFloat(style.rotate)||0;
     if(style.transform!=='none'){
       const m=new DOMMatrixReadOnly(style.transform);tilt+=Math.atan2(m.b,m.a)*180/Math.PI
     }
     if(exact&&n>.07)hide.add(el);
     seat[i]={x:r.x+r.width*.5-area.left,y:r.y+r.height*.5-area.top,w:r.width,h:r.height,tilt:clamp(tilt,-22,22)}
   };
   const player='.moving-picture',cue=i=>'[data-cut="'+i+'"] .spool';
   if(side==='report'){
     if(finding)use(1,'.reason[aria-pressed=true] b');
     else {use(0,'.source-paper img:first-child');use(1,'.source-paper img:nth-child(2)')}
   }else if(side==='editorial'){
     if(mode==='report'){
       if(!finding)use(3,'.news-launch .paper-clip');
       use(finding?1:5,'.pull-proof b');use(finding?2:4,'.news-object .paper-clip')
     }else use(0,'.news-object .paper-clip')
   }else if(side==='posters'){
     ds.forEach((d,i)=>{if(d.route.startsWith('posters?')){
       const idx=F.prints.indexOf(d.route.split('print=')[1]);use(i,'[data-print-no="'+idx+'"]')
     }})
   }else if(side==='culture'){
     if(mode==='posters'){
       use(3,'.rewrite');use(2,'[data-voice="1"] img');use(4,'[data-voice="2"] img')
     }else{
       use(0,'[data-voice="0"] img');use(1,'.rewrite')
     }
   }else if(side==='book'){
     if(mode==='culture'){use(2,'.sheet-0 .original-print');use(3,'.sheet-1 .original-print')}
     else use(0,'.lecture-slide img')
   }else if(side==='video'){
     if(mode==='book'){
       use(1,player);for(let j=1;j<6;j++)use(j+1,cue(j))
     }else{
       use(0,cue(1));use(1,cue(2));use(2,player);use(3,cue(4))
     }
   }else if(side==='bili'){
     use(mode==='video'?4:1,'.player-host')
   }else if(side==='mv'){
     if(mode==='bili'){
       use(3,player);for(let j=4;j<ds.length;j++)use(j,'.cut-cells i:nth-child('+Math.max(1,Math.round(ds[j].i/56*25))+')')
     }else{use(2,player);use(1,cue(1));use(0,cue(0));use(3,cue(4))}
   }else if(side==='film'){
     if(mode==='mv'){
       use(4,player);use(5,cue(0));use(6,cue(1));use(7,cue(2))
     }else{
       use(1,player);use(0,cue(0));use(2,cue(2));use(3,cue(3))
     }
   }else if(side==='class'){
     const which=ds.findIndex(d=>d.route.startsWith('class')&&$('.slide-media img',node)?.src.endsWith(d.img));
     use(which,'.slide-media img')
   }else if(side==='activities'){
     ds.forEach((d,i)=>{
        const j=['image34.webp','image33.webp','image32.webp'].findIndex(v=>d.img?.endsWith(v));if(j!==-1)use(i,'[data-issue="'+j+'"] img')
     })
   }else if(side==='emotion'){
     const offset=mode==='activities'?2:0;
     use(offset,'.proofreading em:first-of-type');use(offset+1,'.proofreading span em')
   }else if(side==='music')use(2,'.music-cover');
   lend(hide);return seat
 }
 function envelope(src,finding=false){
  const node=panes.get(src);
  if(!node||node.hidden)return;
  let e;
  const origins=finding?[src==='report'?'.reason[aria-pressed=true] b':'.pull-proof b',...poses[src]]:poses[src];
  for(const selector of origins){
   const a=$(selector,node);
   if(a&&a.offsetWidth&&a.offsetHeight){e=a;break}
  }
  if(!e)return;
  const box=e.getBoundingClientRect(),r=stage.getBoundingClientRect();
  return {x:box.x+box.width/2-r.left,y:box.y+box.height/2-r.top,w:box.width,h:box.height}
 }
 // Lift the exact shot, proof or letter the reader picked, including its
 // current magnification. Only its neighbours fade back into the binding.
 function placeShot(shot,t){
    const {index,data,scene}=shot;
    const b=trail.parts[index];
    const fade=smooth(t/.39),finish=smooth((t-.26)/.674);
    let target=envelope(scene);
    if(scene==='book'&&data.img){
      const sel=data.img.endsWith('banner.png')?'.sheet-1 .original-print':'.sheet-0 .original-print';
      const el=$(sel,panes.get('book')||stage);
      if(el?.offsetWidth){
        const r=el.getBoundingClientRect(),a=stage.getBoundingClientRect();
        target={x:r.x-a.left+r.width*.5,y:r.y-a.top+r.height*.5,w:r.width,h:r.height}
      }
    }
    const middle={x:lerp(shot.x,w*.50,.57),y:lerp(shot.y,h*.46,.57),w:Math.max(shot.w,Math.min(.55*w,h*.81)),h:shot.h};
    middle.h=Math.min(middle.w*shot.h/shot.w,h*.78);
    if(data.day){middle.w=middle.h*.72;middle.y=h*.49}
    if(!target||!target.w||!target.h)target=middle;
    if(data.day){
       target.h=Math.min(target.h,h*.85);target.w=Math.min(target.w,target.h*.84)
    }
    const a=smooth(t/.46);
    const coord=key=>lerp(lerp(shot[key],middle[key],a),target[key],finish);
    const cx=coord('x'),cy=coord('y'),bw=Math.max(2,coord('w')),bh=Math.max(2,coord('h'));
    seam.inert=true;seam.hidden=false;seam.style.opacity='1';
    trail.more.style.opacity=String(1-fade);
    for(const [j,p] of trail.parts.entries()){
      prop(p,'--reveal',0);
      if(j!==index)p.style.opacity=String((1-fade)*shot.opacity[j])
    }
    b.style.width=pos(bw,1)+'px';b.style.height=pos(bh,1)+'px';
    b.style.zIndex='128';
    b.style.transform='translate3d('+pos(cx-bw*.5,1)+'px,'+pos(cy-bh*.5,1)+'px,0) perspective(1400px) rotateZ('+pos(shot.angle*(1-a))+'deg) rotateY('+(data.day?pos(-78*finish):0)+'deg)';
    b.style.opacity=String(1-smooth((t-(data.day?.44:.62))/(data.day?.36:.32)));
 }
 // The camera moves over the proofs. A roll is long enough to have a
 // beginning, a working middle and a conclusion. Farther pieces enter
 // through the edge instead of shrinking the entire run to fit a screen.
 const tracksOf={
   report:[.75,1.9,3,3.8,5],editorial:[0,.96,1.88,2.96,4],
   posters:[.08,1,2.14,3,3.88],culture:[0,1,1.67,2.22,3],
   book:[0,1.66,3.3,4.7,6],video:[0,1.65,3.61,4.66,6],
   bili:[.18,2.76,5.5,7.77,9.68],mv:[.18,1.97,3.64,5.35,6.86],
   film:[0,1.65,3.35,4.55,6],class:[0,1,2,3,4],
   activities:[0,.92,1.58,2.3,3],emotion:[0,.93,1.67,2.25,3],
   product:[0,1.54,3,4.46,6],game:[.18,1.46,2.55,3.78,5]
 };
 const mixKeys=(arr,q)=>{
   const p=clamp(q)*(arr.length-1),i=Math.min(arr.length-2,Math.floor(p));
   return lerp(arr[i],arr[i+1],p-i)
 };
 // Dimensions belong to the source material. Portrait and landscape
 // use the same negative; the long axis changes with the reading surface.
 function aspect(mode,i,d){
   if(d.day)return .696;
   if(d.file||d.route.startsWith('bili?')||mode==='book')return 16/9;
   if(d.str||d.finding)return 1.85;
   if(mode==='report')return i<3?.707:.645;
   if(mode==='game')return 1;
   if(mode==='editorial')return i<2?.667:.563;
   if(mode==='posters')return i<=1?.667:.56;
   if(mode==='culture')return [.563,.563,.707,.413][i];
   if(mode==='class'&&i<2||mode==='film')return 16/9;
   return .662
 }
 function layout(mode,ds,k,thin,finding,v){
   const q=clamp((k-.229)/.542),len=ds.length;
   const paper=mode==='report'&&!finding;
   const series=paper?[0,1,2,5,3,4]:null;
   const cursor=mixKeys(finding?[0,.8,1,1.28,2]:tracksOf[mode],q);
   const selected=series?series[Math.round(cursor)]:Math.round(cursor);
   const strip=['book','video','mv','film'].includes(mode),press=['editorial','posters','culture','class'].includes(mode);
   const out=[];
   const arch=(s,gap,slope)=>gap*Math.tanh(s*slope);
   for(let i=0;i<len;i++){
     const d=ds[i],order=paper?series.indexOf(i):i,s=order-cursor;
     const a=Math.abs(s),front=Math.exp(-1.275*s*s),lead=Math.exp(-.79*s*s),ink=d.str!=null;
     const r=aspect(mode,i,d);
     const wi=r>1.32;
     const l=order-(len-1)*.5;
     let x=w*.5,y=v*.5,bw,bh,az=0,ay=0,cap=0;
     if(thin){
        // Lean in and follow the material down the page, with no second
        // scroll container. A landscape frame still shows its whole crop.
        const film=strip||mode==='bili';
        const wide=film?.531+.315*lead:wi?.481+.337*lead:.338+.302*lead;
        const ratio=wi?1.778:r;
        bw=Math.min(w*wide,v*(wi?.21+.197*lead:.26+.33*lead)*ratio);bh=bw/ratio;
        if(film){
           const path=arch(s,.304,.95)+s*.091;
           y=v*(.469+path);x=w*(.5-.126*Math.sin(s*1.79+order*.177)*(1-front));
           az=(mode==='bili'?.6:4.5)*Math.sin(order*1.62+.31-q*3)*(1-front);
           ay=-Math.tanh(s)*10;cap=clamp(1-.27*a)
        }else if(mode==='product'){
           bw=Math.min(w*(.334+.231*lead),v*(.236+.325*lead)*r);bh=bw/r;
           x=w*(.5+arch(s,.275,.97)+.033*Math.sin(l*1.51));
           y=v*(.492+arch(s,.247,.8)+s*.076);az=16*Math.tanh(s*.87)-2.3;ay=-Math.tanh(s)*11
        }else if(mode==='emotion'){
           bw=w*.595;bh=v*(.145+.065*lead);
           x=w*(.5+Math.sin(order*2.43+.84)*.167*(1-front));
           y=v*(.471+arch(s,.196,1)+s*.117);cap=1
        }else{
           // Stagger a pair of print runs so their corners lead into one
           // another without tiny multi-column thumbnails.
           x=w*(.499+arch(s,.27,.914)+Math.sin(l*2.2)*.058*(1-front));
           y=v*(.488+arch(s,mode==='report'?.297:.239,1.08)+s*.103);
           az=clamp(s*10,-13,13)+Math.sin(1.79*l-q*2)*3;ay=-Math.tanh(s)*11;
           if(mode==='game'&&i>1){
             bw=bh=Math.min(w*(.331+.316*lead),v*(.256+.259*lead));az*=.57
           }
           if(ink){bw=w*.486;bh=v*.179;cap=1;az=ay=0}
           if(d.finding){bw=Math.min(w*(.402+.272*lead),v*.467);bh=bw*.736;x=w*(.5+arch(s,.22,1.08));az=ay=0}
           if(press&&wi){bw=Math.min(w*(.458+.397*lead),v*.77);bh=bw/r}
        }
     }else if(mode==='product'){
        // A full fan, as if lifting one envelope at a time from the stack.
        const curve=(s*.168+l*.072),edge=Math.min(1,a/3);
        bw=Math.min(w*(.114+.106*lead),v*(.31+.203*lead));bh=bw/r;
        x=w*(.5+Math.sin(curve)*.53+.092*Math.tanh(s*1.32));
        y=v*(.46+.342*(1-Math.cos(curve))-.024*lead+.045*Math.sin(l*.969+q*3));
        az=clamp(curve*37,-37,37)*(1-.66*front);ay=-Math.tanh(s)*16
     }else if(mode==='game'){
        const scale=Math.min(w*(.141+.135*lead),v*(.325+.346*lead));
        bw=scale*(d.day?.737:1);bh=scale;
        x=w*(.492+s*.158+arch(s,.108,1.74));
        y=v*(.463+.092*Math.sin(l*1.45+q*4)*(1-lead));
        az=(1-lead)*(d.day?l*4:Math.sin(i*1.73)*5.7);ay=-Math.tanh(s)*23;cap=1
     }else if(ink){
        bw=w*(.217+.087*lead);bh=v*(.261+.07*lead);
        const line=mode==='emotion';cap=1;
        x=w*(.501+s*(line?.213:.242)+arch(s,.108,.91));
        y=v*(.461+Math.sin(l*1.19-q*5.1)*(line?.154:.118)*(1-.72*lead))
     }else if(mode==='report'){
        const gap=finding?.244:.159;
        x=w*(.5+s*gap+arch(s,.099,1.72));
        if(d.finding){
          bw=Math.min(w*(.189+.128*lead),v*.735);bh=bw*.66;
          y=v*(.482-.03*lead)
        }else{
          bh=Math.min(v*(.496+.32*lead),w*(.212+.155*lead));bw=bh*r;
          y=v*(.476+.095*Math.sin(l*1.52+q*3.1)*(1-lead)-.012*lead);
          az=clamp(s*5.8,-15,15)*(1-lead)+Math.sin(i*1.12)*2.8;ay=-Math.tanh(s)*12;
          cap=finding?1:0
        }
     }else if(strip){
        // A film, like a cutting table: keep the frame being discussed
        // uncropped. A second motion in the opposite phase lifts its neighbour.
        const wave=mode==='book'?.911:mode==='video'?1.02:mode==='film'?.71:.832;
        const ang=l*wave+(mode==='mv'?1.88:mode==='film'?.4:0)-q*3.35;
        bw=Math.min(w*(.177+.244*front+.054*lead),v*(.58+.61*lead));bh=bw/r;
        x=w*(.5+s*.158+arch(s,.153,1.5));
        y=v*(.452+Math.sin(ang)*(.178+.027*Math.cos(i*2.8))*(1-.84*lead));
        az=Math.cos(ang)*8*(1-front);ay=-Math.tanh(s*.94)*25;cap=clamp(1-(a-1.3)*.6)
     }else if(mode==='bili'){
        // B station covers widen into the animated film's full frame.
        const max=Math.min(w*.443,v*1.14);
        bh=lerp(v*(i<3?.348:.452),max*9/16,lead);
        bw=lerp(w*(i<3?.133:.076),max,front);
        x=w*(.5+s*.091+arch(s,.217,1.61));
        y=v*(.492+.13*Math.sin(l*.927-q*6.3)*(1-lead));
        az=0;ay=-Math.tanh(s*.68)*27;cap=0
     }else{
        const special=mode==='activities';
        bh=Math.min(v*(.495+.316*lead),w*(.145+.118*lead)/r);
        bw=bh*r;
        if(wi){bw=Math.min(w*(.209+.18*lead),v*.98);bh=bw/r}
        const gap=mode==='class'?.202:mode==='culture'?.174:special?.198:.159;
        const wave=mode==='posters'?Math.sin(l*3.14+.91-q*.42):Math.sin(l*1.32+q*2.65+(mode==='culture'?.78:0));
        x=w*(.5+s*gap+arch(s,wi?.127:.079,1.3));
        y=v*(.46+.11*wave*(1-lead));
        az=mode==='posters'?(i%2===0?5:-6)*(1-lead):Math.sin(l*1.836-q*3)*7*(1-lead);
        ay=-Math.tanh(s)*21;cap=clamp(1-(a-1.72))
     }
     // Preserve the endpapers in view rather than marooning the
     // first / last one in the middle of an empty field.
     const runIn=1-smooth(cursor/1.6),runOut=1-smooth((len-1-cursor)/1.6);
     if(thin)y+=v*(runOut-runIn)*(strip?.115:.102);
     else x+=w*(runOut-runIn)*(mode==='product'?.175:strip?.16:.171);
     out.push({x,y,bw,bh,az,ay,lead,cap:Math.max(0,cap),level:45+lead*41-2*a,cursor:s})
   }
      // Keep the annotated number legible as the two article excerpts
   // pass it; projected page corners must never cut through its digits.
   if(mode==='report'){
     const badge=out[finding?1:5];
     const room=thin?Math.min(v*.39,badge.bh*.83+v*.077):badge.bw*.5+w*.019;
     for(const [i,p] of out.entries()){
        if(p===badge)continue;
        const sign=Math.sign(p.cursor-badge.cursor);
        if(thin){
           const d=(p.y-badge.y)*sign;
           const shift=Math.max(0,room*.61+p.bh*.512-d);
           badge.y-=sign*shift*(1-badge.lead);
           p.y+=sign*shift*badge.lead;
           const a=Math.abs(p.az)*Math.PI/180;
           const edge=(p.bh*Math.cos(a)+p.bw*Math.sin(a))*.5+v*.088;
           const move=(clamp(p.y,edge,v-edge)-p.y)*(1-smooth((Math.abs(p.cursor)-.5)/.33));
           if(move*sign<0)badge.y+=move;
           p.y+=move
        }else{
           const d=(p.x-badge.x)*sign;
           p.x+=sign*Math.max(0,room+p.bw*.51-d);
        }
     }
     if(thin){
       const air=Math.min(v*.19,Math.max(.21*badge.bw+38,v*.139));
       for(const p of out){
          if(p===badge||Math.abs(p.cursor)<.5)continue;
          const sign=Math.sign(p.cursor-badge.cursor);
          const a=Math.abs(p.az)*Math.PI/180;
          const edge=(p.bh*Math.cos(a)+p.bw*Math.sin(a))*.5+air;
          const remaining=edge-(p.y-badge.y)*sign;
          if(remaining>0)p.y+=sign*remaining*smooth((Math.abs(p.cursor)-.5)/.28)
       }
     }
   }
   return {out,selected,cursor}
 }
 // The last sleeve actually turns over to become the envelope.
 function envelopeTurn(k,a){
  const fd=clamp((k-.122)/.749),e=smooth(fd),thin=w<710;
  const ds=trail.parts;trail.label.note.style.opacity='0';
  seam.inert=true;seam.style.opacity=String(a);
  const sides=[envelope('music'),envelope('contact')];
  const ox=lerp(sides[0]?.x||.27*w,w*.5,smooth(k/.26));
  const oy=lerp(sides[0]?.y||.49*h,h*.475,smooth(k/.26));
  const cx=lerp(ox,sides[1]?.x||w*.50,smooth((k-.74)/.26));
  const cy=lerp(oy,sides[1]?.y||h*.39,smooth((k-.74)/.26));
  const side=Math.min(h*.575,w*(thin?.68:.375))*(1+Math.sin(e*Math.PI)*.18);
  ds.forEach((b,i)=>{
    const bw=side,bh=i?bw*.636:bw;
    b.style.width=bw+'px';b.style.height=bh+'px';
    b.style.opacity=i?e>.5?'1':'0':e<=.5?'1':'0';
    b.style.transform='translate3d('+(cx-bw*.5)+'px,'+(cy-bh*.5)+'px,0) perspective(1350px) rotateY('+(-180*e+(i?180:0))+'deg) rotateZ('+lerp(-8,8,e)+'deg)';
    prop(b,'--reveal',0)
  })
 }
 function bridge(l,r,k,alpha){
  if(flight?.shot&&flight.shot.cross===activeSeam){
    if(inHand.size)lend(new Set());
    trail.label.note.style.opacity='0';trail.field.style.clipPath='none';
    placeShot(flight.shot,flight.t);
    return
  }
  if(l===r||alpha<.001){
    if(inHand.size)lend(new Set());seam.hidden=true;resetLens();return
  }
  const mode=l.id,left=k<=.5,side=left?l.id:r.id;
  const n=Math.min(k,1-k);
  bindJoin(mode,r);seam.hidden=false;
  if(mode==='music'){if(inHand.size)lend(new Set());envelopeTurn(k,alpha);return}
  const {parts,ds,strip,finding,field}=trail;
  const source=n<.24?envelope(side,finding):null;
  const seat=sockets(mode,side,finding,n,ds);
  let binding;
  if(flight?.bundle&&n<.229){
    const above=bundle.parentNode===header;
    binding={x:w*.491,y:above?-18:h+18,w:41,h:30}
  }
  const thin=w<765||w/h<1.045;
  const labelRoom=thin?clamp(h*.226,124,188):clamp(h*.19,91,172);
  const room=h-labelRoom;
  const H=Math.max(90,room);
  const {out,selected,cursor}=layout(mode,ds,k,thin,finding,H);
  const landing=finding?1:lead[mode][left?0:1];
  const origin=source||{x:w*(left?.644:.355),y:H*.498,w:w*.28,h:H*.48};
  const sectionAt=smooth((n-.017)/.206);
  const expansion=smooth((n-.041)/.183);
  const active=n>.193&&mode!=='music';
  trail.run.classList.toggle('leaf-table',n>.115);
  trail.run.classList.toggle('portrait',thin);
  trail.run.dataset.selected=String(selected);
  seam.style.opacity=String(pos(alpha));
  seam.inert=!active;seam.dataset.kind=strip?'film':'print';
  const highlighted=hover>=0?hover:selected;
  develop(trail,cursor,selected);
  const hurry=!!flight?.through||!!flight?.wide;
  trail.run.classList.toggle('skimming',hurry);
  trail.run.classList.toggle('turning',!hurry&&!parked&&(!!flight||!!heading||dragging));


  for(let i=0;i<parts.length;i++){
    const b=parts[i],data=ds[i],p=out[i];
    const socket=seat[i],hero=i===landing;
    const delay=hero?0:Math.min(.038,.009*Math.abs(i-landing));
    const growth=socket?smooth((n-.057-Math.min(.018,delay))/.151):hero?sectionAt:smooth((n-.033-delay)/.159);
    const {bw,bh,cap}=p;
    let {x:cx,y:cy,az,ay,level}=p;
    if(data.finding){prop(b,'--print-grown',sectionAt);level=Math.max(58,level)}
    if(!quiet()&&k>.21&&k<.79&&!dragging&&!flight&&strengths.length){
      const lift=strengths[i]||0;
      if(lift>.001||strengths.some(n=>n>.01)){
        let push=0;
        for(let j=0;j<strengths.length;j++){
          const dist=i-j;
          if(dist)push+=Math.sign(dist)*Math.exp(-Math.abs(dist)*.54)*strengths[j]
        }
        const maxZ=data.finding||data.str?1.043:strip&&!thin?(mode==='bili'?1.19:1.23):1.087;
        const zoom=lerp(1,maxZ,lift);
        p.extra=zoom;
        cx+=push*w*(thin?.044:.068);
        ay*=1-lift;az*=1-lift;
        if(!data.str&&!data.finding)cy+=lift*(H*.46-cy)*.53;
        if(lift>.01){
          if(mode==='bili'&&!thin){
            p.extraW=lerp(1,clamp((w*.371)/bw,1,5),lift);
            p.extraH=lerp(1,clamp((w*.371*.5625)/bh,1,1.36),lift);
          }
          const aw=(p.extraW||zoom)*bw*.50,ah=(p.extraH||zoom)*bh*.50;
          cx=clamp(cx,Math.min(w*.5,aw+8),Math.max(w*.5,w-aw-8));
          cy=clamp(cy,Math.min(H*.5,ah+7),Math.max(H*.5,H-ah-15));
          level=i===hover?122:level+37*lift;
        }
      }
    }
    restBoxes[i]=thin&&Math.abs(p.cursor)>1.52?null:{x:p.x,y:p.y,w:Math.max(1,bw),h:Math.max(1,bh),a:p.az*Math.PI/180};
    // Keep text and covers sharp. The hero moves from the actual object
    // in the live page. The other leaves open at staggered distances.
    const bend=(1-growth)*growth;
    const local=hero||(mode==='report'&&((left&&i<3)||(!left&&i>2)))||(mode==='product'&&!left);
    const invite=socket||binding||(local?origin:thin?{x:cx,y:left?h+bh*.62:-bh*.58}:{x:left?w+bw*.6:-bw*.6,y:cy});
    cx=lerp(invite.x,cx,growth)+(socket?0:(i-landing)*w*(thin?.063:.023)*bend);
    cy=lerp(invite.y,cy,growth)-Math.sin((i+1)*1.05)*H*.32*bend;
    az=lerp(socket?socket.tilt:hero?0:Math.sign(i-landing)*27,az,growth);
    ay=lerp(socket||hero?0:Math.sign(i-landing)*34,ay,growth);
    const zoom0=socket?clamp(Math.min(socket.w/bw,socket.h/bh),.052,3.23):binding?.079:hero?clamp(Math.min(origin.w/bw,origin.h/bh),.16,2.1):local?.36:.67;
    const fit=lerp(zoom0,1,growth);
    const visible=hero||socket?1:smooth((growth-.05)/.56);
    const light=clamp((strengths[i]||0)+p.lead);
    const distance=Math.abs(p.cursor),depthAlpha=thin?smooth((distance-(data.str?1.12:1.01))/(data.str?.65:.87)):0;
    const clarity=thin?.68+.32*light:.804+.196*light;
    const ref=mode==='bili'&&!thin;
    const scale=fit*(p.extra||1);
    const sx=fit*(p.extraW||p.extra||1),sy=fit*(p.extraH||p.extra||1);
    const sizeX=ref&&p.extraW?bw*sx:Math.max(1,bw),sizeY=ref&&p.extraH?bh*sy:Math.max(1,bh);
    b.style.width=pos(sizeX,1)+'px';b.style.height=pos(sizeY,1)+'px';
    b.style.zIndex=String(Math.round(n<.172&&hero?105:level));
    b.style.transform='translate3d('+pos(cx-sizeX/2,2)+'px,'+pos(cy-sizeY/2,2)+'px,0) perspective('+Math.max(950,w*1.46)+'px) rotateZ('+pos(az,2)+'deg) rotateY('+pos(ay,2)+'deg) scale('+pos(ref&&p.extraW?1:scale)+')';
    const opacity=visible*(1-expansion*(1-clarity))*(1-depthAlpha*expansion);
    b.style.opacity=String(pos(opacity));
    b.style.pointerEvents=active&&opacity>.27?'auto':'none';

    prop(b,'--word-weight',data.str?clamp(1-Math.abs(p.cursor)*.14,.66,1):1);

    prop(b,'--reveal',Math.max(cap,strengths[i]||0)*expansion);

  }
  typeset(trail,highlighted,smooth((n-.152)/.079),H*(1-expansion)*.055,parked,hurry);
  field.style.clipPath='inset(0 0 '+pos(labelRoom*expansion,1)+'px)';
  const at=hover===-1?cursor:out[hover].cursor+cursor;
  prop(trail.run,'--ink-pin',clamp(at/(parts.length-1)));
  prop(trail.run,'--rift',sectionAt)
 }
 /* A long jump pulls out to the same objects, never loading video players
    or embedded apps just because they pass the centre for one frame. */
 let objects=[];
 function glide(alpha){
   if(alpha<.001){atlas.hidden=true;return}
   if(!objects.length){
    objects=track.map(({w:item,id})=>{
      const btn=dom('div','drift-object',id==='contact'?'<img src="folio/mark.svg" alt="">':F.art(item));
      atlas.append(btn);return btn
    })
   }
   atlas.hidden=false;atlas.style.opacity=String(alpha);
   const thin=w<740;
   objects.forEach((o,i)=>{
     const s=track[i],distance=x<s.a?s.a-x:x>s.b?s.b-x:0;
     const d=distance===0?0:Math.sign(distance)*(Math.abs(distance)**.78);
     if(Math.abs(d)>3.4){o.hidden=true;return}
     o.hidden=false;
     const q=Math.abs(d),cx=w*(.5+d*(thin?.394:.238)),cy=h*(.50+.128*Math.sin(1.71*d+i*.66)-.04*Math.cos(d*3.6));
     const edge=Math.min(w*(thin?.58:.298),h*.61);
     const m=1.02/(1+.38*q*q);
     o.style.height=edge+'px';o.style.width=edge+'px';
     o.style.zIndex=String(Math.round(85-q*15));
     o.style.transform='translate3d('+pos(cx-edge*.5,1)+'px,'+pos(cy-edge*.5,1)+'px,0) perspective(1200px) rotateY('+pos(-d*16,1)+'deg) rotateZ('+pos(6*Math.sin(2.81*i)+3*d,1)+'deg) scale('+pos(m)+')';
     o.style.opacity=String(clamp(1.06-.18*q))
   })
 }
 // The reading position has the dimensions of the work. In the open
 // interval it belongs to the visitor, even after the wheel has stopped.
 // Only the narrow unreadable hinge at either edge has a magnetic bias.
 const low=.232,high=1-low,isRun=a=>a.l!==a.r&&a.l.id!=='music';
 const inSpread=a=>isRun(a)&&a.k>.197&&a.k<.803;

 function paint(){
   if(!live)return;
   const loc=locate(x),{l,r,k,near}=loc,part=Math.min(k,1-k);
   const depth=quiet()?0:flight?.wide?smooth(Math.min(flight.t,1-flight.t)*4.6):0;
   if((!flight||flight.hand)&&near.id!==F.id&&!mapping){
     // Do not run the next app, change a tab, or discard a player
     // just because its proof has entered the frame.
     const inside=loc.l.id===F.id||loc.r.id===F.id;
     if(!inside||part<.19)activate(near.id)
   }
   const keep=shown;shown=new Set();
   const midway=quiet()?Number(inSpread(loc)):smooth((part-.009)/.109)*(1-depth);
   if(!flight?.wide||depth<1){
      if(k<.268)phase(l,-k*1.35,depth);
      if(r!==l&&k>.732)phase(r,(1-k)*1.35,depth);
   }
   for(const el of keep)if(!shown.has(el))isolate(el);
   stage.classList.toggle('crossing',midway>.12||depth>.35);
   stage.classList.toggle('moving',Math.abs(x-goal)>.001||!!flight||dragging);
   bridge(l,r,k,midway);glide(depth);
   const idle=l.id==='posters'?.32:l.id==='culture'?.115:l.id==='editorial'?.145:l.id==='emotion'?.18:l.id==='music'?(F.vinyl?.()?.playing ? .29:.105):l.id==='class'?.1:l.id==='activities'?.14:0;
   drawFlow(k,Math.max(midway*.86,idle*(1-k),depth*.92),l.id,l.i);
   if(near.id==='posters'&&(!flight||flight.hand)&&F.id==='posters'&&x>=near.a&&x<=near.b){
     const print=F.prints[clamp(Math.round((x-near.a)/perPrint),0,F.prints.length-1)];
     if((F.params.get('print')||F.prints[0])!==print)F.query(print===F.prints[0]?{}:{print})
   }
   const stopped=!flight&&!dragging&&!mapping&&Math.abs(goal-x)<.00012;
   const reading=inSpread(loc)&&(!flight||flight.hand)&&!mapping;
   showJoint(reading?[l.id,r.id]:null);
   if(stopped&&reading)syncLeafFocus();
   if(stopped&&!mapping&&!dragging&&!heading)F.rememberCurrent?.(parked?{from:l.id,p:+k.toFixed(4)}:null);
   position(l.i,r.i,k);
 }
 function nextFrame(){if(!frame)frame=requestAnimationFrame(tick)}
 function tick(time){
   frame=0;if(!live)return;
   const dt=prev?clamp(time-prev,5,57):16.67;
   prev=time;
   if(flight){
      velocity=0;
      const u=clamp((time-flight.start)/flight.ms);
      const f=flight;
      let t;
      if(f.shot)t=smooth(u);
      else if(f.hand)t=lerp(smooth(u),1-(1-u)**2,f.impulse||0);
      else if(f.wide)t=smooth(u);
      else if(f.through){
         // Read at the centre, turn faster at the edges. Reversing the
         // same path uses the same poses, including the active paper.
         t=u-Math.sin(4*Math.PI*u)*.0272
      }else t=smooth(u);
      x=f.arc?f.arc(t):lerp(f.startX,goal,t);f.t=t;
      if(u>=1||quiet()){x=goal;flight=null}
   }else if(quiet()||Math.abs(x-goal)<.00038&&Math.abs(velocity)<.000014){
     x=goal;velocity=0
   }else if(dragging){
     x=lerp(x,goal,1-Math.exp(-dt/26));velocity=0
   }else{
     // Analytical critically damped travel. Each wheel pulse adds distance,
     // not a new transition, so a slow reversal remains continuous.
     const omega=1/58,gap=x-goal;
     if(velocity*gap>0)velocity*=.32;
     const c=velocity+omega*gap,decay=Math.exp(-dt*omega);
     const next=goal+(gap+c*dt)*decay;
     velocity=(velocity-omega*c*dt)*decay;
     if((next-goal)*gap<0){x=goal;velocity=0}
     else x=clamp(next,0,end)
   }
   paint();
   if(flight||x!==goal)nextFrame();else{prev=0;stage.classList.remove('moving')}
 }
 function stop(){
   clearTimeout(settle);resetLens();cancelAnimationFrame(frame);frame=0;flight=null;velocity=0;dragging=false;prev=0;heading=0;glidingDirection=0;mapping=false;
 }
 function start(id){
   stop();x=goal=getPoint(id);live=true;stage.classList.add('unbound');paint()
 }
 function leave(keep){
   live=false;stop();showJoint(null);if(inHand.size)lend(new Set());stage.classList.remove('unbound','moving','crossing');
   for(const el of shown){
     el.style.removeProperty('opacity');el.style.removeProperty('transform');
     for(const k of ['--sail','--offset','--range'])el.style.removeProperty(k);
     if(el!==keep)isolate(el)
   }
   shown.clear();seam.hidden=atlas.hidden=true;ctx.clearRect(0,0,w,h)
 }
 function seek(id,instant=false){
   const dest=getPoint(id);
   if(!live||instant||quiet()||Math.abs(x-dest)<.001){start(id);return}
   stop();goal=dest;
   const dist=Math.abs(x-goal),pair=locate(x),s=pair.near,t=at(id);
   const wide=Math.abs(t.i-s.i)>1;
   const through=!wide&&pair.k<.03&&s.id!==id&&Math.abs(t.i-s.i)===1;
   const posX=x;
   let arc;
   if(through&&s.id==='posters'&&t.i>s.i&&s.b-x>.01){
      const stop=s.b;
      arc=u=>u<.23?lerp(posX,stop,smooth(u/.23)):lerp(stop,dest,(u-.23)/.77)
   }
   if(through&&t.id==='posters'&&s.i>t.i&&t.b-dest>.01){
      const stop=t.b;
      arc=u=>u<.77?lerp(posX,stop,u/.77):lerp(stop,dest,smooth((u-.77)/.23))
   }
   flight={start:performance.now(),startX:x,t:0,
     ms:wide?clamp(685+dist*50,800,1270):through?(arc?1680:s.id==='music'?848:1450):clamp(251+455*dist,330,810),
     through,wide,arc};
   nextFrame()
 }
 function stopByHand(){
   clearTimeout(settle);resetLens();
   if(flight){flight=null;goal=x;paint()}
 }
 function finish(){
   if(!live)return;const wasOpen=!!parked;
   stop();if(!wasOpen)goal=getPoint(F.id);
   x=goal;paint()
 }
 function unfold(dir,k=.5,instant=false){
   if(!live)return false;
   const s=at(F.id),l=dir<0?track[s.i-1]:s,r=dir<0?s:track[s.i+1];
   if(!l||!r||l.id==='music')return false;
   stop();goal=lerp(l.b,r.a,clamp(k,low,high));
   if(instant||quiet()){x=goal;paint();return true}
   const distance=Math.abs(goal-x);
   flight={start:performance.now(),startX:x,t:0,ms:clamp(310+473*distance,425,1010),hand:true,impulse:.28};
   nextFrame();return true
 }
 function restore(anchor){
   if(!anchor||!live)return false;
   const l=at(anchor.from),r=l&&track[l.i+1];
   if(!l||!r||![l.id,r.id].includes(F.id)||!Number.isFinite(anchor.p))return false;
   return unfold(F.id===l.id?1:-1,anchor.p,true)
 }
 function margin(x0,dir){
   const a=locate(x0);
   if(a.r!==a.l)return a;
   if(dir>0&&Math.abs(x0-a.l.b)<.0001&&track[a.l.i+1])return {l:a.l,r:track[a.l.i+1],k:0};
   if(dir<0&&Math.abs(x0-a.l.a)<.0001&&track[a.l.i-1])return {l:track[a.l.i-1],r:a.l,k:1};
   return a
 }
 // Put a little weight on a sheet's crease. If you release just past
 // a work, the page is already there under your finger. A longer sweep
 // carries on through; the raw distance is never thrown away mid-gesture.
 function traverse(from,raw){
   const a=locate(from),d=raw-from;
   let point=raw;
   if(inSpread(a)){
     const edge=d>0?a.r.a:a.l.b;
     if((raw-edge)*d>0){
       const follow=smooth((Math.abs(d)-.492)/.429);
       point=lerp(edge,raw,follow)
     }
   }
   return clamp(point,0,end)
 }
 function rest(byDrag=false){
   clearTimeout(settle);
   if(!live||dragging||flight)return;
   const {l,r,k}=locate(goal),travel=goal-gestureX,dir=Math.sign(travel);
   const distance=Math.abs(travel),home=locate(gestureX);
   if(l===r){
     if(l.id==='posters'){
       goal=nearest(goal);
       if(!byDrag&&home.l===l&&home.r===l&&Math.abs(gestureX-goal)<.0005&&distance>.041)goal=clamp(goal+dir*perPrint,l.a,l.b)
     }
   }else if(l.id==='music'){
     goal=distance>.091&&home.l.id==='music'&&home.k===0&&dir>0?r.a:distance>.091&&home.l.id==='contact'&&dir<0?l.b:nearest(goal)
   }else{
     let u=k;
     if(u<low||u>high){
       const fromHere=home.l===l&&home.r===r&&inSpread(home);
       const edge=dir>0?u>high:u<low;
       const opening=home.l===home.r&&!edge&&distance>.036&&!byDrag;
       const bias=opening?.015:edge&&fromHere?.208:.154;
       if(u<bias)u=0;
       else if(u>1-bias)u=1;
       else u=u<.5?low:high;
     }
     if(distance<.038&&byDrag&&home.k===0)u=k>.5?1:0;
     goal=lerp(l.b,r.a,u)
   }
   const jump=Math.abs(goal-x);
   if(!quiet()&&jump>.091&&byDrag){
      const overshot=Math.sign(goal-x)!==dir;
      flight={hand:true,start:performance.now(),startX:x,t:0,
       impulse:overshot?.12:byDrag?.63:.32,ms:clamp(145+385*jump,210,492)}
   }
   heading=0;nextFrame()
 }
 function delta(pxInput,horizontal){
   if(!live||!pxInput)return;
   const t=performance.now(),abs=Math.abs(pxInput),sign=Math.sign(pxInput);
   const fresh=t-wheeling>193||heading!==sign;
   const resume=flight?.hand&&t-wheeling<221&&glidingDirection===sign;
   stopByHand();
   if(fresh){if(heading&&sign!==heading)goal=x;gestureX=wheelGoal=goal}
   if(resume)gestureX=wheelGoal=x;
   // Mouse wheels and finger-driven trackpads share the same distance,
   // with a soft cap on the large, discrete wheel reports.
   const mag=horizontal?abs/493:abs<=67?abs/352:67/352+(abs-67)/353;
   const base=margin(wheelGoal,sign);
   const long=['bili','video','book','film','mv','product'].includes(base.l.id);
   const stride=base.l===base.r?perPrint/.313:(base.r.a-base.l.b)*(long?.846:base.l.id==='music'?1.42:1);
   const speed=clamp(mag,0,.98)*sign;
   const slide=base.l===base.r?clamp(speed*stride,-.44,.44):speed*stride;
   wheelGoal=clamp(wheelGoal+slide,0,end);goal=traverse(gestureX,wheelGoal);
   wheeling=t;heading=sign;glidingDirection=sign;
   settle=setTimeout(rest,155);nextFrame()
 }
 function begin(){
   stopByHand();dragging=true;gestureX=x;goal=x;heading=0;glidingDirection=0;
   return x
 }
 function dragTo(startX,d,speed=0){
   if(!dragging)return;
   const target=traverse(startX,startX+d*.887);
   heading=Math.sign(target-goal)||heading;goal=target;nextFrame()
 }
 function release(speed,cancel=false){
   if(!dragging)return;dragging=false;
   if(cancel){goal=gestureX;heading=0;nextFrame();return}
   const delta=goal-gestureX;
   if(Math.sign(speed)!==Math.sign(delta)||Math.abs(delta)<.038)speed=0;
   const light=w<780?.068:.111;
   goal=traverse(gestureX,goal+clamp(speed*light,-.215,.215));
   rest(true)
 }
 function selectPrint(i){F.go('posters',i?{print:F.prints[i]}:{},true)}
 function homeward(){return x<.017&&goal<.016}
 function stepStop(dir,art=false){
   const state=locate(goal);
   if(art&&!flight&&!dragging&&!inSpread(state)){
      const a=margin(x,dir);
      if(isRun(a)&&unfold(dir))return true
   }
   const dest=(dir>0?anchors.find(n=>n>goal+.001):[...anchors].reverse().find(n=>n<goal-.001));
   if(dest==null)return false;
   const s=locate(dest).near;
   if(s.id==='posters')selectPrint(Math.round((dest-s.a)/perPrint));
   else F.go(s.id);
   return true
 }
 function map(t){
   if(!live)return;
   stopByHand();clearTimeout(settle);mapping=true;
   const i=clamp(Math.floor(t),0,track.length-2),s=track[i],r=track[i+1];
   x=goal=lerp(s.a,r.a,t-i);paint()
 }
 function unmapped(){mapping=false}
 // A tap on an unfolding piece takes precedence over the sweep.
 stage.addEventListener('pointerdown',e=>{
    if(!live||quiet()||!e.isPrimary||e.button||!e.target.closest('.imprint,.join-label'))return;
    if(!inSpread(locate(x)))return;
    if(flight||frame||heading){
       stop();goal=x;paint()
    }
 },true);

 // Warm only the adjoining bindings, after first paint. Never start a
 // video, app or third-party request on behalf of a passing frame.
 const buffer=new Map();
 let plan=0;
 function prime(id){
   const token=++plan;
   if(quiet()||document.hidden||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return;
   const s=at(id==='home'?'report':id);
   if(!s)return;
   const warm=()=>{
     if(token!==plan||document.hidden)return;
     const ps=[s,track[s.i-1]].filter(Boolean);
     for(const p of ps)for(const d of joins[p.id]?.()||[]){
       if(d.file)loadReel(d);
       const src=F.leaf(d.img);
       if(!src?.startsWith('assets/')||buffer.has(src))continue;
       const im=new Image();im.fetchPriority='low';im.decoding='async';im.src=src;buffer.set(src,im);
       if(buffer.size>28)buffer.delete(buffer.keys().next().value)
     }
   };
   if('requestIdleCallback' in window)requestIdleCallback(warm,{timeout:1850});else setTimeout(warm,560)
 }
 document.addEventListener('project-opened',e=>prime(e.detail));
 document.addEventListener('motion-changed',finish);
 document.addEventListener('sleeve-progress',()=>{
   if(!live||F.id!=='music'||document.hidden||frame||flight||quiet())return;
   drawFlow(0,F.vinyl?.()?.playing ? .30:.105,'music',at('music').i)
 });
 new ResizeObserver(resize).observe(stage);
 resize();atlas.hidden=seam.hidden=true;
 return {start,leave,go:seek,stop,finish,unfold,restore,delta,begin,dragTo,release,homeward,selectPrint,stepStop,map,unmapped,
  enabled:()=>live,active:id=>!!at(id),sweeping:()=>!!flight?.wide,
  get position(){return x},get target(){return goal},get unsettled(){return !!(frame||flight||heading||Math.abs(x-goal)>.0003)},track}
};
})();
