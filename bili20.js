(()=>{'use strict';const items=[
['BV1CK421h7iW','像我这样的人','Chalice','03:35','11.2 万','人物','2024-04-03'],
['BV16t421K7ZB','嘉宾','Chalice','05:34','9 万','人物','2024-05-19'],
['BV1BRYneaEji','甜甜的','Chalice','04:06','1.5 万','人物','2024-08-11'],
['BV1aZ421J712','听卡卡的话','Kaka','03:48','6,240','人物','2024-05-01'],
['BV1N84y1X7bV','我是一只鱼','Maybe','04:18','5,899','人物','2023-11-07'],
['BV1Vx4y1a7SE','三号位阵线联盟','Azure Ray','02:56','2.8 万','战队','2024-04-13'],
['BV1UH4y1r75b','AR AR','DOTA2 / Azure Ray','02:43','4 万','战队','2023-10-29'],
['BV1PU411f7m5','讨厌 AzureRay','Azure Ray','03:58','2.5 万','战队','2024-05-13'],
['BV1pJ4m1T7r3','想森的夜','Team Turtle × Azure Ray','04:31','1.2 万','战队','2024-06-15'],
['BV1NC41137id','世界末日','Sneyking','04:02','9,717','赛场','2024-04-17']];
const host=document.querySelector('.channel06')||document.querySelector('#video .channel');if(!host)return;
const archive=document.createElement('details');archive.className='bili-archive20';archive.innerHTML='<summary>原作品集中的账号记录与截图</summary>';[...host.childNodes].forEach(n=>archive.append(n));host.append(archive);
const section=document.createElement('section');section.className='bili-series20';section.innerHTML='<header><div><span>BILIBILI / 拟态型满足感极意</span><h2>刀歌<span>一个持续创作的系列</span></h2><p>围绕 DOTA2 选手、战队与赛事语境的歌曲改编。人物并非只出现一次：从《像我这样的人》《嘉宾》到《甜甜的》，同一人物被放进不同歌曲和情绪里。</p></div><div class="bili-series-number20"><strong>10</strong><span>支合集作品</span><a href="https://space.bilibili.com/398586729/channel/collectiondetail?sid=2832208" target="_blank" rel="noopener">打开完整合集 ↗</a></div></header><div class="bili-feature20"><article><small>先看 / 人物题材</small><h3>像我这样的人</h3><p>以 Chalice 为题材的改编投稿。作为系列入口，能看到熟悉的歌曲如何与具体人物、社群称呼联系起来。</p><div><strong>11.2 万</strong><span>播放 · 03:35</span></div><a href="https://www.bilibili.com/video/BV1CK421h7iW/" target="_blank" rel="noopener">观看这支作品 ↗</a></article><article><small>接着看 / 声音与表达</small><h3>嘉宾</h3><p>继续围绕 Chalice 展开，换用另一首歌曲组织表达。投稿说明明确标注 ACE 虚拟歌姬、歌手雀河。</p><div><strong>9 万</strong><span>播放 · 05:34</span></div><a href="https://www.bilibili.com/video/BV16t421K7ZB/" target="_blank" rel="noopener">观看这支作品 ↗</a></article></div><div class="bili-path20"><h3>从单支投稿到系列</h3><p><b>人物：</b>Chalice、Kaka 与 Maybe 的选题；<b>战队：</b>Azure Ray 与 Team Turtle 的共同语境；<b>赛场：</b>《世界末日》转向另一位选手的视角。这里按题材整理观看顺序，下面每一项都直达对应投稿。</p></div><div class="bili-tracklist20">'+items.map((v,i)=>'<a href="https://www.bilibili.com/video/'+v[0]+'/" target="_blank" rel="noopener"><small>'+String(i+1).padStart(2,'0')+'</small><div><strong>'+v[1]+'</strong><span>'+v[2]+' · '+v[5]+'</span></div><time>'+v[6]+'</time><span>'+v[3]+'</span><em>'+v[4]+' 播放</em><b>↗</b></a>').join('')+'</div><p class="bili-source20">播放量为 2026-11-21 核对时 B 站页面显示值，保留平台的约数；合集选页与播放页标题有小幅差异。10 支是本合集作品数，不等同于历史“10 支播放过万”。账号历史累计数据另存于下方原始记录。</p>';
host.prepend(section);
const oldLinks=archive.querySelectorAll('a[href*="space.bilibili.com"]');oldLinks.forEach(a=>{if(a.querySelector('img[src*="image20"]'))a.href='https://www.bilibili.com/video/BV1CK421h7iW/';if(a.querySelector('img[src*="image21"]'))a.href='https://www.bilibili.com/video/BV16t421K7ZB/';});
})();
