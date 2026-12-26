# 任颢天 · 作品与经历

[作品集](https://ren-haotian-portfolio.vercel.app/)　[GitHub Pages 备用站](https://manzuganjiyi.github.io/Portfolio/)

从 TTC 的《AI 人才市场图鉴》翻起，先看白皮书如何延伸成公众号专题，再看节日海报、企业文化、新书宣传和路演视频。随后是独立影像、心理实践、产品与叙事、AI 音乐。共 15 个项目。

## 浏览

翻开封面后可以用滚轮或左右拖动连续浏览。轻点底部箭头切换项目。按住箭头，相关的原稿、镜头或信件就会展开。松手后可以直接点选，手机上也能操作。按住时的展开效果需要开启动效。

- 在[第四章的跳槽动机](https://ren-haotian-portfolio.vercel.app/#project/report?view=move&reason=1)选中一项，向前浏览，在公众号专题里能看到相同的提及率。点数字可以核对原图。
- 在[节日海报](https://ren-haotian-portfolio.vercel.app/#project/posters)拖动浏览五张设计稿。在[企业文化](https://ren-haotian-portfolio.vercel.app/#project/culture?voice=2)拖动分界线，比较初稿和修改稿。
- 在[新书宣传](https://ren-haotian-portfolio.vercel.app/#project/book)按住通往路演的箭头，选择一个镜头即可定位到成片中的相应时间。也可以[直接看第 23 秒](https://ren-haotian-portfolio.vercel.app/#project/video?t=23)。
- 在[笔搭子](https://ren-haotian-portfolio.vercel.app/#project/product?mode=authors)按住通往三符契的箭头，选择七夜中的一封来读。[音乐页](https://ren-haotian-portfolio.vercel.app/#project/music)收录四首全曲，播放由访客控制。

桌面端在底部刻度上悬停可预览其他作品，拖动刻度可跨项目定位。键盘左右键逐项浏览，Page Up 和 Page Down 切换项目，I 打开索引，Esc 退出预览。当前的原文、视频片段、歌曲及部分筛选项都可以通过地址栏分享。在[经历页](https://ren-haotian-portfolio.vercel.app/#about)可以打印简历。

## 本地预览

在项目根目录执行 `python -m http.server 8000 --bind 127.0.0.1`，用浏览器打开[本地首页](http://127.0.0.1:8000/)。请用支持字节范围请求的静态服务器测试视频任意位置跳转。直接从文件系统打开会限制内置应用通信。平台视频和外部原文需要联网。

## 维护

- 静态入口为 `index.html`。内容顺序在 `folio/works.js`，路由、手势、键盘、预览与弹窗在 `folio/router.js`。全站色板为 `palette-fixed.css`。
- 翻书和图表的衔接在 `folio/flow.js`。连续运动、按住箭头展开和镜头定位在 `folio/coast.js` 与 `folio/river.css`。转场使用的缩略图在 `assets/leaf` 和 `assets/cuts`，放大时读取对应原件。
- 图鉴与推文在 `folio/press.js`，海报在 `folio/atelier.js`。企业视觉按设计稿展示。完整稿件与配图在 `assets/articles38`，海报和演讲末页在 `assets/atelier`。
- 三部本地视频和四首歌曲从 `assets/` 加载，分别使用 `folio/media.js` 与 `folio/deck.js`。路演视频可在两个已配置站点之间切换来源。B 站数据在 `folio/stats.js`，核对日期为 2026 年 12 月 26 日。
- 两个交互示例从 `originals/` 读取本地构建。笔搭子以《春》展示解读结果，三符契在本地读信。示例不连接生产数据库，不发送邮件。
- 中文字体按首页用字和全站用字分开加载。增加文案后请检查 `folio/entry-song.woff2`、`entry-text.woff2`、`song.woff2` 和 `text.woff2` 的字形覆盖。
- 旧网址在原 HTML 入口跳转到对应章节。GitHub Pages 从仓库 `main` 根目录发布，Vercel 使用相同的静态入口。如变更域名，请同步检查媒体镜像、分享图片和简历超链接。
