# 任颢天 · 作品与经历

[作品集](https://ren-haotian-portfolio.vercel.app/)　[GitHub Pages 备用站](https://manzuganjiyi.github.io/Portfolio/)

从 TTC 的《AI 人才市场图鉴》翻起，先看白皮书如何延伸成公众号专题，再看节日海报、企业文化、新书宣传和路演视频。随后是独立影像、心理实践、产品与叙事、AI 音乐。共 15 个项目。

## 浏览

从封面开始，滚动鼠标或触控板即可翻开图鉴。继续滚动，原稿、镜头和信件会沿着浏览方向展开。停下可细看当前作品，反向滚动可回看。手机支持上下滑动和左右拖动。内嵌的编辑器和信件优先在自己的内容里滚动，到边缘后再滑一次就能离开。

- 选中[图鉴第四章的跳槽动机](https://ren-haotian-portfolio.vercel.app/#project/report?view=move&reason=1)，继续往前，推送里的数字会沿用这项选择。点数字可看原图。
- 在[节日海报](https://ren-haotian-portfolio.vercel.app/#project/posters)依次浏览五张设计稿。往前可读六格漫画，也能在[企业文化](https://ren-haotian-portfolio.vercel.app/#project/culture?voice=2)拖动分界线，比较初稿和修改稿。
- [路演镜头](https://ren-haotian-portfolio.vercel.app/#project/book?spread=book&at=540)按时间码排列。点画面打开成片并定位，点“从此播放”直接从该处观看。也可以[打开第 23 秒](https://ren-haotian-portfolio.vercel.app/#project/video?t=23)。
- [笔搭子](https://ren-haotian-portfolio.vercel.app/#project/product?mode=authors)之后能直接选读[七封信](https://ren-haotian-portfolio.vercel.app/#project/product?spread=product&at=685)。再往前是[音乐页](https://ren-haotian-portfolio.vercel.app/#project/music)，收录四首全曲。

点底部两侧的作品名可直接去相邻项目。打开单个项目后，点桌面顶部或手机底部的小叠页也能翻回相关原件。桌面端可以在底部刻度上拖动定位。左右方向键经过沿途材料，Page Up 和 Page Down 直接切换项目，I 打开索引，Esc 退出预览。停留位置可通过地址栏分享。在[经历页](https://ren-haotian-portfolio.vercel.app/#about)可以打印简历。

## 本地预览

在项目根目录执行 `python -m http.server 8000 --bind 127.0.0.1`，用浏览器打开[本地首页](http://127.0.0.1:8000/)。请用支持字节范围请求的静态服务器测试视频任意位置跳转。直接从文件系统打开会限制内置应用通信。平台视频和外部原文需要联网。

## 维护

- 静态入口为 `index.html`。内容顺序在 `folio/works.js`，路由、手势、键盘、预览与弹窗在 `folio/router.js`。全站色板为 `palette-fixed.css`。
- 翻书和图表的衔接在 `folio/flow.js`。连续滚动、原件展开和镜头定位在 `folio/coast.js` 与 `folio/river.css`。转场使用的缩略图在 `assets/leaf` 和 `assets/cuts`，放大时读取对应原件。
- 图鉴与推文在 `folio/press.js`，海报在 `folio/atelier.js`。企业视觉按设计稿展示。完整稿件与配图在 `assets/articles38`，海报和演讲末页在 `assets/atelier`。
- 浏览时的分镜图来自三部本地视频，补充帧位于 `folio/*-scan.webp`。三部视频和四首歌曲从 `assets/` 加载，分别使用 `folio/media.js` 与 `folio/deck.js`。路演视频可在两个已配置站点之间切换来源。B 站数据在 `folio/stats.js`，核对日期为 2026 年 12 月 26 日。
- 两个交互示例从 `originals/` 读取本地构建。笔搭子以《春》展示解读结果，三符契在本地读信。示例不连接生产数据库，不发送邮件。
- 中文字体按首页用字和全站用字分开加载。增加文案后请检查 `folio/entry-song.woff2`、`entry-text.woff2`、`song.woff2` 和 `text.woff2` 的字形覆盖。
- 旧网址在原 HTML 入口跳转到对应章节。GitHub Pages 从仓库 `main` 根目录发布，Vercel 使用相同的静态入口。如变更域名，请同步检查媒体镜像、分享图片和简历超链接。
