# -*- coding: utf-8 -*-
import json, os

OUT = r"C:/Users/29256/WorkBuddy/ppt/work/任颢天作品/portfolio"
data = json.load(open(os.path.join(OUT, "content.json"), encoding="utf-8"))
slides = {d["slide"]: d for d in data}

def imgs(n):
    return slides.get(n, {}).get("images", [])

def first_img(n, pref=(".png", ".jpg", ".jpeg")):
    lst = imgs(n)
    for ext in pref:
        for f in lst:
            if f.lower().endswith(ext):
                return f
    return lst[0] if lst else None

def gallery(n, captions=None, ratio="4 / 3", limit=None):
    lst = imgs(n)[:limit] if limit else imgs(n)
    if not lst:
        return ""
    out = [f'<div class="gallery" style="--shot-ratio:{ratio}">']
    for i, f in enumerate(lst):
        cap = ""
        if captions and i < len(captions):
            cap = f'<figcaption class="caption">{captions[i]}</figcaption>'
        out.append(
            f'<figure class="shot"><img loading="lazy" src="assets/{f}" alt="作品图 {i+1}">{cap}</figure>'
        )
    out.append("</div>")
    return "\n".join(out)

# ---- S5 bilibili distinct links ----
s5 = slides.get(5, {})
links5 = sorted(set(s5.get("links", [])))
bili_cards = []
thumbs = imgs(5)
# 三个代表：两个视频BV + 一个主页
bv1 = next((l for l in links5 if "BV16t421K7ZB" in l), "")
bv2 = next((l for l in links5 if "BV1CK421h7iW" in l), "")
space = next((l for l in links5 if "space.bilibili" in l), "")
bili_items = [
    (bv1, "《嘉宾》——感谢你特别邀请", "Chalice 翻唱作品", thumbs[0] if len(thumbs) > 0 else None),
    (bv2, "《像我这样的人》", "Chalice 翻唱作品", thumbs[1] if len(thumbs) > 1 else (thumbs[0] if thumbs else None)),
    (space, "个人主页", "拟态型满足感极意 · 全部投稿", None),
]
for url, title, sub, thumb in bili_items:
    if not url:
        continue
    t = f'<img loading="lazy" src="assets/{thumb}" alt="{title}">' if thumb else '<div class="thumb-empty">Bilibili</div>'
    bili_cards.append(f'''
      <a class="link-card" href="{url}" target="_blank" rel="noopener">
        <div class="thumb">{t}</div>
        <div class="link-body">
          <p class="label">Bilibili</p>
          <h3>{title}</h3>
          <p class="muted">{sub}</p>
          <span class="arrow">前往观看 →</span>
        </div>
      </a>''')

# ---- S6 小红书 ----
xhs = slides.get(6, {})
xhs_link = xhs.get("links", [""])[0]
xhs_imgs = imgs(6)
xhs_thumb = xhs_imgs[0] if xhs_imgs else None

# ---- S13 笔搭子 ----
s13 = slides.get(13, {})
bidazi = s13.get("links", [""])[0]

# ---- 视频（托管在 GitHub Releases，Pages 才能正常播放；LFS 指针无法被 Pages 服务）----
VIDEO_BASE = "https://github.com/Manzuganjiyi/Portfolio/releases/download/media-v1"
vid1 = f"{VIDEO_BASE}/media1.mp4"
vid2 = f"{VIDEO_BASE}/media2.mp4"
poster1 = first_img(3)
poster2 = first_img(13)

