(()=>{'use strict';
const panel=document.querySelector('#ttc-video');
if(panel){
const previous=[...panel.children];
const scenes=[
 [0,'片头','活动片头','活动名、路演主题与四支团队共同出场，建立整条视频的视觉身份。',0],
 [6,'BillionX','人物与团队标识','姓名条交代发言团队；右上角活动标识在镜头切换后保留上下文。',1],
 [17,'破亿事务所','人物切换与字幕位置','人物切换沿用同一套姓名条和字幕位置，减少重新寻找信息的负担。',3],
 [23,'MOS TEAM','字幕关键词强调','字幕中的关键词做强调，画面保留人物、投屏与现场环境。',4],
 [34,'比奇堡财团','跨场景包装','同一套图形与字幕处理应用在不同人物画面中，形成连续的活动记录。',6]
];
const film=document.createElement('section');film.className='roadshow35 cut36';
film.innerHTML=`<div class="cut-title36"><span>TTC / 剪辑与包装</span><h3>PICK ME<br>最终路演</h3><p>《PICK ME》活动成片<br>剪辑、字幕包装与版本修改</p><div class="cut-note36" aria-live="off"><span class="cut-index36">01 / 05</span><h4>${scenes[0][2]}</h4><p>${scenes[0][3]}</p></div></div><div class="cut-screen36"><video id="roadshow35" controls playsinline preload="metadata" poster="assets/ttc-final-roadshow.jpg" aria-label="PICK ME 最终路演成片"><source src="assets/ttc-final-roadshow.mp4" type="video/mp4"></video><div class="cut-time36"><span>观看成片 · 拖动下方画面定位</span><output>00:00 / 00:52</output></div><div class="cut-track36"><div class="cut-frames36" aria-hidden="true">${scenes.map(x=>`<img src="assets/frame-${x[4]}.jpg" alt="">`).join('')}</div><input type="range" min="0" max="51.64" step="0.1" value="0" aria-label="定位路演画面"><i></i></div><nav aria-label="路演片段定位">${scenes.map((x,i)=>`<button data-roadshow35="${x[0]}" aria-pressed="${i===0}"><span>${x[1]}</span><small>00:${String(x[0]).padStart(2,'0')}</small></button>`).join('')}</nav></div><div class="cut-role36"><span>我的工作</span><p>参与剪辑与包装修改，用 ChatCut 辅助粗剪，再进入剪映处理字幕、画面和衔接，依据团队反馈确认交付版本。</p></div>`;
panel.replaceChildren(film);
const archive=document.createElement('details');archive.className='cut-archive36';archive.innerHTML='<summary>其他视频项目与制作记录 <span>展开 ＋</span></summary>';
previous.filter(x=>!x.classList.contains('edit-sheet')).forEach(x=>archive.append(x));panel.append(archive);
film.querySelectorAll('.cut-frames36 img').forEach((im,i)=>im.style.width=((scenes[i+1]?.[0]||51.64)-scenes[i][0])/51.64*100+'%');
const v=film.querySelector('video'),range=film.querySelector('input'),track=film.querySelector('.cut-track36'),note=film.querySelector('.cut-note36');let active=-1;
function update(){const t=v.currentTime||0;range.value=t;track.style.setProperty('--progress',`${t/51.64*100}%`);film.querySelector('output').textContent=`00:${String(Math.floor(t)).padStart(2,'0')} / 00:52`;const n=Math.max(0,scenes.findLastIndex(x=>t>=x[0]));if(n===active)return;active=n;film.querySelectorAll('[data-roadshow35]').forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));note.innerHTML=`<span class="cut-index36">${String(n+1).padStart(2,'0')} / 05 · 画面观察</span><h4>${scenes[n][2]}</h4><p>${scenes[n][3]}</p>`;if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.documentElement.classList.contains('reduced-motion'))note.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});}
function seek(t,play=false){const run=()=>{v.currentTime=t;update();if(play)v.play().catch(()=>{});};if(v.readyState)run();else v.addEventListener('loadedmetadata',run,{once:true});}
range.addEventListener('input',()=>seek(+range.value));film.querySelectorAll('[data-roadshow35]').forEach(b=>b.onclick=()=>seek(+b.dataset.roadshow35,true));v.addEventListener('timeupdate',update);update();
function state(i){document.querySelector('#project-reader').classList.toggle('video-case36',i===4);if(i!==4)v.pause();if(i===4){const d=document.querySelector('#work-decisions');if(d){d.querySelector(':scope>p').textContent='以下为其他人物视频与竖屏内容的制作记录。';archive.append(d);}panel.querySelectorAll('p').forEach(p=>{if(p.textContent.includes('完整 TTC 成片尚未纳入本站'))p.textContent=p.textContent.replace('完整 TTC 成片尚未纳入本站；个人视频项目可直接播放。','');});}}
document.addEventListener('project-opened',e=>state(e.detail));document.querySelector('#project-reader').addEventListener('close',()=>v.pause());state(location.hash.includes('/video')?4:-1);
}
const entries=[['https://mp.weixin.qq.com/s/3mWQZizt_jYvp7HkBrWuog','白皮书发布','TTC《AI人才市场图鉴》行业白皮书正式发布','将报告内容转化为面向读者的发布入口，连接行业问题、图表与完整报告。'],['https://mp.weixin.qq.com/s/-VPxzZQpHiPpm5dSbrFWwA','报告延伸','AI人才跳槽，看重的都是什么？','从白皮书的人才流动章节提取具体问题，展开为独立专题。'],['https://mp.weixin.qq.com/s/KFctlp8CQ2sAWfhTW-Q50g','AI 应用选题','GPT-6 Astra：你醒啦，现在是2009年的一个午后','由游戏复刻切入，再展开创作和工作场景，附项目体验入口与作品清单。']];
function publication(items,label){const s=document.createElement('section');s.className='publications35';s.innerHTML='<header><span>公开发布 / 可查看原文</span><h3>'+label+'</h3></header>'+items.map(e=>'<a target="_blank" rel="noopener" href="'+e[0]+'"><span>'+e[1]+'</span><div><h4>'+e[2]+'</h4><p>'+e[3]+'</p></div><b>↗</b></a>').join('');return s;}
document.querySelector('#ttc-report')?.append(publication(entries.slice(0,2),'从行业报告到专题传播'));
const editorial=document.querySelector('#ttc-editorial');
if(editorial){
 const original=[...editorial.children];
 const spread=document.createElement('section');spread.className='editorial36';
 spread.innerHTML=`<div class="editorial-heading36"><span>TTC / 公众号与行业内容</span><h3>让行业信息，<br>有一个读下去的入口。</h3><p>报告传播与 AI 应用选题，是两种不同的内容任务。</p></div><div class="editorial-route36"><span>01 / 从报告里找到一个问题</span><h4>AI 人才跳槽，<br>看重的都是什么？</h4><p>把人才流动章节中的具体问题提取出来，形成可以独立阅读的专题。</p><div class="editorial-thread36"><a href="${entries[0][0]}" target="_blank" rel="noopener">白皮书发布原文 ↗</a><span aria-hidden="true">→</span><a href="${entries[1][0]}" target="_blank" rel="noopener">跳槽专题原文 ↗</a></div></div><div class="editorial-feature36"><span>02 / 从熟悉的体验进入技术话题</span><h4>你醒啦，<br>现在是 2009 年的一个午后。</h4><p>从游戏复刻的熟悉感开场，再带出 AI 创作与工作场景。案例、体验入口与作品清单跟随文章展开。</p><a href="${entries[2][0]}" target="_blank" rel="noopener">阅读 GPT-6 Astra 文章 <b>↗</b></a></div>`;
 const writing=document.createElement('details');writing.className='writing36';writing.innerHTML='<summary>写作样稿、选题与协作记录 <span>展开 ＋</span></summary>';original.forEach(el=>writing.append(el));editorial.replaceChildren(spread,writing);
 function tidy(i){if(i===3){const decisions=document.querySelector('#work-decisions');if(decisions){decisions.querySelectorAll('p').forEach(p=>{p.textContent=p.textContent.replace('仍待补公开文章链接与实际采用情况，暂不填写阅读量或转化数据。','本页已补充公开文章入口，阅读量与转化数据尚未核实。');});writing.append(decisions);}}}
 document.addEventListener('project-opened',e=>tidy(e.detail));if(location.hash.includes('/editorial'))tidy(3);
}

})();
