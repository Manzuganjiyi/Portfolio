/* New material lives on the same reading track as the existing work. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,section,note,esc,icon,animate,link}=F;
const {clamp,update,mark}=F.desk;
const stamp=t=>F.pad(Math.floor(t/60))+':'+F.pad(Math.floor(t%60));
const heading=(name,meta,notes)=>'<header class="class-heading work-heading"><h1>'+name+'</h1><span>'+meta+'</span>'+note(notes)+'</header>';
/* A shot-size study of the early notes, never a film player. */
F.notes.butterfly=['Butterfly Net',
 '<section><h3>先把歌和画面写在一起</h3><p>写脚本时，我会把一句歌词和它响起时的画面并排放。只标出“第几秒切镜头”，很容易漏掉一个问题。这句唱完，人物做了什么？</p></section>'+
 '<section><h3>雕像始终不动</h3><p>在早期构思里，我想保留礼拜时那种安静、郑重的气氛。即使人物再盼望得到回应，眼前的雕像也只是供人瞻仰的雕像。</p><p>这幅取景图用同一张线稿推演景别。虚线标出人物的视线。</p></section>',
 'Caroline Polachek feat. Weyes Blood　/　MV 前期分镜'];
F.studyForMV=(el,work)=>{
 const frames=[
  ['全景','台阶把他们隔开。','立像高出几级，仰头才能看见它的脸。',1,0,0],
  ['视线','目光落在雕像脸上。','两张脸落在同一条斜线上，只有一边在等回应。',1.69,-36,-22.5],
  ['近景','画面里只剩下雕像。','能看见低垂的眼睛，依然看不见它回望。',3.05,-155,-54]
 ];
 const node=document.createElement('section');
 node.className='net-study';node.hidden=true;node.setAttribute('aria-label','Butterfly Net 前期构图示意');
 node.innerHTML='<div class="study-board"><div class="study-frame"><img alt="礼拜者在台阶下抬头看立像，细虚线标示视线方向" draggable="false" src="assets/framing.svg">'+
    '<i aria-hidden="true"></i></div></div>'+
    '<div class="study-notes"><div class="study-credit">Caroline Polachek<br><span>feat. Weyes Blood</span></div>'+
    '<div class="study-angles" role="group" aria-label="切换构图">'+frames.map((q,i)=>'<button data-angle="'+i+'">'+q[0]+'</button>').join('')+'</div>'+
    '<div class="study-words" aria-live="polite"><h2></h2><p></p></div></div>';
 work.append(node);
 const pic=$('img',node),tabs=$$('[data-angle]',node);
 let last=-1;
 function frame(n,write=false){
   if(!Number.isInteger(n)||n<0||n>=frames.length)n=0;
   if(last!==n){
     const [,t,p,scale,x,y]=frames[n];
     pic.style.transform='translate('+x+'%,'+y+'%) scale('+scale+')';
     update($('h2',node),t);update($('p',node),p);
     tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
     if(last>=0&&!node.hidden){
       const words=$('.study-words',node);
       words.getAnimations().forEach(a=>a.cancel());
       animate(words,[{opacity:.04,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:320})
     }
     last=n
   }
   if(write&&F.id==='mv')F.query({film:'butterfly',angle:n+1})
 }
 tabs.forEach((b,i)=>b.onclick=()=>frame(i,true));frame(0);
 return {node,frame,angle:()=>last}
};

const source=F.channel.posts.find(v=>v.id==='BV1s32HzMEy2');
const samples=[0,5,13,20,25,30,35,41,46,53,61,66,74,82,87,94,99,106,112,118,124,132,140,146,152,157,163,171,177,182,187,193,199,206,212,219,228,235,240,245,251,258,264,270,276,281,290,296,302,309,314,320,326,332,337,346,352,361,367,374,380,386,393,400,406,411,416,423,428,434,441,447,454,459,465,471,478,487,495,502,508,515,521,528,534,541,547,553,559,565,572,579,586,592,597,604,611,618,624,631,637,643,650,655,661,669,675,680,686,693,702,708,713,720,726,733,738,747,754,763,771,777,784,789,795,803,810,817,824,830,836,842,848,854,861,867,873,880,886,892,897,905,911,917,922,929,936,941,947,954,959,965,970,976,983,989,994,1000,1005,1011,1017,1025,1033,1040,1047,1054,1061,1067,1075,1082,1089,1095,1101,1109,1115,1121,1129,1135,1142,1147,1154,1159,1167,1175,1182,1188,1195,1203,1209,1216,1222,1229,1235,1241,1246,1251,1257,1264,1272,1279,1285,1291,1298,1304,1309,1315,1320,1326,1332,1337,1344,1351,1357,1363,1371,1377,1384,1390,1396,1403,1408,1414,1421,1428,1434,1442,1449,1454,1461,1466,1472,1479,1486,1494,1499,1506,1513,1520,1525,1531,1536,1542,1548,1554,1560,1565,1571,1576,1585,1590,1598,1605,1611,1616,1624,1631,1639,1646,1653,1658,1663,1669,1676,1682,1689,1694,1700,1705,1711,1717,1722,1728,1735,1741,1749,1756,1764,1770,1776,1781,1787,1793,1798,1805,1811,1818,1825,1832,1839,1844,1849,1857,1865,1871,1878,1883,1889,1896,1904,1909,1916,1922,1927,1933,1939,1946,1954,1960,1966,1972,1978,1985,1990,1998,2003,2009,2016,2022,2028,2034,2041,2048,2054,2060,2065,2071,2079,2087,2092,2100,2106,2112,2118,2125,2131,2137,2143,2149,2156,2162,2168,2175,2182,2188,2194,2200,2208,2215,2221,2226,2232,2239,2247,2255,2260,2266,2271,2277,2283,2288,2295,2301,2308,2317,2322,2328,2334,2340,2345,2351,2358,2364,2370,2376,2382,2387,2394,2399,2406,2414,2419,2426,2433,2439,2445,2452,2458,2466,2472,2478,2484,2490,2497,2503,2508,2514,2520,2526,2532,2538,2544,2551,2556,2563,2571,2577,2582,2587,2592,2600,2606,2614,2621,2627,2632,2640,2646,2651,2660,2667,2673,2678,2683,2689,2695,2701,2707,2715,2721,2727,2733,2738,2744,2749,2755,2762,2768,2774];
const cuts=[
 [0,'遗愿','我死后，主播终于<wbr>给我上了房管。','葬礼刚办完，棺材里的手机响了。接下来要争这个账号的，是我和我的尸体。'],
 [152,'直播间','我发的弹幕，<wbr>被我自己删了。','我换了个账号去骂房管，点进他的主页才发现，那是我自己的账号。'],
 [983,'修仙','别人忙着修炼，<wbr>长大的却是我。','故事离开直播间，连修仙也有了培训中心。越多人练功，这只企鹅就长得越大。'],
 [1722,'心魔','两个人长得一样，<wbr>谁是心魔？','同一张脸出现在门里和门外。分清她们的办法，藏在两个人记得的事情里。'],
 [2221,'地球','地球没了。<wbr>我得替它上班。','开头连直播间都管不了的企鹅，现在接手了整个地球，还得想办法对付太阳。'],
 [2497,'生日','又有人来敲门。','这次，来的人举着一块生日牌。故事绕过了整个宇宙，又回到了门口。']
];
const last=2777;
const steps=[...cuts.map(c=>c[0]),last];
const tissue=t=>{
 let i=steps.length-2;
 while(i>0&&steps[i]>t)i--;
 return i;
};
const seconds=p=>clamp(Math.floor(Number(p.get('t'))||0),0,last);
const offset=t=>{const i=tissue(t);return (i+(t-steps[i])/(steps[i+1]-steps[i]))/(steps.length-1)};
const from=u=>{const f=clamp(u)*(steps.length-1),i=Math.min(steps.length-2,Math.floor(f));return Math.round(steps[i]+(steps[i+1]-steps[i])*(f-i))};
const picture=i=>'assets/story/frames-'+Math.floor(i/100)+'.webp';
function nearest(t){
 let low=0,high=samples.length-1;
 while(low<high){const m=(low+high+1)>>1;if(samples[m]<=t)low=m;else high=m-1}
 return low
}
F.startView.story=p=>offset(seconds(p));
F.notes.story=['我死后',
 '<section><h3>从一条弹幕讲起</h3><p>一个人死后，最想要的直播间房管终于到手了。可主播把这个权限给了他的尸体。我把“我”和“我的尸体”分成两个角色，让他们在同一个直播间里互相拆台。</p></section>'+
 '<section><h3>46 分钟的竖屏叙事</h3><p>画面里反复出现手机、直播间和门。手机上的一条消息能换一个说话的人，打开同一扇门，外面可能站着另一个自己。到了地球和太阳交手的段落，企鹅还围着开场的红围巾。</p></section>'+
 '<section><h3>原投稿</h3><p>'+esc(source.title.replace(/^我死后 · /,''))+'</p><a href="'+source.url+'" class="line-link" target="_blank" rel="noopener noreferrer">在 B 站从头看'+icon('out')+'</a></section>',
 '2026.12.28　/　故事创作与视频制作'];
F.views.story=()=>{
 const count=F.channel.posts.length,rank=1+F.channel.posts.filter(x=>x.shares>source.shares).length;
 const values=F.channel.fields.map(([key,k])=>'<div><dt>'+k+'</dt><dd>'+F.channel.display(source[key])+'</dd></div>').join('');
 const marks=cuts.map(([t,n],i)=>'<button data-fragment="'+i+'" aria-label="'+n+'，定位到'+stamp(t)+'"><span>'+n+'</span><time>'+stamp(t)+'</time></button>').join('');
 const el=section('story','<div class="long-film">'+heading('我死后','竖屏叙事动画　/　46:18','创作手记')+
 '<div class="projection">'+
 '<div class="turn-copy"><div class="story-byline"><span>故事创作与视频制作</span><time>2026.12.28</time></div><h2></h2><p></p>'+
 '<a class="view-at" target="_blank" rel="noopener noreferrer"><span></span>'+icon('out')+'</a></div>'+
 '<div class="strip-slot"><a class="screen-tall" target="_blank" rel="noopener noreferrer">'+
 '<span class="vertical-still"></span><i>'+icon('play')+'</i></a></div>'+
 '<div class="film-stat"><div class="stat-line"><button class="stat-rank" data-action="archive" aria-label="按转发数查看全部选录">'+count+' 支选录中转发第 '+rank+icon('arrow')+'</button><time>'+window.selection62.day+'</time></div><dl>'+values+'</dl></div></div>'+
 '<div class="long-seek"><div class="read-frame"><time>00:00</time><div class="film-rail"><i></i>'+
 '<input type="range" data-interactive min="0" max="'+last+'" step="1" value="0" aria-label="浏览长片画面，选择原片起点"></div><time>46:18</time></div>'+
 '<nav aria-label="长片场景">'+marks+'</nav></div></div>');
 const range=$('input',el),time=$('.read-frame time',el),watch=$('.view-at',el),poster=$('.screen-tall',el),dub=$('.vertical-still',el),taps=$$('[data-fragment]',el);
 const title=$('.turn-copy h2',el),intro=$('.turn-copy p',el);
 let segment=-1,visible=-1,current=-1,writing=-1;
 const sheets=new Map();
 const preload=i=>{
    if(i<0||i>=samples.length)return;
    const path=picture(i);if(sheets.has(path))return sheets.get(path);
    const image=new Image();image.decoding='async';image.src=path;sheets.set(path,image);return image
 };
 function draw(i){
    const path=picture(i);
    const image=preload(i);
    const paint=()=>{
      if(visible!==i||image.naturalWidth===0)return;
      if(dub.dataset.src!==path){dub.style.backgroundImage='url("'+path+'")';dub.dataset.src=path}
      dub.style.backgroundPosition=(i%10*100/9)+'% '+(Math.floor(i/10)%10*100/9)+'%';
      poster.classList.add('loaded')
    };
    if(image.complete)paint();else image.onload=()=>{if(picture(visible)===path)draw(visible)};
    if(i%100>82)preload(i+18);
    if(i%100<18)preload(i-18);
 }
 const write=()=>{
   if(F.id==='story'&&writing!==current){writing=current;F.query({t:current})}
 };
 function seek(t,commit=false){
    t=clamp(Math.round(t),0,last);
    if(t===current){if(commit)write();return}
    current=t;
    const i=nearest(t),k=tissue(t);
    if(i!==visible){visible=i;draw(i)}
    if(k!==segment){
      segment=k;
      title.innerHTML=cuts[k][2].replace('<wbr>','<br>');update(intro,cuts[k][3]);
      taps.forEach((b,j)=>b.setAttribute('aria-pressed',j===k));
      for(const n of [title,intro]){
         n.getAnimations().forEach(a=>a.cancel());
         animate(n,[{opacity:.35,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:330})
      }
    }
    const at=stamp(t),href=source.url+(t?'?t='+t:'');
    range.value=t;range.setAttribute('aria-valuetext',cuts[k][1]+' '+at);
    mark(el,'--watch',t/last*100+'%');update(time,at);
    watch.href=poster.href=href;
    update($('span',watch),t?'从 '+at+' 看原片':'在 B 站看全片');
    poster.ariaLabel=(t?'从 '+at+' 打开':'打开')+'《我死后》B 站原片';
    if(commit)write()
 }
 function choose(t){seek(t,true);F.coast.setLocal('story',offset(current))}
 range.oninput=()=>choose(+range.value);
 taps.forEach((b,i)=>b.onclick=()=>choose(cuts[i][0]));
 F.routes.story=()=>{writing=-1;seek(seconds(F.params))};
 el.flowAt=(u,o)=>{
    if(!o.hand||o.k!==0||F.id!=='story')return;
    seek(from(u),o.settled)
 };
 el.restAt=(u,dir,start)=>{
    const k=Math.round(u*6),n=Math.round(start*6);
    if(Math.abs(u-start)<.036&&Math.abs(u-k/6)>.027)return u;
    return clamp((k===n&&Math.abs(u-start)>.052?n+dir:k)/6)
 };
 el.storyTime=()=>current;
 seek(0);
 return el
};
const leaves=[['assets/center/blue.png','蓝蓝'],['assets/center/stage.png','上台']];
F.startView.center=p=>p.get('page')==='2'?1:0;
F.notes.center=['夷陵区青少年成长中心',
 '<section><h3>中心助理</h3><p>我在中心接待来访、接听咨询电话，和学校确认活动安排。日常工作还包括整理档案、登记活动台账和会务后勤。</p></section>'+
 '<section><h3>教师培训与绘本工作坊</h3><p>我协助开展全市心理教师专项培训，参加专业督导和技能训练，也参与了绘本疗愈工作坊的前期筹备，担任中小学心理漫画大赛评委。</p><button data-action="album" class="line-link">看绘本内页'+icon('zoom')+'</button></section>',
 '宜昌市　/　2025.09 — 2026.02'];
F.actions.album=()=>F.zoom(leaves,F.params.get('page')==='2'?1:0);
F.views.center=()=>{
 const el=section('center','<div class="workshop-leaf">'+heading('夷陵区青少年成长中心','中心助理　/　2025.09 — 2026.02','实习工作')+
 '<div class="workshop-meta">中心助理　/　2025.09 — 2026.02</div>'+
 '<div class="folio-spread" aria-label="童心童绘的两幅绘本选页">'+
 leaves.map(([src,name],i)=>'<button data-leaf="'+i+'" aria-label="放大绘本选页 · '+name+'"><img src="'+src+'" draggable="false" alt="'+(i?'女孩走上讲台':'蓝色的小怪兽在窗边听雨')+'"><span>'+icon('zoom')+'</span></button>').join('')+
 '</div><div class="workshop-line"><div><span>工作坊绘本选页</span><h2>童心童绘</h2></div>'+
 '<p>我在中心对接学校，协助筹备全市心理教师专项培训和绘本疗愈工作坊，也担任了中小学心理漫画大赛评委。</p>'+
 '<div class="turn-pages" aria-label="查看绘本">'+leaves.map(([,title],i)=>'<button data-page="'+i+'" aria-label="查看第'+(i+1)+'幅绘本，'+title+'">0'+(i+1)+'</button>').join('')+'</div></div></div>');
 const images=$$('[data-leaf]',el),controls=$$('[data-page]',el);
 let focused=-1;
 function focus(n,write=false){
   if(n!==focused){
     focused=n;el.dataset.openPage=n;
     controls.forEach((b,i)=>b.setAttribute('aria-pressed',n===i));
     images.forEach((b,i)=>{b.dataset.front=String(n===i);b.setAttribute('aria-label',(n===i?'放大':'查看')+'绘本选页 · '+leaves[i][1])})
   }
   if(write&&F.id==='center')F.query({page:n+1})
 }
 const select=i=>{focus(i,true);F.coast.setLocal('center',i)};
 controls.forEach((b,i)=>b.onclick=()=>select(i));
 images.forEach((b,i)=>{
  b.onclick=()=>{const zoom=focused===i||innerWidth>700;select(i);if(zoom)F.zoom(leaves,i)}
 });
 F.routes.center=()=>focus(F.startView.center(F.params));
 el.flowAt=(u,o)=>{
   if(!o.hand||o.k!==0)return;
   const i=u<.5?0:1;if(i!==focused)focus(i,true)
 };
 el.restAt=(u,d,start)=>Math.abs(u-start)>.07&&d?Number(d>0):Math.round(u);
 focus(0);
 return el
};
})();
