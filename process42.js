(()=>{'use strict';
const $=s=>document.querySelector(s),reader=$('#project-reader');if(!reader)return;
const data={
product:{label:'产品判断 / 笔搭子',title:'先读出文风，再决定像谁。',intro:'写完一段文字，反馈应该说清楚它读到了什么。相似作者、原句批注和总评，需要围绕同一篇文章展开。',source:'依据：原始迭代记录 v2、v5、v10、v12c、1.02c；产品文档；原项目 tagging.js 与 review.js。',diagram:'matching',decisions:[
['先识别，再比较','原项目将一次笼统分析拆成两阶段：先从原文提取风格标签，再在作者库中筛出候选，最后围绕候选给出匹配理由。','当前代码按层级相似度取前 6 位候选；最终解读限制在候选范围内。','authors','看示例匹配'],
['经典文本先认出作者本人','v10 已要求把名篇作者放在相似作者首位；v12c 又将服务端识别置于模型判断之前。《春》的示例因此首先呈现朱自清。','这项调整针对“连经典作者都认错”的问题，不把模型的自由发挥当作答案。','authors','回到朱自清的结果'],
['让每条评价找得到原句','批注曾出现引文对不上正文的问题，v2 改为整句锚定。读者点一条反馈，就能回到它所讨论的文字。','同文同分与内容指纹缓存也在后续迭代中加入，减少重复解读的无谓波动。','read','试一下原句批注'],
['写作与分享各用合适的入口','输入时收回分析面板，续写后来并入编辑区的滚动流程。分享则从 PDF 转向图片和系统分享，保留不支持时的下载路径。','两类调整分别处理写作被打断、手机分享绕路的问题。','share','打开分享卡片']
]},
game:{label:'叙事系统 / 三符契',title:'一个人的七夜，通向其他人的故事。',intro:'个人故事先成立，隐藏玩法再向愿意深挖的人展开。人物卡后台记录的不是一批互不相干的设定，而是能相互指认的角色关系。',source:'依据：《PLESHOSE 分层策划案》《卡库关系网络总谱》；原人物卡后台与 network-hooks.js。分层方案属于设计记录，独立离线原型不等于完整线上运营。',diagram:'network',decisions:[
['把隐藏玩法留给主动探索的人','七夜来信构成个人故事；线索埋在信里，重读才逐渐显现。隐藏谜题作为可选的进一步探索，不要求所有玩家先解谜才能读故事。','这一边界在分层策划中被反复纠正：轻度体验有自己的完整叙事。','reader','看七夜阅读原型'],
['让关系成为可发现的内容','因果环连接前后两个人，镜像线对应“他躲开的正是你求的”，传递物又把不同角色串到同一条路径上。','上方关系示意取自“逐利贾”的实际卡片；点击人物可核对原后台。','cards','打开人物卡后台'],
['用同一份内容支持阅读与检查','卡片不仅保存角色维度，还能查看七夜文本、事件网及关系对象。后台因此能帮助检查一条线索有没有在另一张卡里接上。','真相池另有 11 张卡，沿 T1—T5 展开；它与 208 张人物卡承担不同的叙事任务。','arg','进入隐藏玩法原型']
]},
editorial:{label:'编辑判断 / TTC',title:'先让读者知道，这个案例值得看什么。',intro:'Astra 稿件的修改记录里，重点不只是润色句子，而是重新确定读者先看到什么、几个案例为什么放在一起。',source:'依据：Astra 文章行内修改记录与完整工作文档。此处概括协作中的修改任务，不公开同事身份和内部对话，不把外部创作者作品算作个人成果。',diagram:'editorial',decisions:[
['标题先降低理解成本','早稿的时间与“做梦”比喻需要读者猜。修改围绕可理解、能吸引点击的主题重新组织，正文先用“广告里的游戏真的能玩”建立具体场景。','标题修改不是单独找一句漂亮话，而是和开头的解释一起处理。'],
['从素材排列改为主题分组','稿件按给自己做东西、互动艺术、工作应用等阅读目的组织。工作工具与剪辑案例归在相近主题下，段首先说明这一组讲什么。','同组案例需要分配篇幅，避免一个案例讲得很长，另一个只剩名字。'],
['让过程服务文章主旨','原稿曾较多展开返工、录制与技术限制；修改记录把重心拉回作品哪里有趣、可以怎样体验，限制留在需要说明的位置。','这是一篇案例介绍稿的编辑取舍，不把“过程细节越多”当作内容越充实。']
]},
video:{label:'制作方法 / TTC 视频',title:'先核对说了什么，再处理怎么呈现。',intro:'除了路演成片，工作目录还保留了课程长视频转竖屏的剪辑套件。这里展示可复用的制作方法，不把套件冒充这条成片的剪辑工程。',source:'依据：《ChatCut 提示词·定制版（视频号 9:16）》；用户提供的路演成片。两类材料的关系是方法与作品，不声称该成片逐项采用套件。',diagram:'editing',decisions:[
['从原话定位片段','先转写带时间码的逐字稿，再用实际说过的句子或关键词摘录；保留完整句子和原片中的相对顺序。','粗剪先给可编辑时间线和删减清单，核对命中是否准确，再继续包装。'],
['字幕和强调各有任务','字幕保证观点可读，关键词卡只在对应片段出现；竖屏构图同时检查人物头手和字幕遮挡。','套件限制视觉强调的种类，避免高亮、放大和字卡同时抢画面。'],
['把可编辑交付放在导出之前','先清理停顿与重复，再核对声音、文字、画幅和衔接，最后输出成片。','这份流程材料展示制作安排；实际传播结果仍以已核实数据为准。']
]}
};
const diagrams={
matching:`<div class="match-flow42" aria-label="原项目作者匹配流程"><div><small>原文</small><strong>一段文字</strong><p>批注、精彩句从这里来</p></div><span>→</span><div><small>第一次分析</small><strong>风格画像</strong><p>主题 · 叙事 · 语言 · 意象节律<br>结构 · 情感温度 · 文化语境</p></div><span>→</span><div><small>本地比较</small><strong>6 位候选</strong><p>按分层标签的相似程度排序</p></div><span>→</span><div><small>第二次分析</small><strong>作者与理由</strong><p>在候选范围内进一步解读</p></div></div>`,
network:`<div class="network42" aria-label="逐利贾的实际人物关系"><svg viewBox="0 0 900 280" preserveAspectRatio="none" aria-hidden="true"><path d="M140 140H760M450 140V245M450 140L180 35M450 140L720 35"/></svg><button data-card42="0000017" class="node42 prev42"><small>上一环 · 他所伤</small><strong>未央客</strong></button><button data-card42="0000018" class="node42 center42"><small>当前人物</small><strong>逐利贾</strong></button><button data-card42="0000019" class="node42 next42"><small>下一环 · 你所殃</small><strong>守财虏</strong></button><button data-card42="0000034" class="node42 mirror42"><small>镜像 · 他躲你所求</small><strong>漏舟贾</strong></button><button data-card42="0000142" class="node42 from42"><small>传递物 · 前手</small><strong>纵风者</strong></button><button data-card42="0000118" class="node42 to42"><small>传递物 · 下手</small><strong>血书者</strong></button></div>`,
editorial:`<div class="editorial-proof42"><div><small>材料层</small><p>游戏复刻<br>互动艺术<br>工具与工作应用</p></div><span>→</span><div><small>组织层</small><p>这一组案例<br><strong>共同回答什么？</strong></p></div><span>→</span><div><small>读者层</small><p>先看见有趣之处<br>再进入具体体验</p></div></div>`,
editing:`<ol class="edit-flow42"><li><b>01</b><strong>原话与时间码</strong><span>先找对片段</span></li><li><b>02</b><strong>可编辑粗剪</strong><span>核对取舍与顺序</span></li><li><b>03</b><strong>字幕与画幅</strong><span>信息清楚，不挡主体</span></li><li><b>04</b><strong>完整复核</strong><span>最后导出</span></li></ol>`
};
function focusDemo(kind,action,card){
 if(kind==='game'&&window.portfolioGame43){window.portfolioGame43.open(action,card);return;}
 const source=$('.source-'+kind+'37'),button=source?.querySelector(`[data-${kind==='product'?'product':'game'}41="${action}"]`);if(!button)return;
 button.click();source.querySelector('iframe').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'});
 if(card){const iframe=source.querySelector('iframe');iframe.addEventListener('load',()=>iframe.contentWindow.postMessage({type:'portfolio-card42',id:card},location.origin),{once:true});}
}
let diagramObserver42;
function render(){
 diagramObserver42?.disconnect();
 $('#process42')?.remove();const key=reader.dataset.case39,d=data[key];if(!d)return;
 if(['product','editorial','video'].includes(key))$('#work-decisions')?.remove();
 const el=document.createElement('section');el.id='process42';el.className='process42';
 el.innerHTML=`<header><span>${d.label}</span><h2>${d.title}</h2><p>${d.intro}</p></header>${diagrams[d.diagram]}<div class="decisions42">${d.decisions.map((s,i)=>`<article><span class="decision-number42">${String(i+1).padStart(2,'0')}</span><div><h3>${s[0]}</h3><p>${s[1]}</p><p class="decision-detail42">${s[2]}</p>${s[3]?`<button data-demo42="${s[3]}">${s[4]} <span>↗</span></button>`:''}</div></article>`).join('')}</div><details class="source-note42"><summary>制作记录与材料依据</summary><p>${d.source}</p></details>`;
 const source=$('.source-'+key+'37'),connection=$('.case-connection39')||$('#case-connection');if(source)source.after(el);else if(connection)connection.before(el);else $('#project-body').append(el);
 el.querySelectorAll('[data-demo42]').forEach(b=>b.onclick=()=>focusDemo(key,b.dataset.demo42));
 el.querySelectorAll('[data-card42]').forEach(b=>b.onclick=()=>focusDemo('game','cards',b.dataset.card42));
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!document.documentElement.classList.contains('reduced-motion')){
  const diagram=el.children[1],observer=new IntersectionObserver(entries=>{if(!entries.some(e=>e.isIntersecting))return;observer.disconnect();[...diagram.children].filter(e=>e.tagName!=='SVG').forEach((node,i)=>node.animate([{opacity:.2,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:700,delay:i*65,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}));},{threshold:.3});diagramObserver42=observer;observer.observe(diagram);
 }

 const trigger=$('.case-prelude39 .process-jump42');trigger?.remove();const jump=document.createElement('button');jump.className='process-jump42';jump.textContent='制作思路 ↓';jump.onclick=()=>el.scrollIntoView({behavior:'smooth',block:'start'});$('.case-prelude39').append(jump);
}
document.querySelector('[data-product41=authors]')?.addEventListener('click',()=>{document.querySelector('.source-product37 iframe')?.scrollIntoView({behavior:'smooth',block:'start'})});
document.addEventListener('project-opened',()=>{document.querySelector('.process-jump42')?.remove();render()});if(reader.open)render();
})();
