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
const lens=['industry','pay','city','move'];
// Figure 4.2 in the published extract is multi-select, not a share of a whole.
const motives=F.motives=[
 ['行业 / 赛道转型',47.3],['薪资待遇',45.6],['职业发展规划',34.4],['业务 / 部门变动',20],['团队 / 管理问题',19.6],['业务放缓 / 前景',13.7],['稳定性',9.9],['城市',9.3]
];
F.moveReason=0;
F.reasonLocked=false;
function movePlot(){
 return '<div class="mobility-plot"><div class="motion-key"><span>看新机会时提及的动机</span><span>提及率 · 可多选</span></div>'+
 motives.map(([label,p],i)=>'<button class="reason" data-point="'+i+'" style="--amount:'+(p*2)+'%"><span>'+label+'</span><i></i><b>'+p.toFixed(1)+'<small>%</small></b></button>').join('')+'</div>'
}
F.actions.motiveProof=()=>F.zoom([['assets/articles38/image-02.jpg','TTC · AI 人才跳槽专题　/　引自图鉴第 26 页，图 4.2']]);

F.actions.cityNotes=()=>F.detail('城市里的一个点应该放在哪儿',
 '<section><h3>先辨别一家公司和一处基地</h3><p>我为 TTC 的九城产业地图整理了 158 家企业的资料。同一家公司可能在几座城市开展业务，碰到跨城布局，我把地点的性质直接写在公司名旁边。</p>'+
 '<div class="map-labels"><div><b>小马智行<small>北京研发</small></b><span>Robotaxi 自动驾驶</span></div><div><b>蔚来<small>合肥产业基地</small></b><span>NAD 智能驾驶</span></div></div></section>'+
 '<section><h3>把图签控制在两行</h3><p>第一行写企业简称，第二行留给能认出业务的产品名。比如“智谱 AI”下面写“GLM 大模型”。如果第二行也写成“AI 企业”，地图上相邻的几十家公司就很难分辨了。</p></section>'+
 '<section><h3>点位跟着资料精度走</h3><p>能够核实具体地址的项目才标点。只确认了园区或产业带的，保留区域信息。每家代表企业只按一项主要业务归类，方便比较本次选样的构成。</p></section>',
 'TTC　/　九城产业地图研究稿','notes');
