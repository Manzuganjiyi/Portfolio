/* Source figures are printed in the two facsimile pages. All comparisons
   here are recalculated from those values. The city sample is a separate design study. */
(() => {
'use strict';
const F=window.Folio,{$,$$,esc,section,pad,icon,head,note,link,mark,tabs,animate}=F;
const pages=[
 ['ttc-cover','封面'],['ttc-contents','目录'],['ttc-chapter','第 06 页　AI 市场需求现状'],
 ['ttc-data','第 07 页　AI Native 企业赛道分布'],['ttc-numbers','第 22 页　不同学历薪资走势']
].map(([src,label])=>['assets/'+src+'.webp',label]);
const industries=[
 ['AI 应用',46.8,39.9],['具身智能',27,31.1],['模型平台',10.6,11.4],['AI Infra',7.8,12.5],['AI for Science',7.8,5.1]
];
const degrees=['本科','硕士','博士'],salary=[
 ['后 10%',20,26,40],['后 25%',30,36,60],['中位数',45,50,82],['前 25%',70,80,139],['前 10%',105,120,220]
];
const towns=[
 ['北京',26,'基础模型、算力芯片与具身智能'],['上海',23,'基础模型、GPU 与具身智能'],['深圳',23,'智能硬件、机器人与智驾感知'],
 ['杭州',18,'开源模型、机器人与视觉空间智能'],['苏州',15,'服务机器人、智能驾驶与工业智能'],['成都',15,'国产算力、工业智能与端侧 AI'],
 ['济南',12,'AI 服务器、工业模型与特种机器人'],['青岛',13,'工业 AI、海洋智能与智慧城市'],['合肥',13,'语音智能、多模态、端侧与具身智能']
];
const byCity=[[7,3,8,2,6],[3,7,6,2,5],[1,2,14,3,3],[3,1,5,1,8],[1,1,5,2,6],[1,4,3,2,5],[0,2,5,0,5],[0,1,2,1,9],[1,2,5,1,4]];
const sectors=['全部方向','基础模型与智能体','芯片与算力','机器人与具身智能','智能驾驶与智能系统','多模态与行业应用'];
const totalFor=(i,s)=>s===0?towns[i][1]:byCity[i][s-1];
const amount=s=>towns.reduce((sum,row,i)=>sum+totalFor(i,s),0);
let industry=0;
const lens=['industry','pay','city'];
F.actions.cityNotes=()=>F.detail('城市里的一个点应该放在哪儿',
 '<section><h3>先辨别一家公司和一处基地</h3><p>我为 TTC 的九城产业地图整理了 158 家企业的资料。同一家公司可能在几座城市开展业务，碰到跨城布局，我把地点的性质直接写在公司名旁边。</p>'+
 '<div class="map-labels"><div><b>小马智行<small>北京研发</small></b><span>Robotaxi 自动驾驶</span></div><div><b>蔚来<small>合肥产业基地</small></b><span>NAD 智能驾驶</span></div></div></section>'+
 '<section><h3>把图签控制在两行</h3><p>第一行写企业简称，第二行留给能认出业务的产品名。比如“智谱 AI”下面写“GLM 大模型”。如果第二行也写成“AI 企业”，地图上相邻的几十家公司就很难分辨了。</p></section>'+
 '<section><h3>点位跟着资料精度走</h3><p>能够核实具体地址的项目才标点。只确认了园区或产业带的，保留区域信息。每家代表企业只按一项主要业务归类，方便比较本次选样的构成。</p></section>',
 'TTC　/　九城产业地图研究稿','notes');
const poptitles=['AI Native 在招企业与职位','不同学历的年薪分布','九城 AI 产业地图'];
F.notes.report=['图鉴里我负责的部分',
 '<section><h3>把求职资料整理成可用的数据</h3><p>我整理了 AI 人才求职资料，补充了公开招聘数据源。核对时，我和同事逐项确认薪资用的是哪一档分位数，海外工作经历和海外学习经历是否分开统计。</p></section>'+
 '<section><h3>调整前两章的图表</h3><p>第 7 页有两组很容易读混的比例。一组以在招企业为分母，另一组以在招职位为分母。把两组数按赛道对齐，读者就能直接对照。我还参与了封面、章节页和内页排版，跟进前两章的图表修改。</p><p>研究和正文由团队共同完成。第 22 页的薪资图来自报告第三章，和第 7 页一起收在这里，方便查阅原图。</p><button class="line-link" data-action="spread">翻阅五张原页'+icon('zoom')+'</button></section>'+
 '<section><h3>发布与分发</h3><p>图鉴发布后，我更新分发进度、整理领取反馈，也参与了公众号文章制作。报告里的“人才流动”一章，后来单独做成了一篇关于跳槽选择的推送。</p><a class="line-link" href="#project/editorial?article=report">查看发布稿'+icon('arrow')+'</a></section>'+
 '<section><h3>另一项研究 · 九城产业地图</h3><p>我比较了企业点位、区域集群和研究图谱三种方案。图签保留企业简称与代表产品，能确认的地址才落点。只知道产业带的企业放在区域里，研发基地和总部也分开标识。</p><a class="line-link" href="#project/report?view=city">查看九城选样'+icon('arrow')+'</a></section>',
 'TTC　/　AI 人才研究院　·　2026.11'];
F.actions.spread=el=>F.zoom(pages,Number(el.dataset.page||0));
function band(a,b,n){
 const toY=(v,i)=>50+v*.866*(i/20-.5)*2;
 const lines=Array.from({length:21},(_,i)=>{
   const l=toY(a,i),r=toY(b,i);
   return '<path d="M0 '+l+' C 345 '+l+' 440 '+r+' 800 '+r+'" vector-effect="non-scaling-stroke" fill="none" stroke="currentColor" stroke-width="'+(i%20===0?1.25:.65)+'" opacity="'+(i%20===0?.9:.4)+'"/>';
 }).join('');
 return '<svg viewBox="0 0 800 100" preserveAspectRatio="none" aria-hidden="true"><path class="tint-path" d="M0 '+toY(a,0)+' C345 '+toY(a,0)+' 440 '+toY(b,0)+' 800 '+toY(b,0)+' V'+toY(b,20)+' C440 '+toY(b,20)+' 345 '+toY(a,20)+' 0 '+toY(a,20)+'Z" fill="currentColor"/>'+lines+
 '<path class="pulse-line" d="M0 50H800" fill="none" pathLength="1" vector-effect="non-scaling-stroke" stroke-width="1.5" stroke="currentColor"/></svg>';
}
function sharePlot(){
 return '<div class="share-plot"><div class="pair-key"><span>细分赛道</span><span>在招企业占比</span><span>在招职位占比</span></div>'+
 industries.map(([k,a,b],i)=>'<button class="band" data-point="'+i+'" aria-label="'+k+'，在招企业占比 '+a+'%，在招职位占比 '+b+'%"><b>'+k+'</b><span>'+a+'<small>%</small></span>'+band(a,b,i)+'<span>'+b+'<small>%</small></span></button>').join('')+'</div>';
}
function salaryPlot(){
 const xx=[0,18.75,50,81.25,100];
 return '<div class="salary-plot"><div class="pay-label"><span>万元 / 年</span>'+degrees.map((k,i)=>'<span class="deg deg'+i+'">'+k+' <b></b></span>').join('')+'</div>'+
 '<div class="pay-paper">'+[0,50,100,150,200].map(v=>'<i style="bottom:'+v/2.3+'%"><small>'+v+'</small></i>').join('')+
 '<svg viewBox="0 0 100 230" preserveAspectRatio="none" aria-hidden="true">'+degrees.map((k,d)=>'<polyline class="deg'+d+'" points="'+salary.map((p,i)=>xx[i]+','+(230-p[d+1])).join(' ')+'" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" fill="none"/>').join('')+'</svg>'+
 salary.map(([k,...num],i)=>'<button class="pay-point" data-point="'+i+'" aria-label="'+k+'年薪，本科 '+num[0]+'、硕士 '+num[1]+'、博士 '+num[2]+' 万元" style="left:'+xx[i]+'%">'+num.map((v,d)=>'<i class="deg'+d+'" style="bottom:'+v/2.3+'%"></i>').join('')+'<span>'+k+'</span></button>').join('')+'</div></div>'
}
function cityPlot(){
 return '<div class="city-plot"><div class="sector-head"><label><select aria-label="按主要业务查看九城样本">'+sectors.map((name,s)=>'<option value="'+s+'" '+(s===industry?'selected':'')+'>'+name+' · '+amount(s)+' 家</option>').join('')+'</select><span aria-hidden="true">⌄</span></label><span>每个点代表一家入选企业</span></div><div class="city-points">'+
 towns.map(([name,total],i)=>'<button data-point="'+i+'"><b>'+name+'</b><span class="dot-matrix" aria-hidden="true">'+
 Array.from({length:total},(_,j)=>'<i style="--j:'+j+'"></i>').join('')+'</span><small>'+total+' 家</small></button>').join('')+'</div></div>';
}
function finding(mode,i){
 if(mode===0){
  const [name,a,b]=industries[i],d=+(b-a).toFixed(1);
  return '<b>'+name+'</b>的职位占比较企业占比'+(d<0?'低':'高')+' <strong>'+Math.abs(d)+'</strong> 个百分点。'
 }
 if(mode===1){
  const [k,a,b,c]=salary[i];
  return (i===2?'博士与本科的年薪中位数':'博士与本科在'+k+'处的年薪')+'相差 <strong>'+(c-a)+'</strong> 万元。'
 }
 const [name,total,area]=towns[i];
 if(industry)return '<b>'+name+'</b>入选 '+total+' 家，归入“'+sectors[industry]+'”的有 <strong>'+totalFor(i,industry)+'</strong> 家。';
 return '<b>'+name+'</b>选取 '+total+' 家企业，方向包括'+area+'。'
}
F.views.report=()=>{
 const el=section('report',head('report','我整理了求职资料，补充公开招聘数据源，参与前两章的图表修改和整本图鉴的版式设计。',note('我的分工'))+
 '<div class="plate-nav">'+tabs(['招聘结构','薪资分位','九城研究'],'data-figure',0,'切换研究图表')+'<button class="plain" data-action="spread" data-page="3">图鉴原页'+icon('zoom')+'</button></div>'+
 '<div class="plot-session"><div class="plot-field" role="group"></div></div>'+
 '<div class="reading-line"><div><span class="eyebrow full-source"></span><p class="finding" aria-live="polite"></p></div><a class="line-link" href="#project/editorial?article=mobility">从图鉴到推送'+icon('arrow')+'</a></div>');
 const stage=$('.plot-field',el),bar=$('.plate-nav [data-action]',el),line=$('.finding',el);
 const keep=[0,2,0],heading=$('.title-set h1',el),summary=$('.caption p',el),baseTitle=heading.textContent,baseCopy=summary.textContent;
 let mode=-1;
 function highlight(i){
  keep[mode]=i;
  const buttons=$$('[data-point]',stage);
  buttons.forEach((a,k)=>a.setAttribute('aria-pressed',i===k));
  line.innerHTML=finding(mode,i);
  if(mode===1)$$('.pay-label b',el).forEach((b,j)=>b.textContent=salary[i][j+1]);
  animate(line,[{opacity:.3,translate:'0 3px'},{opacity:1,translate:'none'}],{duration:220})
 }
 function focusIndustry(s,write=false){
  industry=s;
  const sel=$('.sector-head select',el);if(!sel)return;
  sel.value=String(s);
  const counts=towns.map((r,i)=>totalFor(i,s));
  const focus=counts[keep[2]]===0?counts.indexOf(Math.max(...counts)):keep[2];
  $$('.city-points button',el).forEach((b,i)=>{
   $('small',b).textContent=(s?counts[i]+' / '+towns[i][1]:counts[i]+' 家');
   $$('i',b).forEach((dot,j)=>dot.classList.toggle('unlit',j>=counts[i]));
   b.ariaLabel=towns[i][0]+'，'+sectors[s]+' '+counts[i]+' 家，共 '+towns[i][1]+' 家'
  });
  highlight(focus);
  if(write)F.query(s?{view:'city',sector:s}:{view:'city'})
 }
 function show(index,initiated=false){
  if(mode===index)return;
  mode=index;mark($$('[data-figure]',el),mode);
  heading.textContent=mode===2?'九城 AI 产业地图':baseTitle;
  summary.textContent=mode===2?'我整理了九座城市的 158 家代表企业，为每家企业提炼产品名，核对总部、研发基地和产业基地的区别。':baseCopy;
  document.title=heading.textContent+' · 任颢天';
  if(initiated)animate(heading,[{opacity:.4,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:320});
  stage.innerHTML=[sharePlot,salaryPlot,cityPlot][mode]();
  stage.setAttribute('aria-label',poptitles[mode]);
  bar.dataset.page=[3,4,0][mode];bar.dataset.action=mode===2?'cityNotes':'spread';
  bar.innerHTML=mode===2?'制图取舍'+icon('more'):'图鉴原页'+icon('zoom');
  $('.full-source',el).textContent=['图鉴第 7 页　/　AI Native 企业赛道分布','图鉴第 22 页　/　不同学历薪资走势','产业地图研究稿　/　九城 158 家代表企业'][mode];
  const points=$$('[data-point]',stage);
  points.forEach((button,i)=>{
   const pick=()=>{if(i!==keep[mode])highlight(i)};
   button.onpointerenter=e=>{if(e.pointerType==='mouse')pick()};
   button.onclick=button.onfocus=pick;
   button.onkeydown=e=>{
    if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault();const next=(i+(e.key==='ArrowDown'||e.key==='ArrowRight'?1:-1)+points.length)%points.length;
     points[next].focus()
    }
   }
  });
  if(mode===2){
   const selector=$('.sector-head select',el);
   selector.onchange=()=>focusIndustry(+selector.value,true);
   focusIndustry(industry)
  }else highlight(keep[mode]);
  if(initiated){F.query(mode===2&&industry?{view:'city',sector:industry}:{view:lens[mode]});animate(stage,[{opacity:0,translate:'0 9px'},{opacity:1,translate:'0 0'}])}
 }
 $$('[data-figure]',el).forEach((b,i)=>b.onclick=()=>show(i,true));
 F.routes.report=()=>{
  const view=Math.max(lens.indexOf(F.params.get('view')),0);
  const s=Number(F.params.get('sector')||0);
  if(view===2)industry=Number.isInteger(s)&&s>=0&&s<sectors.length?s:0;
  if(view===2&&mode===2)focusIndustry(industry);else show(view);
  document.title=heading.textContent+' · 任颢天'
 };
 F.enter.report=({initial,prev})=>{
  if(prev==='home'&&!initial&&$('#home').dataset.focus==='report')return;
  const delay=initial?0:90;
  requestAnimationFrame(()=>$$('.band svg',el).forEach((v,i)=>animate(v,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:690,delay:delay+i*70,fill:'backwards'})));
 };
 return el
};
})();
/* Three published pieces and a writing sample. */
(() => {
'use strict';
const F=window.Folio,{$,$$,esc,section,pad,icon,head,note,link,mark,tabs,animate}=F;
const archive=window.portfolioArticles38;
const articles=[
 ['mobility','11.13','AI 人才跳槽，<em>看重的</em>都是什么？','从图鉴第四章抽出一个问题，顺着求职者换工作的考虑，写薪酬、岗位与成长机会。',0],
 ['report','11.10','《AI 人才市场图鉴》<em>正式发布</em>','在发布稿里把市场需求、人才画像、薪酬和流动拆成四个问题，每个问题由一张图回答。',5],
 ['astra','09.22','你醒啦，现在是 <em>2009 年</em>的一个午后','从一款熟悉的游戏开场，接着介绍可以亲手试的互动作品，最后写到剪辑、设计与招聘。',16]
].map(([id,date,title,line,idx])=>({...archive.find(a=>a.id===id),date,head:title,line,src:'assets/articles38/image-'+pad(idx)+'.jpg'}));
const openOriginal=(url,text='微信原文')=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer" class="plain outside">'+text+icon('out')+'</a>';
const sampleTitle='一个不会说话的模型，怎么让开发者连夜给它做了一堆好玩的东西';
F.notes.editorial=['一条线索怎样变成选题',
 '<section><h3>从 34 个案例到每日 10 条候选</h3><p>我梳理了 34 个媒体和创作者用 AI 找选题的案例，给团队做了一个自动整理和推送选题的 Skill。每轮给出 10 条候选选题，附上最初的信源、发生时间、适合的栏目和可写的角度。编辑可以直接回到原始材料，决定哪些值得跟进。</p></section>'+
 '<section class="pitch-note"><p class="pitch-date">11 月 27 日　/　候选选题</p><h3>一张只调过对比度的照片，会被认成 AI 生成吗？</h3><p>线索来自一场关于图片内容标记的争议。写给摄影师和设计师，可以从交稿时最担心的事问起。交出去的文件里，客户能看到哪些编辑记录？</p><p>我把它放进职场话题，提纲里分开讨论调色、降噪和生成图像，结尾留给交图前能做的检查。手上的材料还支撑不了一篇行业分析，另一个账号就不用跟同一条新闻。</p></section>'+
 '<section><h3>发布稿里的取舍</h3><p>早稿把模型放在最前面。修改时，我把读者见过的桌面、QQ 和游戏写进开头，先让人想试一试。正文里的作品也换了顺序，把游戏、互动艺术和工作工具分开，每一段都留一个可以自己打开的例子。</p><button class="line-link" data-action="readArticle" data-id="astra">读发布稿'+icon('arrow')+'</button></section>'+
 '<section><h3>写作样稿 · Jev</h3><p>'+sampleTitle+'</p><button class="line-link" data-action="jev">展开样稿'+icon('arrow')+'</button></section>'+
 '<section><h3>账号与发布</h3><p>除了选题和稿件修改，我也参与账号介绍、公众号排版和发布。这里的三篇推送均以 TTC 名义发表。</p></section>',
 'TTC　/　公众号'];
F.actions.jev=()=>{
 F.overlay({draft:'jev'});
 F.detail(sampleTitle,'<article class="prose">'+window.jevDraft+'</article><button class="line-link" data-action="pressNotes">返回选题笔记'+icon('arrow')+'</button>','写作样稿　/　Jev','article-reader')
};
F.actions.pressNotes=()=>{F.overlay({notes:1});F.detail(...F.notes.editorial)};
function read(id){
 const a=articles.find(t=>t.id===id);
 if(!a)return;
 const next=articles[(articles.indexOf(a)+1)%articles.length];
 F.overlay({article:a.id});
 const isText=id==='astra';
 const readTitle=({report:'TTC《AI 人才市场图鉴》<wbr><span class="keep-words">行业白皮书正式发布</span>',mobility:'AI 人才跳槽，<wbr><span class="keep-words">看重的都是什么？</span>',astra:'GPT-6 Astra：你醒啦，<wbr>现在是 <span class="keep-words">2009 年的一个午后</span>'})[id];
 F.detail(readTitle||a.title,'<div class="read-links"><span>署名 TTC</span>'+openOriginal(a.url,'微信打开')+'</div><article class="prose '+(isText?'astra-copy':'source-copy')+'">'+a.html.replace(/<p>\s*<\/p>/g,'')+'</article>'+
 '<div class="read-links"><button data-action="readArticle" data-id="'+next.id+'" class="plain">下一篇 · '+(next.id==='report'?'图鉴发布':next.id==='astra'?'GPT-6 Astra':'跳槽专题')+icon('arrow')+'</button>'+openOriginal(a.url)+'</div>',
 a.source,'article-reader');
 const imgs=$$('#detail article img'),pics=imgs.map((im,i)=>[im.getAttribute('src'),a.title+'　'+(i+1)]);
 imgs.forEach((img,i)=>{
  img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','放大第 '+(i+1)+' 张配图');
  img.onclick=()=>F.zoom(pics,i);
  img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();img.click()}}
 });
}
F.actions.readArticle=el=>read(el.dataset.id);
F.views.editorial=()=>{
 const el=section('editorial',head('editorial','从行业图鉴里拆出跳槽专题，从游戏复刻写到 AI 应用。我参与选题、撰稿、改稿和发布。',note('选题笔记'))+
 '<div class="editions">'+articles.map((a,i)=>
 '<article class="edition ed-'+a.id+'">'+
 '<button class="open-piece" data-action="readArticle" data-id="'+a.id+'" aria-label="站内阅读，'+esc(a.title)+'">'+
 '<time datetime="2026-'+a.date.replace('.','-')+'">'+a.date+'</time><div class="ed-clip"><img src="'+a.src+'" alt=""></div>'+
 '<div class="ed-heading"><small>'+a.source.split(' · ')[0]+(a.id==='astra'?'　/　GPT-6 Astra':a.id==='mobility'?'　/　跳槽专题':'　/　行业报告')+'</small><h2>'+a.head+'</h2><div class="edit-line"><p>'+a.line+'</p></div></div>'+
 '<span class="ed-read">站内阅读 '+icon('arrow')+'</span></button>'+openOriginal(a.url)+'</article>').join('')+
 '</div><div class="reverse-note"><button class="plain" data-action="jev"><span>写作样稿</span> Jev · 一个不会说话的模型 '+icon('more')+'</button><button data-action="pressNotes" class="plain">选题工具 · 每日 10 条候选 '+icon('more')+'</button></div>');
 const rows=$$('.edition',el);
 let choice=0;
 function lift(i){choice=i;rows.forEach((r,n)=>r.classList.toggle('lead',n===i))}
 rows.forEach((row,i)=>{
   const open=$('.open-piece',row);
   row.onpointerenter=e=>{if(e.pointerType==='mouse'&&e.movementY===0&&e.movementX===0)return;if(e.pointerType==='mouse')lift(i)};
   row.onfocusin=()=>lift(i);
   open.onclick=()=>lift(i);
 });
 F.routes.editorial=()=>{
  let idx=articles.findIndex(a=>a.id===F.params.get('article'));lift(idx<0?choice:idx);
  if(idx>=0&&!F.params.has('notes'))read(articles[idx].id)
 };
 F.enter.editorial=({initial})=>rows.forEach((row,i)=>animate(row,[{opacity:.1,translate:'0 18px',clipPath:'inset(0 0 90% 0)'},{opacity:1,translate:'0 0',clipPath:'inset(0)'}],{duration:490,delay:(initial?0:160)+i*85,fill:'backwards'}));
 return el
};
})();
/* The loupe tracks the same content in the two print files, at their original positions. */
(() => {
'use strict';
const F=window.Folio,{$,$$,icon,section,head,note,animate,tabs,mark}=F;
const sheets=[['assets/ttc-book-a4.png','A4 宣传页'],['assets/ttc-book-banner.png','易拉宝']];
const zones=[
 ['整版','单页拿在手里读，易拉宝在几步外看。两份都沿用原书的封面和作者照片。'],
 ['书名与卖点','易拉宝把书名放大到接近半幅宽，让“九向定方向，90 天打胜仗”紧接在书名下面。',[.039,.075,.915,.39],[.043,.076,.908,.386]],
 ['作者介绍','手持单页先读作者、后下单。换到易拉宝，把长段介绍移到底部，给预订入口腾出更高的位置。',[.04,.55,.91,.27],[.035,.712,.925,.266]],
 ['预订入口','单页上，两个入口并排收在页尾。易拉宝里，二维码移到作者介绍上方，现场扫码不用弯腰。',[.04,.847,.918,.13],[.04,.596,.92,.113]]
];
F.notes.book=['新书预订的三种场景',
 '<section><h3>营销沟通</h3><p>我给谭亮老师的新书《1 号位的 AI 转型》整理营销沟通建议，根据团队反馈调整宣传重点。书封、作者照片沿用项目已有素材。</p></section>'+
 '<section><h3>单页和现场展架</h3><p>两份物料都要讲清读者是谁、书里提供什么、如何预订。单页可以拿近了读，易拉宝要先让人从远处认出书名。我做了两种版式，调整二维码和介绍的顺序，导出印刷 PDF。</p></section>'+
 '<section><h3>演讲末页</h3><p>演讲结束时，观众还需要看清预约入口。我把宣传页改成 16∶9 的投影版式，把书封、作者照片、文案和二维码分成可单独替换的对象，方便下一场改动。</p></section>'+
 '<section><h3>预订跟进</h3><p>整理预订信息，和同事核对宣传版本、对应的预订入口和交付文件。</p></section>',
 'TTC　/　新书宣传与印刷'];
F.views.book=()=>{
 const el=section('book',head('book','我负责新书宣传页、易拉宝和印刷文件，参与营销方案讨论，也把物料改成了演讲结束时投放的页面。',note('营销与交付'))+
 '<div class="print-table">'+sheets.map(([src,k],i)=>
 '<button class="sheet-piece sheet-'+i+'" data-sheet="'+i+'" aria-label="放大'+k+'"><div class="original-print"><img src="'+src+'" alt="《1 号位的 AI 转型》'+k+'"><span class="focus-box" hidden></span></div><span class="print-name">'+k+icon('zoom')+'</span></button>').join('')+
 '<div class="print-detail"><span class="eyebrow">同一套物料，两种阅读距离</span><div class="magnified" hidden><div></div><div></div></div>'+
 '<h2>从手里到会场</h2><p></p></div></div>'+
 '<div class="print-tabs">'+tabs(zones.map(z=>z[0]),'data-loupe',0,'对比两种物料的信息位置')+'</div>');
 const targets=$$('.original-print',el),magnifier=$('.magnified',el);
 function set(i){
  mark($$('[data-loupe]',el),i);
  const current=zones[i];
  magnifier.hidden=i===0;
  $('.print-detail h2',el).textContent=i?current[0]:'从手里到会场';
  $('.print-detail p',el).textContent=current[1];
  targets.forEach((t,j)=>{
   const frame=$('.focus-box',t);
   frame.hidden=!i;
   t.classList.toggle('inspecting',!!i);
   if(!i)return;
   const [x,y,w,h]=current[2+j];
   Object.assign(frame.style,{left:x*100+'%',top:y*100+'%',width:w*100+'%',height:h*100+'%'});
   const part=magnifier.children[j];
   part.style.backgroundImage='url("'+sheets[j][0]+'")';
   part.style.backgroundSize=(100/w)+'% '+(100/h)+'%';
   part.style.backgroundPosition=(100*x/(1-w))+'% '+(100*y/(1-h))+'%';
   part.style.aspectRatio=(j?884/2200:1500/2104)*w/h;
   part.setAttribute('aria-label',sheets[j][1]+'的'+current[0]);
  });
  animate($('.print-detail',el),[{opacity:.35,translate:'8px 0'},{opacity:1,translate:'0 0'}]);
 }
 $$('[data-sheet]',el).forEach((b,j)=>b.onclick=()=>F.zoom(sheets,j));
 $$('[data-loupe]',el).forEach((b,i)=>{b.onclick=()=>set(i);b.onfocus=()=>{if(b.matches(':focus-visible'))set(i)}});
 F.enter.book=()=>$$('.sheet-piece',el).forEach((b,j)=>animate(b,[{opacity:.05,translate:'0 20%',rotate:(j?-7:11)+'deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],{duration:730,delay:110+j*120,fill:'backwards'}));
 set(0);return el
};
})();
