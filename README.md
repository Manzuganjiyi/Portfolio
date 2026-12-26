# 任颢天 · 作品与经历

[作品集](https://ren-haotian-portfolio.vercel.app/)　[GitHub Pages 备用站](https://manzuganjiyi.github.io/Portfolio/)

从 TTC 的《AI 人才市场图鉴》翻起，先看白皮书如何延伸成公众号专题，再看节日海报、企业文化、新书宣传和路演视频。随后是独立影像、心理实践、产品与叙事、AI 音乐。共 15 个项目。

## 浏览

首页的书可以翻开，夹在书页里的胶片和海报可以单独抽出来。鼠标滚轮、触控板和手机上滑都能顺着作品往下读。随时点底部两端的作品名或按左右方向键，可以跳到相邻项目。桌面版底部的刻度支持拖动定位，按 I 打开作品索引，按 Esc 退出预览。右上角的波形图标可以减弱动效。

- 在[跳槽动机](https://ren-haotian-portfolio.vercel.app/#project/report?view=move&reason=1)里点“薪资待遇”，翻到公众号，选图中同一行可定位至原文。读长图时可以拖动缩印稿上的取景框。
- [节日海报](https://ren-haotian-portfolio.vercel.app/#project/posters)有五版设计，悬停看局部，点击放大。[企业文化](https://ren-haotian-portfolio.vercel.app/#project/culture?voice=2)可拖动分界线比较改稿。[新书宣传](https://ren-haotian-portfolio.vercel.app/#project/book?focus=3)把同一处信息在宣传页、投影和展架上的位置标出来。
- 在[四组路演](https://ren-haotian-portfolio.vercel.app/#project/video)中点一组，从发言开始处看原片。[B 站投稿](https://ren-haotian-portfolio.vercel.app/#project/bili?clip=BV16t421K7ZB&sort=coins)可按六项数据重排代表作，也能查找全部投稿。[音乐影像](https://ren-haotian-portfolio.vercel.app/#project/mv?film=best&pair=1)里可以并排看前后两次取景，任选一帧开始播放。
- [二十而已，我正要长大](https://ren-haotian-portfolio.vercel.app/#project/film)用手绘分镜定位片段。[友谊动物农场](https://ren-haotian-portfolio.vercel.app/#project/class)可以选动物、接力介绍同学和翻开友谊黄牌。接着是校园活动的通讯稿与情绪语料评测示例。
- [笔搭子](https://ren-haotian-portfolio.vercel.app/#project/product?mode=authors)用《春》演示原句批注、相似作者与分享卡片。[三符契](https://ren-haotian-portfolio.vercel.app/#project/game)可以在命簿里选人，读他的七封信，或打开人物卡看关系。[直接读第六夜](https://ren-haotian-portfolio.vercel.app/#project/game?mode=reader&person=0000018&night=6)。
- [音乐页](https://ren-haotian-portfolio.vercel.app/#project/music)收录四首全曲，拖动唱片或波形可以定位。[经历页](https://ren-haotian-portfolio.vercel.app/#about)可打印简历。

点选过的海报、成对镜头和音乐会留在本次访问的首页里。联系页的信封夹着最近亲手选过的两件作品，可以回到选定的位置。页面只在当前标签的运行内存中保留这些选择。要把某一处发给别人，可以直接复制当时的地址。

## 本地预览

在项目根目录执行 `python -m http.server 8000 --bind 127.0.0.1`，用浏览器打开[本地首页](http://127.0.0.1:8000/)。请用支持字节范围请求的静态服务器测试视频任意位置跳转。直接从文件系统打开会限制内置应用通信。平台视频和外部原文需要联网。

## 维护

- 静态入口为 `index.html`。内容顺序在 `folio/works.js`，路由、手势、键盘、预览与弹窗在 `folio/router.js`。全站色板为 `palette-fixed.css`。
- `folio/coast.js` 处理连续浏览和定位。`folio/edition.js` 包含封面插页、图鉴和阅读器，`printroom.js` 负责企业视觉，`cutting.js` 负责影像和数据对照，`desktop.js` 负责课堂、评测、两个原型和唱片播放器。各文件有同名 CSS。
- 原始图表与稿件由 `folio/press.js` 提供，企业视觉原稿由 `folio/atelier.js` 提供。稿件配图在 `assets/articles38`，海报和演讲末页在 `assets/atelier`，缩图和分镜在 `assets/leaf` 和 `assets/cuts`。
- 浏览时的分镜图来自三部本地视频，补充帧位于 `folio/*-scan.webp`。三部视频和四首歌曲从 `assets/` 加载，分别使用 `folio/media.js` 与 `folio/deck.js`。路演视频可在两个已配置站点之间切换来源。B 站数据在 `folio/stats.js`，核对日期为 2026 年 12 月 26 日。
- 两个交互示例从 `originals/` 读取本地构建。笔搭子以《春》展示解读结果，三符契在本地读信。示例不连接生产数据库，不发送邮件。
- 中文字体按首页用字和全站用字分开加载。增加文案后请检查 `folio/entry-song.woff2`、`entry-text.woff2`、`song.woff2` 和 `text.woff2` 的字形覆盖。
- 旧网址在原 HTML 入口跳转到对应章节。GitHub Pages 从仓库 `main` 根目录发布，Vercel 使用相同的静态入口。如变更域名，请同步检查媒体镜像、分享图片和简历超链接。