const poptitles=['AI Native 在招企业与职位','不同学历的年薪分布','九城 AI 产业地图','看新机会时提及的动机'];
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
 if(mode===3){const [n,p]=motives[i];return '<strong>'+p.toFixed(1)+'%</strong> 的受访者提到<span class="keep-words">「'+n+'」。</span>'}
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
 '<div class="plate-nav">'+tabs(['招聘结构','薪资分位','九城研究','跳槽动机'],'data-figure',0,'切换研究图表')+'<button class="plain" data-action="spread" data-page="3">图鉴原页'+icon('zoom')+'</button></div>'+
 '<div class="plot-session"><div class="plot-field" role="group"></div><button class="source-paper" data-action="spread" data-page="3" aria-label="放大图鉴原页"><img draggable="false" src="assets/ttc-chapter.webp" alt=""><img draggable="false" src="assets/leaf/ttc-data.webp" alt=""><span>第 7 页</span></button></div>'+
 '<div class="reading-line"><div><span class="eyebrow full-source"></span><p class="finding" aria-live="polite"></p></div><a class="line-link" href="#project/editorial">从图鉴到推送'+icon('arrow')+'</a></div>');
 const stage=$('.plot-field',el),bar=$('.plate-nav [data-action]',el),line=$('.finding',el);
 const jump=bar.cloneNode(true);jump.classList.add('source-jump');$('.reading-line',el).append(jump);
 const keep=[0,2,0,0],heading=$('.title-set h1',el),summary=$('.caption p',el),baseTitle=heading.textContent,baseCopy=summary.textContent;
 let mode=-1;
 function highlight(i){
  keep[mode]=i;
  const onward=$('.reading-line a',el);
  if(mode===3){
    F.moveReason=i;
    onward.href='#project/editorial?reason='+i;
    onward.innerHTML='看这篇推送'+icon('arrow');
    F.linkFinding?.(i);
  }else{
    onward.href='#project/editorial';onward.innerHTML='从图鉴到推送'+icon('arrow');
  }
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
  mode=index;F.reportView=lens[mode];mark($$('[data-figure]',el),mode);
  const paper=$('.source-paper',el);paper.hidden=mode===2;el.dataset.chart=lens[index];
  paper.dataset.action=mode===3?'motiveProof':'spread';
  paper.ariaLabel=mode===3?'查看引用图表的专题':'放大图鉴原页';
  if(mode===3){
    $('img:nth-child(2)',paper).src=F.leaf('assets/articles38/image-02.jpg');$('span',paper).textContent='图 4.2'
  }else if(mode!==2){paper.dataset.page=3+mode;$('img:nth-child(2)',paper).src=F.leaf(pages[3+mode][0]);$('span',paper).textContent=mode?'第 22 页':'第 7 页'}
  heading.textContent=mode===2?'九城 AI 产业地图':mode===3?'看新机会时，先看什么？':baseTitle;
  summary.textContent=mode===2?'我整理了九座城市的 158 家代表企业，为每家企业提炼产品名，核对总部、研发基地和产业基地的区别。':mode===3?'我参与了图鉴第四章的专题推送。换赛道和薪资待遇排在前两位，两者只差 1.7 个百分点。':baseCopy;
  if(F.id==='report')document.title=heading.textContent+' · 任颢天';
  if(initiated)animate(heading,[{opacity:.4,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:320});
  stage.innerHTML=[sharePlot,salaryPlot,cityPlot,movePlot][mode]();
  stage.setAttribute('aria-label',poptitles[mode]);
  bar.dataset.page=[3,4,0,0][mode];bar.dataset.action=mode===2?'cityNotes':mode===3?'motiveProof':'spread';
  bar.innerHTML=mode===2?'制图取舍'+icon('more'):mode===3?'专题原图'+icon('zoom'):'图鉴原页'+icon('zoom');
  const under=$('.source-jump',el);if(under){under.innerHTML=bar.innerHTML;under.dataset.action=bar.dataset.action;under.dataset.page=bar.dataset.page}
  $('.full-source',el).textContent=['图鉴第 7 页　/　AI Native 企业赛道分布','图鉴第 22 页　/　不同学历薪资走势','产业地图研究稿　/　九城 158 家代表企业','图鉴第 26 页　/　图 4.2 · 跳槽动机排序'][mode];
  const points=$$('[data-point]',stage);
  points.forEach((button,i)=>{
   const pick=()=>{if(i!==keep[mode])highlight(i)};
   button.onpointerenter=e=>{
    if(e.pointerType==='mouse'&&(mode!==3||!F.reasonLocked)&&!F.stage.classList.contains('moving'))pick()
   };
   button.onfocus=pick;
   button.onclick=()=>{
    pick();
    if(mode===3){F.reasonLocked=true;F.query({view:'move',reason:i})}
   };
   button.onkeydown=e=>{
    if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault();const next=(i+(e.key==='ArrowDown'||e.key==='ArrowRight'?1:-1)+points.length)%points.length;
     points[next].focus();
     if(mode===3){F.reasonLocked=true;F.query({view:'move',reason:next})}
    }
   }
  });
  if(mode===2){
   const selector=$('.sector-head select',el);
   selector.onchange=()=>focusIndustry(+selector.value,true);
   focusIndustry(industry)
  }else highlight(keep[mode]);
  if(initiated){F.query(mode===3&&F.reasonLocked?{view:'move',reason:keep[3]}:mode===2&&industry?{view:'city',sector:industry}:{view:lens[mode]});animate(stage,[{opacity:0,translate:'0 9px'},{opacity:1,translate:'0 0'}])}
 }
 $$('[data-figure]',el).forEach((b,i)=>b.onclick=()=>show(i,true));
 el.readyPlot=()=>{if(mode<0)show(0)};
 el.turnPage=i=>show(i);
 // Bring the real, selectable Figure 4.2 into the reading. Returning
 // against the direction of travel restores the reader's previous chart.
 let chapterFrom=-1;
 el.followChapter=flag=>{
   if(flag&&chapterFrom<0){
     chapterFrom=mode;
     if(Number.isInteger(F.moveReason))keep[3]=F.moveReason;
     show(3);
   }else if(!flag&&chapterFrom>=0){
     const old=chapterFrom;chapterFrom=-1;
     if(mode===3&&old!==3&&old>=0&&(!F.reasonLocked||F.id!=='report'))show(old)
   }
 };
 F.routes.report=()=>{
  const view=Math.max(lens.indexOf(F.params.get('view')),0);
  const s=Number(F.params.get('sector')||0);
  if(view===2)industry=Number.isInteger(s)&&s>=0&&s<sectors.length?s:0;
  const reason=Number(F.params.get('reason')||0);
  F.reasonLocked=view===3&&F.params.has('reason')&&!!motives[reason];
  if(view===3&&Number.isInteger(reason)&&motives[reason])keep[3]=reason;
  if(view===2&&mode===2)focusIndustry(industry);else if(view===3&&mode===3)highlight(keep[3]);else show(view);
  document.title=heading.textContent+' · 任颢天'
 };
 F.enter.report=({initial,prev})=>{
  if(!initial)return;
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
 ['report','11.10','《AI 人才市场图鉴》<em>正式发布</em>','发布稿按行业、职能、学历和收入整理了四个问题。',5],
 ['astra','09.22','你醒啦，现在是 <em>2009 年</em>的一个午后','从一款熟悉的游戏开场，接着介绍可以亲手试的互动作品，最后写到剪辑、设计与招聘。',16]
].map(([id,date,title,line,idx])=>({...archive.find(a=>a.id===id),date,head:title,line,src:'assets/articles38/image-'+pad(idx)+'.jpg'}));
const openOriginal=(url,text='微信原文')=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer" class="plain outside">'+text+icon('out')+'</a>';
const sampleTitle='一个不会说话的模型，怎么让开发者连夜给它做了一堆好玩的东西';
const startPitch='<section><h3>从 34 个案例到每日 10 条候选</h3><p>我梳理了 34 个媒体和创作者用 AI 找选题的案例，给团队做了一个自动整理和推送选题的 Skill。每轮给出 10 条候选选题，附上最初的信源、发生时间、适合的栏目和可写的角度。编辑可以直接回到原始材料，决定哪些值得跟进。</p></section>'+
 '<section class="pitch-note"><p class="pitch-date">11 月 27 日　/　候选选题</p><h3>一张只调过对比度的照片，会被认成 AI 生成吗？</h3><p>线索来自一场关于图片内容标记的争议。写给摄影师和设计师，可以从交稿时最担心的事问起。交出去的文件里，客户能看到哪些编辑记录？</p><p>我把它放进职场话题，提纲里分开讨论调色、降噪和生成图像，结尾留给交图前能做的检查。手上的材料还支撑不了一篇行业分析，另一个账号就不用跟同一条新闻。</p></section>';
