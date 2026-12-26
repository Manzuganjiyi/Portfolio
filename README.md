# 任颢天 · 作品与经历

[作品集](https://ren-haotian-portfolio.vercel.app/)　[GitHub Pages 备用站](https://manzuganjiyi.github.io/Portfolio/)

从 TTC 的《AI 人才市场图鉴》翻起，先看白皮书如何延伸成公众号专题，再看节日海报、企业文化、新书宣传和路演视频。随后是独立影像、心理实践、产品与叙事、AI 音乐。共 15 个项目。

## 浏览

滚动鼠标或触控板可以翻开图鉴。继续滚动，在原稿上看改动，在片子里找镜头，也可以停下阅读和倒回去看。手机支持上下滑动和左右拖动。点进笔搭子或三符契后，先在原界面里操作和滚动，到边缘再滑一次即可离开。

- 在[第四章的跳槽动机](https://ren-haotian-portfolio.vercel.app/#project/report?view=move&reason=1)选薪资，往前看这项数据怎样进入推送。点数字可看原图，点推送可在站内读全文。
- [节日海报](https://ren-haotian-portfolio.vercel.app/#project/posters)从两版中秋稿开始，沿着画面里的握手读到企业文化漫画。在[改稿对照](https://ren-haotian-portfolio.vercel.app/#project/culture?voice=2)拖动中线即可比较初稿和修改稿。
- 在[路演镜头](https://ren-haotian-portfolio.vercel.app/#project/video?spread=book&at=540)上停留，可看到短暂的静音画面。点画面或“从此播放”会从第 23 秒开始放原片。[B 站投稿](https://ren-haotian-portfolio.vercel.app/#project/bili)可按六个指标比较六支代表作。再往前是[粉笔画与跑道](https://ren-haotian-portfolio.vercel.app/#project/mv?spread=mv&at=481)。
- 从[心理短片](https://ren-haotian-portfolio.vercel.app/#project/film?spread=film&at=393)里的丑小鸭进入同伴交往课。选一种动物，试一次自我介绍，再看校园活动与情绪评测。
- [笔搭子](https://ren-haotian-portfolio.vercel.app/#project/product?mode=authors)用《春》演示批注和相似作者匹配。到了[三符契的人物关系](https://ren-haotian-portfolio.vercel.app/#project/game?mode=cards&person=0000018&spread=product&at=640)，点圆周上的刻度、前因或后果都能查看人物卡。键盘聚焦圆盘后，上下方向键预览人物，回车打开人物卡。选中的人物会出现在接下来的七夜来信里。也可以[直接读第六夜](https://ren-haotian-portfolio.vercel.app/#project/game?mode=reader&person=0000018&night=6)。
- 接下来是[音乐页](https://ren-haotian-portfolio.vercel.app/#project/music)，收录四首全曲。声音由访客主动开启。

底部两端可直达相邻作品。点桌面顶部或手机底部的小叠页可回看相关材料。桌面端可以在底部刻度上拖动定位。左右方向键经过沿途材料，Page Up 和 Page Down 直接切换项目，I 打开索引，Esc 退出预览。停留位置可通过地址栏分享。进入[经历页](https://ren-haotian-portfolio.vercel.app/#about)可以打印简历。

## 本地预览

在项目根目录执行 `python -m http.server 8000 --bind 127.0.0.1`，用浏览器打开[本地首页](http://127.0.0.1:8000/)。请用支持字节范围请求的静态服务器测试视频任意位置跳转。直接从文件系统打开会限制内置应用通信。平台视频和外部原文需要联网。

## 维护

- 静态入口为 `index.html`。内容顺序在 `folio/works.js`，路由、手势、键盘、预览与弹窗在 `folio/router.js`。全站色板为 `palette-fixed.css`。
- 翻书和图表的衔接在 `folio/flow.js`。`folio/coast.js` 处理滚动、拖动和停留位置。各项目中对原稿、影像、原站示例和信件的操作集中在 `folio/score.js`，样式在 `folio/score.css`。导航和预览缩图位于 `assets/leaf` 和 `assets/cuts`。
- 图鉴与推文在 `folio/press.js`，海报在 `folio/atelier.js`。企业视觉按设计稿展示。完整稿件与配图在 `assets/articles38`，海报和演讲末页在 `assets/atelier`。
- 浏览时的分镜图来自三部本地视频，补充帧位于 `folio/*-scan.webp`。三部视频和四首歌曲从 `assets/` 加载，分别使用 `folio/media.js` 与 `folio/deck.js`。路演视频可在两个已配置站点之间切换来源。B 站数据在 `folio/stats.js`，核对日期为 2026 年 12 月 26 日。
- 两个交互示例从 `originals/` 读取本地构建。笔搭子以《春》展示解读结果，三符契在本地读信。示例不连接生产数据库，不发送邮件。
- 中文字体按首页用字和全站用字分开加载。增加文案后请检查 `folio/entry-song.woff2`、`entry-text.woff2`、`song.woff2` 和 `text.woff2` 的字形覆盖。
- 旧网址在原 HTML 入口跳转到对应章节。GitHub Pages 从仓库 `main` 根目录发布，Vercel 使用相同的静态入口。如变更域名，请同步检查媒体镜像、分享图片和简历超链接。