HTML = f'''<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>任颢天 · 个人作品展示</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=Noto+Sans+SC:wght@400;500;700;900&display=swap" rel="stylesheet">
<style>
  :root {{
    --paper:#f6f5f1; --white:#fff; --ink:#151515; --muted:#66635e;
    --rule:#c9c5be; --maxw:1180px;
  }}
  * {{ box-sizing:border-box; }}
  html {{ scroll-behavior:smooth; }}
  body {{
    margin:0; background:var(--paper); color:var(--ink);
    font-family:"Noto Sans SC","Inter","PingFang SC","Microsoft YaHei",Arial,sans-serif;
    -webkit-font-smoothing:antialiased; line-height:1.6;
  }}
  a {{ color:inherit; text-decoration:none; }}
  .wrap {{ max-width:var(--maxw); margin:0 auto; padding:0 28px; }}
  .label {{ font-size:12px; letter-spacing:.14em; text-transform:uppercase; color:var(--muted); font-weight:600; }}
  .muted {{ color:var(--muted); }}
  h1,h2,h3 {{ margin:0; font-weight:700; letter-spacing:-.01em; }}
  h2 {{ font-size:clamp(26px,4vw,42px); line-height:1.05; }}
  h3 {{ font-size:clamp(17px,2.2vw,22px); }}
  p {{ margin:0; }}

  /* header */
  header.nav {{
    position:sticky; top:0; z-index:50; background:rgba(246,245,241,.86);
    backdrop-filter:blur(8px); border-bottom:1px solid var(--rule);
  }}
  .nav .wrap {{ display:flex; align-items:center; justify-content:space-between; height:60px; }}
  .nav .brand {{ font-weight:900; letter-spacing:.02em; font-size:18px; }}
  .nav nav a {{ margin-left:22px; font-size:14px; color:var(--muted); font-weight:500; }}
  .nav nav a:hover {{ color:var(--ink); }}

  section.block {{ padding:clamp(56px,9vh,110px) 0; border-bottom:1px solid var(--rule); }}
  .sec-head {{ display:flex; align-items:baseline; gap:16px; margin-bottom:34px; }}
  .sec-head .num {{ font-size:13px; color:var(--muted); font-weight:700; letter-spacing:.1em; }}
  .sec-head h2 {{ flex:1; }}

  /* hero */
  .hero {{ padding:clamp(70px,12vh,140px) 0 48px; }}
  .hero .kicker {{ margin-bottom:18px; }}
  .hero h1 {{
    font-size:clamp(52px,11vw,128px); line-height:.92; font-weight:900; letter-spacing:-.03em;
  }}
  .hero .en {{ font-family:"Inter",sans-serif; font-weight:800; letter-spacing:.02em; }}
  .hero .sub {{ margin-top:20px; font-size:clamp(16px,2.2vw,20px); color:var(--muted); max-width:640px; }}
  .hero .tag {{ display:inline-block; margin-top:22px; padding:7px 14px; border:1px solid var(--ink); border-radius:0; font-size:13px; font-weight:600; letter-spacing:.04em; }}

  /* cover photo strip */
  .cover-strip {{ display:grid; grid-template-columns:repeat(5,1fr); gap:10px; margin-top:46px; }}
  .cover-strip figure {{ margin:0; overflow:hidden; aspect-ratio:3/4; background:var(--white); }}
  .cover-strip img {{ width:100%; height:100%; object-fit:cover; display:block; filter:grayscale(.06); transition:.4s; }}
  .cover-strip figure:hover img {{ transform:scale(1.04); }}

  /* about */
  .about-grid {{ display:grid; grid-template-columns:repeat(3,1fr); gap:28px; }}
  .about-col {{ border-top:2px solid var(--ink); padding-top:16px; }}
  .about-col h3 {{ margin:6px 0 12px; }}
  .about-col p {{ color:#2c2c2c; font-size:15px; }}

  /* two column: media + text */
  .split {{ display:grid; grid-template-columns:1.15fr .85fr; gap:40px; align-items:center; }}
  .media-frame {{ background:#000; aspect-ratio:16/9; overflow:hidden; }}
  .media-frame video {{ width:100%; height:100%; display:block; object-fit:contain; background:#000; }}
  .media-cap {{ margin-top:10px; font-size:13px; color:var(--muted); }}
  .media-cap a {{ border-bottom:1px solid var(--rule); }}
  .lead {{ font-size:clamp(16px,2vw,19px); line-height:1.55; margin:14px 0 20px; }}
  .stats {{ display:flex; gap:30px; margin-top:22px; flex-wrap:wrap; }}
  .stat .n {{ font-size:clamp(26px,3.4vw,38px); font-weight:800; line-height:1; }}
  .stat .t {{ font-size:13px; color:var(--muted); margin-top:4px; }}

  /* link cards (bilibili / xhs) */
  .cards {{ display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:20px; }}
  .link-card {{ display:flex; flex-direction:column; border:1px solid var(--rule); background:var(--white); transition:.25s; }}
  .link-card:hover {{ border-color:var(--ink); transform:translateY(-3px); }}
  .link-card .thumb {{ aspect-ratio:16/10; overflow:hidden; background:#eee; }}
  .link-card .thumb img {{ width:100%; height:100%; object-fit:cover; display:block; }}
  .thumb-empty {{ width:100%; height:100%; display:flex; align-items:center; justify-content:center; font-weight:700; color:var(--muted); letter-spacing:.1em; }}
  .link-body {{ padding:16px 18px 20px; }}
  .link-body h3 {{ margin:8px 0 6px; font-size:18px; }}
  .arrow {{ display:inline-block; margin-top:12px; font-size:13px; font-weight:600; color:var(--ink); }}

  /* gallery */
  .gallery {{ display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:14px; }}
  .shot {{ margin:0; overflow:hidden; background:var(--white); aspect-ratio:var(--shot-ratio,4/3); }}
  .shot img {{ width:100%; height:100%; object-fit:cover; display:block; }}
  .shot .caption {{ padding:8px 2px 0; font-size:12px; color:var(--muted); }}
  .gallery.tall {{ grid-template-columns:repeat(3,1fr); }}
  .gallery.tall .shot {{ aspect-ratio:9/16; }}
  .gallery.big {{ grid-template-columns:repeat(3,1fr); }}
  .gallery.big .shot {{ aspect-ratio:3/4; }}
  .gallery.reading {{ grid-template-columns:1.1fr 1fr; grid-template-rows:1fr 1fr; }}
  .gallery.reading .shot {{ aspect-ratio:auto; min-height:220px; }}

  /* contact / thanks */
  .thanks {{ text-align:center; padding:clamp(80px,14vh,160px) 0; }}
  .thanks h2 {{ font-size:clamp(34px,6vw,72px); font-weight:900; }}
  .thanks .line {{ width:64px; height:3px; background:var(--ink); margin:26px auto; }}
  .contact-row {{ display:flex; gap:14px; justify-content:center; flex-wrap:wrap; margin-top:14px; }}
  .contact-row a {{ padding:10px 18px; border:1px solid var(--ink); font-size:14px; font-weight:600; }}
  .contact-row a:hover {{ background:var(--ink); color:var(--paper); }}

  footer {{ padding:30px 0; text-align:center; font-size:13px; color:var(--muted); }}

  @media (max-width:820px) {{
    .cover-strip {{ grid-template-columns:repeat(3,1fr); }}
    .about-grid {{ grid-template-columns:1fr; gap:22px; }}
    .split {{ grid-template-columns:1fr; gap:22px; }}
    .nav nav {{ display:none; }}
    .gallery.tall,.gallery.big {{ grid-template-columns:1fr; }}
    .gallery.reading {{ grid-template-columns:1fr; grid-template-rows:auto; }}
    .gallery.reading .shot {{ grid-area:auto !important; }}
  }}
</style>
</head>
<body>

<header class="nav">
  <div class="wrap">
    <div class="brand">任颢天</div>
    <nav>
      <a href="#about">关于</a>
      <a href="#works">作品</a>
      <a href="#video">视频</a>
      <a href="#contact">联系</a>
    </nav>
  </div>
</header>

<!-- HERO -->
<section class="hero">
  <div class="wrap">
    <p class="label kicker">Portfolio · 2026</p>
    <h1>任颢天<span class="en"> / Portfolio</span></h1>
    <p class="sub">个人作品展示 —— 内容创作 · 心理洞察 · 文字表达。聚焦青少年心理与成人初显期的内容表达。</p>
    <span class="tag">求职意向：编辑 / 内容运营实习</span>
    <div class="cover-strip">
      {''.join(f'<figure><img loading="lazy" src="assets/{f}" alt="封面照片"></figure>' for f in imgs(1)[:5])}
    </div>
  </div>
</section>

<!-- ABOUT -->
<section class="block" id="about">
  <div class="wrap">
    <div class="sec-head"><span class="num">01</span><h2>关于我</h2></div>
    <div class="about-grid">
      <div class="about-col">
        <p class="label">懂心理</p>
        <h3>专业心理视角</h3>
        <p>学习发展心理学与教育心理学，具备青少年心理辅导经验，能从专业视角挖掘内容潜力、阅读痛点与情感需求。</p>
      </div>
      <div class="about-col">
        <p class="label">爱文字</p>
        <h3>扎实文案功底</h3>
        <p>广泛阅读，有长期写作习惯，具备扎实的文案功底。</p>
      </div>
      <div class="about-col">
        <p class="label">能落地</p>
        <h3>项目执行力</h3>
        <p>活动策划、组织经验丰富，项目协调能力强，认真负责。</p>
      </div>
    </div>
  </div>
</section>

<!-- VIDEO CREATION -->
<section class="block" id="video">
  <div class="wrap">
    <div class="sec-head"><span class="num">02</span><h2>视频制作</h2></div>
    <div class="split">
      <div>
        <div class="media-frame">
          <video controls preload="metadata" poster="assets/{poster1}">
            <source src="{vid1}" type="video/mp4">
          </video>
        </div>
        <p class="media-cap">《二十而已，我正要长大》成人初显期科普视频 ·
          <a href="{vid1}" target="_blank" rel="noopener">在新标签页打开</a>
        </p>
      </div>
      <div>
        <p class="label">Content Creation</p>
        <h3 style="margin:8px 0 14px;">从脚本到成片的完整流程</h3>
        <p class="lead">负责脚本编写、内容设计、视频剪辑的完整流程。关注青少年向成人迈进的「成人初显期」（奥德赛时期）——如何在漂泊中安然自处，是延续一生的漫长探索。</p>
        <div class="stats">
          <div class="stat"><div class="n">409K+</div><div class="t">累计播放量</div></div>
          <div class="stat"><div class="n">10</div><div class="t">过万播放视频</div></div>
          <div class="stat"><div class="n">11K+</div><div class="t">获赞数</div></div>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- BILIBILI -->
<section class="block" id="works">
  <div class="wrap">
    <div class="sec-head"><span class="num">03</span><h2>Bilibili 作品</h2></div>
    <div class="cards">
      {''.join(bili_cards)}
    </div>
  </div>
</section>

<!-- XIAOHONGSHU -->
<section class="block">
  <div class="wrap">
    <div class="sec-head"><span class="num">04</span><h2>小红书账号</h2></div>
    <div class="split" style="grid-template-columns:.55fr 1fr;gap:44px;align-items:start;">
      <div>
        <a class="link-card" href="{xhs_link}" target="_blank" rel="noopener" style="margin-bottom:22px;">
          <div class="link-body">
            <p class="label">Xiaohongshu</p>
            <h3>二十一世纪新锐文盲</h3>
            <p class="muted">分享感受，交流体会</p>
            <span class="arrow">前往主页 →</span>
          </div>
        </a>
        <p class="lead">以人本主义与童书视角，分享阅读感受与生活体会。</p>
      </div>
      <div class="gallery" style="grid-template-columns:repeat(3,1fr);--shot-ratio:1/1;">
        {''.join(f'<figure class="shot"><img loading="lazy" src="assets/{f}" alt="小红书截图 {i+1}"></figure>' for i,f in enumerate(imgs(6)))}
      </div>
    </div>
  </div>
</section>

<!-- S7 心理教学PPT -->
<section class="block">
  <div class="wrap">
    <div class="sec-head"><span class="num">05</span><h2>心理教学 PPT</h2></div>
    <div class="split">
      <div class="gallery" style="grid-template-columns:repeat(3,1fr);">
        {''.join(f'<figure class="shot"><img loading="lazy" src="assets/{f}" alt="心理教学"></figure>' for f in imgs(7)[:3])}
      </div>
      <div>
        <p class="label">Psychology Education</p>
        <h3 style="margin:8px 0 14px;">用孩子最直观好懂的视听语言</h3>
        <p class="lead">关注青少年心理需要，用孩子最直观好懂的视听语言进行内容表达。</p>
      </div>
    </div>
  </div>
</section>


<!-- S9 活动策划 -->
<section class="block">
  <div class="wrap">
    <div class="sec-head"><span class="num">07</span><h2>活动策划</h2></div>
    <p class="lead" style="max-width:680px;margin-bottom:28px;">丰富、可落地的活动策划、组织经验。</p>
    <div class="gallery tall" style="grid-template-columns:repeat(3,1fr);">
      {''.join(f'<figure class="shot"><img loading="lazy" src="assets/{f}" alt="活动策划 {i+1}"></figure>' for i,f in enumerate(imgs(9)[:3]))}
    </div>
  </div>
</section>

<!-- S10 童心童绘 -->
<section class="block">
  <div class="wrap">
    <div class="sec-head"><span class="num">08</span><h2>童心童绘</h2></div>
    <div class="split" style="grid-template-columns:.9fr 1.1fr;align-items:start;gap:50px;">
      <div>
        <p class="label">Picture-book Therapy</p>
        <h3 style="margin:8px 0 14px;">绘本疗愈与心理漫画</h3>
        <p class="lead">参与绘本疗愈工坊建设，担任中小学心理漫画大赛评委，用图像与故事传递心理关怀。</p>
      </div>
      <div class="gallery" style="grid-template-columns:repeat(3,1fr);gap:16px;--shot-ratio:3/4;">
        {''.join(f'<figure class="shot"><img loading="lazy" src="assets/{f}" alt="童心童绘 {i+1}"></figure>' for i,f in enumerate(imgs(10)))}
      </div>
    </div>
  </div>
</section>

<!-- S11 长期读写 -->
<section class="block">
  <div class="wrap">
    <div class="sec-head"><span class="num">09</span><h2>长期读写习惯</h2></div>
    <div class="split" style="grid-template-columns:1fr 1.2fr;align-items:center;gap:50px;">
      <div>
        <p class="label">Reading & Writing</p>
        <h3 style="margin:8px 0 14px;">长期读写习惯</h3>
        <p class="lead">坚持阅读与写作，记录思考、情绪与成长轨迹。</p>
      </div>
      <div class="gallery" style="grid-template-columns:repeat(3,1fr);gap:12px;--shot-ratio:1/1;">
        {''.join(f'<figure class="shot"><img loading="lazy" src="assets/{f}" alt="读写 {i+1}"></figure>' for i,f in enumerate(imgs(11)[:3]))}
      </div>
    </div>
  </div>
</section>

<!-- S12 读书直播 -->
<section class="block">
  <div class="wrap">
    <div class="sec-head"><span class="num">10</span><h2>读书直播</h2></div>
    <div class="split">
      <div class="gallery" style="grid-template-columns:1fr;">
        {''.join(f'<figure class="shot"><img loading="lazy" src="assets/{f}" alt="读书直播"></figure>' for f in imgs(12)[:1])}
      </div>
      <div>
        <p class="label">Reading Live</p>
        <h3 style="margin:8px 0 14px;">和直播观众一同阅读</h3>
        <p class="lead">和直播观众一同阅读，推荐、解读、分享书籍。</p>
      </div>
    </div>
  </div>
</section>

<!-- S13 笔搭子 -->
<section class="block">
  <div class="wrap">
    <div class="sec-head"><span class="num">11</span><h2>笔搭子 · Vibecoding 初尝试</h2></div>
    <div class="split">
      <div>
        <div class="media-frame">
          <video controls preload="metadata" poster="assets/{poster2}">
            <source src="{vid2}" type="video/mp4">
          </video>
        </div>
        <p class="media-cap">笔搭子产品演示 ·
          <a href="{vid2}" target="_blank" rel="noopener">在新标签页打开</a>
        </p>
      </div>
      <div>
        <p class="label">Web Product</p>
        <h3 style="margin:8px 0 14px;">笔搭子 —— 无负担的私人写作空间</h3>
        <p class="lead">Vibecoding 初尝试：文字解读网站「笔搭子」，提供无负担的私人写作空间。</p>
        <div class="contact-row" style="justify-content:flex-start;">
          <a href="{bidazi}" target="_blank" rel="noopener">访问 bidazi.cloud →</a>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- THANKS / CONTACT -->
<section class="thanks" id="contact">
  <div class="wrap">
    <p class="label">Thank You</p>
    <h2>感谢观看</h2>
    <div class="line"></div>
    <p class="muted">任颢天 · 个人作品展示 · 2026</p>
    <div class="contact-row">
      <a href="https://space.bilibili.com/398586729" target="_blank" rel="noopener">Bilibili</a>
      <a href="{xhs_link}" target="_blank" rel="noopener">小红书</a>
      <a href="{bidazi}" target="_blank" rel="noopener">笔搭子</a>
    </div>
  </div>
</section>

<footer>任颢天 · 个人作品展示 — 使用 minimalist-portfolio-layout 构建</footer>

</body>
</html>'''

with open(os.path.join(OUT, "portfolio.html"), "w", encoding="utf-8") as f:
    f.write(HTML)
print("portfolio.html written:", os.path.getsize(os.path.join(OUT, "portfolio.html")), "bytes")
print("bili cards:", len(bili_cards))
print("poster1:", poster1, "vid1:", vid1)
print("poster2:", poster2, "vid2:", vid2)
print("xhs:", xhs_link, "bidazi:", bidazi)