F.actions.pitch=()=>{
 F.overlay({draft:'pitch'});
 F.detail('给编辑的选题单',startPitch+'<section><button class="line-link" data-action="pressNotes">改稿记录'+icon('arrow')+'</button></section>','TTC　/　选题工具','notes')
};
F.notes.editorial=['公众号选题与改稿',
 '<section><h3>人才图鉴的两篇推送</h3><p>发布当天，稿件按行业、职能、学历和收入组织。三天后，单独讲跳槽的那篇稿子用了第四章的图 4.2，讲求职者在换工作时考虑的几件事。</p><button class="line-link" data-action="readArticle" data-id="mobility">读跳槽专题'+icon('arrow')+'</button></section>'+
 '<section><h3>团队怎么挑选题</h3><p>我给团队做了一个收集选题的工具，每轮给出 10 条候选和原始信源。</p><button class="line-link" data-action="pitch">看 11 月 27 日的选题单'+icon('arrow')+'</button></section>'+
 '<section><h3>技术选题 · GPT-6 Astra</h3><p>早稿把模型放在最前面。修改时，我把读者见过的桌面、QQ 和游戏写进开头，先让人想试一试。正文里的作品也换了顺序，把游戏、互动艺术和工作工具分开，每一段都留一个可以自己打开的例子。</p><button class="line-link" data-action="readArticle" data-id="astra">读技术稿'+icon('arrow')+'</button></section>'+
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

 const map={report:'astra',mobility:'report',astra:'mobility'};
 const next=articles.find(row=>row.id===map[id]);
 F.overlay({article:a.id});
 const isText=id==='astra';
 const readTitle=({report:'TTC《AI 人才市场图鉴》<wbr><span class="keep-words">行业白皮书正式发布</span>',mobility:'AI 人才跳槽，<wbr><span class="keep-words">看重的都是什么？</span>',astra:'GPT-6 Astra：你醒啦，<wbr>现在是 <span class="keep-words">2009 年的一个午后</span>'})[id];
 F.detail(readTitle||a.title,'<div class="read-links"><span>署名 TTC</span>'+openOriginal(a.url,'微信打开')+'</div><article class="prose '+(isText?'astra-copy':'source-copy')+'">'+a.html.replace(/<p>\s*<\/p>/g,'')+'</article>'+
 '<div class="read-links"><button data-action="readArticle" data-id="'+next.id+'" class="plain">下一篇 · '+(next.id==='report'?'图鉴发布':next.id==='astra'?'GPT-6 Astra':'跳槽专题')+icon('arrow')+'</button>'+openOriginal(a.url)+'</div>',
 a.source,'article-reader');
 const imgs=$$('#detail article img'),pics=imgs.map((im,i)=>[im.getAttribute('src'),a.title+'　'+(i+1)]);
  F.readPrint?.(id,a);
 imgs.forEach((img,i)=>{
  img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','放大第 '+(i+1)+' 张配图');
  img.onclick=()=>F.zoom(pics,i);
  img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();img.click()}}
 });
}
F.readFeature=id=>read(id);
F.actions.readArticle=el=>{
 const source=$('#editorial .opened .drop-print[data-id="'+el.dataset.id+'"]');
 const first=$('#detail').open?null:source?.getBoundingClientRect();
 read(el.dataset.id);
 if(first&&first.width&&!F.quiet()){
   const article=$('#detail'),end=article.getBoundingClientRect();
   article.getAnimations().forEach(a=>a.cancel());
   const x=first.left+first.width*.5-end.left-end.width*.5,y=first.top+first.height*.5-end.top-end.height*.5;
   animate(article,[{translate:x+'px '+y+'px',scale:Math.max(.22,Math.min(.7,first.width/end.width)),rotate:el.dataset.id==='report'?'-6deg':'4deg',opacity:.42},{opacity:1,offset:.42},{translate:'0 0',scale:1,rotate:'0deg',opacity:1}],{duration:480})
 }
};
F.newsCopies=articles;
F.views.editorial=()=>{
 const [feature,issue,solo]=articles;
 const readButton=(a,title)=>'<button class="plain open-piece" data-action="readArticle" data-id="'+a.id+'">'+title+icon('arrow')+'</button>';
 const clip=(a,src,extra='')=>'<button class="paper-clip" data-action="readArticle" data-id="'+a.id+'" aria-label="阅读'+esc(a.title)+'">'+F.printImage(F.leaf(src))+extra+'<i></i></button>';
 const original=(a)=>openOriginal(a.url,'微信原文');
 const el=section('editorial',
  '<div class="newsroom"><div class="paper-run">'+
  '<article class="news-launch">'+clip(issue,'assets/articles38/image-03.jpg')+
  '<div><time>11.10　/　白皮书发布</time><h2>《AI 人才市场图鉴》</h2><p>发布稿从四个角度介绍 AI 人才市场。</p><div class="news-parts">'+['行业','职能','学历','收入'].map((t,i)=>'<button data-clipping="'+i+'">'+t+'</button>').join('')+'</div><nav>'+readButton(issue,'读发布稿')+original(issue)+'</nav></div></article>'+
  '<article class="news-feature">'+
  '<div class="news-head"><span class="label">TTC　/　白皮书第四章 · 人才流动</span><h1>AI 人才跳槽，<wbr><span>看重的都是什么？</span></h1><p>图鉴发布三天后，我们把第四章写成推送。先问什么样的工作让人心动，再问换工作时为什么会犹豫。</p><nav>'+readButton(feature,'读跳槽专题')+original(feature)+'</nav></div>'+
  '<div class="news-object"><time>11.13</time>'+clip(feature,feature.src,'<img src="assets/articles38/image-01.jpg" alt="">')+'<button class="pull-proof" aria-label="翻到专题中的原图"><b></b><span></span>'+icon('zoom')+'</button></div></article></div>'+
  '<aside class="news-side"><article class="news-tech">'+clip(solo,solo.src)+'<div><span class="eyebrow">09.22　/　独立选题 · GPT-6 Astra</span><h2>你醒啦，现在是 2009 年的一个午后</h2><nav>'+readButton(solo,'读技术稿')+original(solo)+'</nav></div></article>'+
  '<div class="news-extra"><button class="line-link" data-action="jev">写作样稿 · Jev'+icon('arrow')+'</button>'+note('选题工具与改稿笔记')+'</div></aside></div>');
 const issueSheet=$('.news-launch .paper-clip img',el);
 const launch=['行业需求','职能方向','教育背景','薪酬水平'].map((t,i)=>['assets/articles38/image-'+pad(i+4)+'.jpg','白皮书发布稿　/　'+t]);
 let selected=-1;
 const setIssue=i=>{
   if(selected===i)return;selected=i;
   issueSheet.src=i<0?F.leaf('assets/articles38/image-03.jpg'):launch[i][0];
   $$('[data-clipping]',el).forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
   animate(issueSheet,[{opacity:.4,translate:'0 5px'},{}],{duration:330})
 };
 $$('[data-clipping]',el).forEach((b,i)=>{
   b.onfocus=b.onpointerenter=()=>setIssue(i);
   b.onclick=()=>{setIssue(i);F.zoom(launch,i)}
 });
 $('.news-launch',el).onpointerleave=()=>setIssue(-1);
 F.focusPrints(el);
 const pull=$('.pull-proof',el);
 F.linkFinding=i=>{
   const [label,p]=F.motives[i]||F.motives[0];pull.dataset.reason=i;
   $('b',pull).textContent=p.toFixed(1)+'%';
   $('span',pull).textContent=label;
   pull.ariaLabel='看原图 · '+label+'提及率 '+p.toFixed(1)+'%';
 };
 pull.onclick=F.actions.motiveProof;
 F.linkFinding(F.moveReason);
 F.routes.editorial=()=>{
  const idx=Number(F.params.get('reason')??0);
  F.moveReason=Number.isInteger(idx)&&F.motives[idx]?idx:0;
  F.linkFinding(F.moveReason);
  const a=articles.find(a=>a.id===F.params.get('article'));
  if(a&&!F.params.has('notes'))read(a.id)
 };
 return el
};
})();
/* The loupe tracks the same content in the two print files, at their original positions. */
(() => {
'use strict';
const F=window.Folio,{$,$$,icon,section,head,note,animate,tabs,mark}=F;
const sheets=[['assets/ttc-book-a4.png','A4 宣传页'],['assets/ttc-book-banner.png','易拉宝']];
const projection=['assets/atelier/talk.webp','谭亮 · 1 号位的 AI 转型　/　演讲末页'];
const zones=[
 ['整版','单页拿在手里读，易拉宝在几步外看。到了演讲末页，我把预订入口放大，留在投影右侧。'],
 ['书名与卖点','易拉宝把书名放大到接近半幅宽，让“九问定方向，90 天打胜仗”紧接在书名下面。',[.039,.075,.915,.39],[.043,.076,.908,.386]],
 ['作者介绍','手持单页先读作者、后下单。换到易拉宝，把长段介绍移到底部，给预订入口腾出更高的位置。',[.04,.55,.91,.27],[.035,.712,.925,.266]],
 ['预订入口','单页上，两个入口并排收在页尾。易拉宝里，二维码移到作者介绍上方，现场扫码不用弯腰。',[.04,.847,.918,.13],[.04,.596,.92,.113]]
];
F.notes.book=['新书预订的三种场景',
 '<section><h3>营销沟通</h3><p>我给谭亮老师的新书《1 号位的 AI 转型》整理营销沟通建议，根据团队反馈调整宣传重点。书封、作者照片沿用项目已有素材。</p></section>'+
 '<section><h3>单页和现场展架</h3><p>两份物料都要讲清读者是谁、书里提供什么、如何预订。单页可以拿近了读，易拉宝要先让人从远处认出书名。我做了两种版式，调整二维码和介绍的顺序，导出印刷 PDF。</p></section>'+
 '<section><h3>演讲末页</h3><p>演讲结束时，观众还需要看清预约入口。我把宣传页改成 16∶9 的投影版式，把书封、作者照片、文案和二维码分成可单独替换的对象，方便下一场改动。</p><button class="lecture-slide" data-zoom="assets/atelier/talk.webp" data-caption="新书预订 · 演讲末页"><img src="assets/atelier/talk.webp" alt="演讲结束时的预订页面"></button></section>'+
 '<section><h3>预订跟进</h3><p>整理预订信息，和同事核对宣传版本、对应的预订入口和交付文件。</p></section>',
 'TTC　/　新书宣传与印刷'];
F.bookProof={sheets,projection,zones};
F.views.book=()=>{
 const el=section('book',head('book','我负责新书宣传页、易拉宝和印刷文件，参与营销方案讨论，也把物料改成了演讲结束时投放的页面。',note('营销与交付'))+
 '<div class="print-table">'+sheets.map(([src,k],i)=>
 '<button class="sheet-piece sheet-'+i+'" data-sheet="'+i+'" aria-label="放大'+k+'"><div class="original-print">'+F.printImage(src,'《1 号位的 AI 转型》'+k)+'<span class="focus-box" hidden></span></div><span class="print-name">'+k+icon('zoom')+'</span></button>').join('')+
 '<div class="print-detail"><span class="eyebrow">从纸张到投影</span><button class="lecture-slide" aria-label="放大演讲末页">'+F.printImage('assets/leaf/talk.webp','演讲结束时的预订页')+'<span>演讲末页'+icon('zoom')+'</span></button><div class="magnified" hidden><div></div><div></div></div>'+
 '<h2>从手里到会场</h2><p></p></div></div>'+
 '<div class="print-tabs">'+tabs(zones.map(z=>z[0]),'data-loupe',0,'对比两种物料的信息位置')+'</div>');
 const targets=$$('.original-print',el),magnifier=$('.magnified',el),ending=$('.lecture-slide',el);
 F.focusPrints(el);
 ending.onclick=()=>F.zoom([...sheets,projection],2);
 function set(i){
  mark($$('[data-loupe]',el),i);
  el.loupe=i;
  const current=zones[i];
  magnifier.hidden=i===0;ending.hidden=!!i;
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
   part.style.backgroundImage=[sheets[j][0],F.leaf(sheets[j][0]),F.firstPrint(sheets[j][0])].map(url=>'url("'+url+'")').join(',');
   part.style.backgroundSize=(100/w)+'% '+(100/h)+'%';
   part.style.backgroundPosition=(100*x/(1-w))+'% '+(100*y/(1-h))+'%';
   part.style.aspectRatio=(j?884/2200:1500/2104)*w/h;
   part.setAttribute('aria-label',sheets[j][1]+'的'+current[0]);
  });
  animate($('.print-detail',el),[{opacity:.35,translate:'8px 0'},{opacity:1,translate:'0 0'}]);
 }
 el.inspect=(i)=>{if(el.loupe!==i)set(i)};
 $$('[data-sheet]',el).forEach((b,j)=>b.onclick=()=>F.zoom([...sheets,projection],j));
 $$('[data-loupe]',el).forEach((b,i)=>{b.onclick=()=>set(i);b.onfocus=()=>{if(b.matches(':focus-visible'))set(i)}});
 F.enter.book=({drift})=>!drift&&$$('.sheet-piece',el).forEach((b,j)=>animate(b,[{opacity:.05,translate:'0 20%',rotate:(j?-7:11)+'deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],{duration:730,delay:110+j*120,fill:'backwards'}));
 set(0);return el
};
})();
