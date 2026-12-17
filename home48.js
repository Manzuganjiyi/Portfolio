(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const home = $('#home37');
  const reader = $('#project-reader');
  const browser = $('.story-stage44');
  const api = window.folio41;
  if (!home || !reader || !browser || !api) return;
  const hrefFor = item => item.href || '#project/' + item.id;
  const descriptions = {
    report: '资料、图表与页面制作', editorial: '选题、撰稿与发布',
    video: 'PICK ME 路演 · 剪辑与字幕', book: '物料与宣传',
    product: '文本解读与相似作者匹配', game: '互动故事与人物卡',
    bili: '成片、制作过程与观众反馈', film: '脚本与剪辑',
    class: '课程设计与团体活动', activities: '现场组织与培训支持',
    emotion: '语料与模型评测', music: '四首全曲'
  };

  const entry = document.createElement('section');
  entry.className = 'front48';
  entry.setAttribute('aria-labelledby', 'intro48-title');
  entry.innerHTML = `
    <header class="intro48">
      <p>任颢天的作品与经历</p>
      <h1 id="intro48-title">市场内容与 AI 产品</h1>
      <p>我在 TTC 做行业报告、公众号和视频，也独立开发了写作工具「笔搭子」。</p>
    </header>
    <section class="feature48" aria-labelledby="report48-title">
      <div class="field48">
        <a class="sample55 press55" data-feature46="book" href="#project/book"><img src="assets/ttc-book-a4.png" alt=""><span>新书宣传　↗</span></a>
        <a class="sample55 film55" data-feature46="video" href="#project/video"><video muted playsinline preload="none" poster="assets/ttc-final-roadshow.jpg" src="assets/ttc-final-roadshow.mp4"></video><span>▶　PICK ME 路演　↗</span></a>
        <div class="book48 front-art46">
          <img class="page48" src="assets/ttc-data.webp" alt="《AI 人才市场图鉴》数据内页">
          <button class="cover48" aria-expanded="false" aria-controls="contribution48" aria-label="翻开《AI 人才市场图鉴》">
            <img src="assets/ttc-cover.webp" alt="《AI 人才市场图鉴》封面">
            <img class="inside-cover48" src="assets/ttc-contents.webp" alt="" aria-hidden="true">
          </button>
        </div>
        <div class="contribution48" id="contribution48" hidden>
          <p>图鉴制作　/　任颢天</p>
          <ol>
            <li><b>数据与图表</b><span>核对统计口径，整理图表数据，制作报告内页。</span></li>
            <li><b>城市 AI 产业地图</b><span>哪些企业能标出具体位置，哪些只能显示所在区域？我按地址精度梳理资料，比较企业点位、区域集群和研究图谱三种画法。</span></li>
          </ol>
          <a href="#project/editorial">看公众号选题调研 · 34 个案例 ↗</a>
        </div>
      </div>
      <div class="feature-caption48" data-feature46="report">
        <h2 id="report48-title"><strong>AI 人才市场图鉴</strong><span>TTC 团队项目</span></h2>
        <button class="unfold48" aria-expanded="false" aria-controls="contribution48">翻开报告 <span aria-hidden="true">＋</span></button>
        <a href="#project/report">完整案例 <span aria-hidden="true">↗</span></a>
      </div>
    </section>
    <div class="route48">
      <button class="browse48">浏览全部作品 <span aria-hidden="true">→</span></button>
      <a href="about.html" class="about48">经历与联系 <span aria-hidden="true">↗</span></a>
    </div>
    <section id="selected-work52" class="video-links48" aria-labelledby="video-links48-title">
      <h2 id="video-links48-title">更多代表作</h2>
      ${api.groups.map(group => `<div class="work-route52"><h3>${group.title}</h3>${group.items.map(item =>
        `<a href="${hrefFor(item)}"><strong>${item.label}</strong><span>${descriptions[item.id] || 'MV 成片与镜头设计'} ↗</span></a>`
      ).join('')}</div>`).join('')}
    </section>`;
  home.prepend(entry);
  document.body.classList.add('home48');

  const feature = entry.querySelector('.feature48');
  const cover = entry.querySelector('.cover48');
  const unfold = entry.querySelector('.unfold48');
  const contribution = entry.querySelector('.contribution48');
  const nav = $('.mast nav');
  const homeLink = document.createElement('a');
  homeLink.href = '#home';
  homeLink.className = 'home-link46';
  homeLink.textContent = '首页';
  nav.prepend(homeLink);
  let origin = 'home', savedY=0;
  window.finish56=()=>{
    origin='works';
    document.body.classList.remove('landing46');
    entry.inert=true;browser.inert=false;
    homeLink.removeAttribute('aria-current');
    window.toContact56=true;
    api.close();
  };
  document.addEventListener('open-project',()=>{if(!reader.open && origin==='home')savedY=scrollY},true);
  entry.addEventListener('pointerdown',()=>{savedY=scrollY},true);
  let previousFocus = entry.querySelector('.feature-caption48 a');

  const film = entry.querySelector('.film55 video');
  const stopFilm = () => film.pause();
  const playFilm = () => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.classList.contains('reduced-motion')) film.play().catch(stopFilm);
  };
  film.parentNode.onpointerenter = e => { if(e.pointerType==='mouse') playFilm(); };
  film.parentNode.onpointerleave = stopFilm;
  film.parentNode.onfocus = playFilm;
  film.parentNode.onblur = stopFilm;
  document.addEventListener('project-opened', stopFilm);
  function toggleReport() {
    stopFilm();
    const opened = feature.classList.toggle('opened48');
    contribution.hidden = !opened;
    entry.querySelectorAll('.sample55').forEach(el => el.inert = opened);
    for (const control of [cover, unfold]) control.setAttribute('aria-expanded', String(opened));
    cover.setAttribute('aria-label', opened ? '合上《AI 人才市场图鉴》' : '翻开《AI 人才市场图鉴》');
    unfold.firstChild.textContent = opened ? '合上报告 ' : '翻开报告 ';
    unfold.lastElementChild.textContent = opened ? '−' : '＋';
  }
  cover.onclick = toggleReport;
  unfold.onclick = toggleReport;

  function showHome() {
    origin = 'home';
    document.body.classList.add('landing46');
    homeLink.setAttribute('aria-current', 'page');
    entry.inert = false;
    browser.inert = true;
  }
  function returnHome(event) {
    event.preventDefault();
    showHome();
    if (reader.open) $('#reader-back').click();
    else history.replaceState(null, '', location.pathname + location.search);
    window.scrollTo(0, 0);
  }
  homeLink.onclick = returnHome;
  $('.mast>a').onclick = returnHome;

  entry.querySelector('.browse48').onclick = () => {
    origin = 'works';
    document.body.classList.remove('landing46');
    entry.inert = true;
    browser.inert = false;
    homeLink.removeAttribute('aria-current');
    $('.story-open44')?.focus({preventScroll: true});
  };
  entry.querySelector('.about48').onclick = (event) => {
    event.preventDefault();
    $('.mast a[href="about.html"]').click();
  };
  entry.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#project/"]');
    if (link) previousFocus = link;
  }, true);
  const recentWork = {
    report: ['城市 AI 产业地图', '比较企业点位、区域集群与研究图谱三种表达。评审时把企业是否在地图上实际落位作为判断标准，并区分有坐标依据的企业与只能说明区域分布的材料。', '方案比较与核查阶段'],
    editorial: ['公众号 AI 辅助选题调研', '梳理媒体和创作者如何找线索、筛候选、定角度，逐条区分 AI 做了什么、编辑在哪里做决定。再与团队已有的热点筛查和内部观点结合流程对照，找出可以补齐的环节。', '含 34 个公开案例的阶段稿'],
    book: ['演讲末页宣传物料', '把宣传页改为 16:9 演讲末页，保留书封、照片、文案和二维码可单独编辑，方便后续按场次修改。', '单页演示稿']
  };
  const update = document.createElement('section');
  update.className = 'recent-work48';
  document.addEventListener('project-opened', () => {
    update.remove();
    const item = recentWork[reader.dataset.case39];
    if (item) {
      update.innerHTML = `<p>${item[2]}</p><h2>${item[0]}</h2><p>${item[1]}</p>`;
      const body = $('#project-body');
      const next = body.querySelector('.onward30');
      if (next?.parentElement === body) next.before(update);
      else body.append(update);
    }
    $('#reader-back').textContent = origin === 'home' ? '← 首页' : '← 作品浏览';
  });
  reader.addEventListener('close', () => {
    if (origin === 'home') {
      showHome();
      requestAnimationFrame(() => {window.scrollTo(0,savedY);previousFocus.focus({preventScroll: true})});
    }
  });

  const rail = $('.rail37');
  const groupedRail = document.createElement('div');
  groupedRail.className = 'grouped-rail53';
  rail.append(groupedRail);
  rail.classList.add('has-groups53');
  function renderRail() {
    const current = reader.dataset.case39;
    const active = api.groups.find(group => group.items.some(item => item.id === current)) || api.groups[0];
    groupedRail.innerHTML = `
      <div class="rail-groups53" role="group" aria-label="作品分组">
        ${api.groups.map(group => `<a href="${hrefFor(group.items[0])}" ${group === active ? 'aria-current="true"' : ''}>${group.title}</a>`).join('')}
      </div>
      <div class="rail-cases53" role="group" aria-label="${active.title}的案例">
        ${active.items.map(item => `<a href="${hrefFor(item)}" ${item.id === current ? 'aria-current="page"' : ''}>${item.label}${item.href ? ' ↗' : ''}</a>`).join('')}
      </div>`;
    const selected = groupedRail.querySelector('.rail-groups53 [aria-current]');
    groupedRail.querySelector('.rail-groups53').scrollLeft = Math.max(0, selected.offsetLeft - groupedRail.offsetLeft - 16);
  }
  document.addEventListener('project-opened', renderRail);
  renderRail();

  function connectVideoCases() {
    const header = $('.case-prelude39');
    header?.querySelector('.mv-link52')?.remove();
    if (reader.dataset.case39 !== 'bili' || !header) return;
    const link = document.createElement('a');
    link.className = 'mv-link52';
    link.href = 'music-videos.html';
    link.textContent = '看音乐影像 ↗';
    header.append(link);
  }
  document.addEventListener('project-opened', connectVideoCases);
  if (reader.open) connectVideoCases();

  showHome();
  if (location.hash === '#selected-work52') {
    requestAnimationFrame(() => $('#selected-work52').scrollIntoView());
  }
  if (!location.hash.startsWith('#project/')) entry.classList.add('arrive48');
})();

