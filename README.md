# 任颢天 · 作品与经历

[作品集](https://ren-haotian-portfolio.vercel.app/)　[备用站](https://manzuganjiyi.github.io/Portfolio/)

从 TTC《AI 人才市场图鉴》翻起，沿着白皮书、公众号、企业视觉和路演视频看市场内容工作。后面还有独立影像、心理实践、产品与叙事和 AI 音乐。全站共 13 个项目。

## 浏览

点首页的书翻开图鉴，或直接抽出胶片和海报。用滚轮、触控板或手指上滑往下读。底部两端和左右方向键可以直达相邻项目，桌面端也能拖动底部的刻度定位。点左上角的潮纹回到首页。按 I 打开作品索引，按 Esc 退出预览。减弱动效的开关在作品索引里。

- [图鉴的跳槽动机页](https://ren-haotian-portfolio.vercel.app/#project/report?view=move&reason=1)能接着读对应的公众号文章。长图右侧的缩印稿可以拖动定位，点“选题与改稿”看稿件和分工。
- [TTC 企业视觉](https://ren-haotian-portfolio.vercel.app/#project/posters)分企业文化、[新书宣传](https://ren-haotian-portfolio.vercel.app/#project/posters?print=a4)和节日海报。点作品放大，同组原稿可以左右切换。工作说明里可以看六格漫画、对照四张企业文化海报的初稿与定稿。
- [PICK ME 最终路演](https://ren-haotian-portfolio.vercel.app/#project/video)可从四组发言切入。[B 站投稿](https://ren-haotian-portfolio.vercel.app/#project/bili?clip=BV16t421K7ZB&sort=coins)可按播放、投币、点赞、评论、收藏和转发比较六支代表作，点标题旁的选录数字查看 19 支投稿。数据为 2026 年 12 月 29 日逐条查到的公开数值，合计仅覆盖这 19 支。[音乐影像](https://ren-haotian-portfolio.vercel.app/#project/mv?film=best&pair=1)可以对照同一场景的两次取景，选一帧开始播放。
- [二十而已，我正要长大](https://ren-haotian-portfolio.vercel.app/#project/film)用手绘分镜定位片段。[友谊动物农场](https://ren-haotian-portfolio.vercel.app/#project/class)可以选动物、接力介绍同学和翻开友谊黄牌。之后是校园活动的通讯稿与情绪语料评测示例。
- [笔搭子](https://ren-haotian-portfolio.vercel.app/#project/product?mode=authors)展示原句批注、相似作者与分享卡片。[三符契](https://ren-haotian-portfolio.vercel.app/#project/game)可以翻命簿、选人物、读七封来信，或查看人物关系。[直接读第六夜](https://ren-haotian-portfolio.vercel.app/#project/game?mode=letters&person=0000019&night=6)。
- [音乐页](https://ren-haotian-portfolio.vercel.app/#project/music)收录四首全曲，拖动唱片或波形可以定位。[经历页](https://ren-haotian-portfolio.vercel.app/#about)可打印简历。

点选过的作品会留在本次访问的首页和联系页信封里，可以回到选定的位置。选择只保存在当前标签页的运行内存中。要分享某处内容，可直接复制当时的地址。

## 本地预览

在项目根目录执行 `python -m http.server 8000 --bind 127.0.0.1`，用浏览器打开[本地首页](http://127.0.0.1:8000/)。请用支持字节范围请求的静态服务器测试视频任意位置跳转。直接从文件系统打开会限制内置应用通信。平台视频和外部原文需要联网。

## 维护

- 静态入口为 `index.html`。内容顺序在 `folio/works.js`，路由、手势、键盘、预览与弹窗在 `folio/router.js`。全站色板为 `palette-fixed.css`。
- `folio/coast.js` 处理连续浏览和定位。`folio/edition.js` 包含封面插页、图鉴和阅读器，`printroom.js` 负责企业视觉，`cutting.js` 负责影像和数据对照，`desktop.js` 负责课堂、评测、两个原型和唱片播放器。各文件有同名 CSS。
- 原始图表与稿件由 `folio/press.js` 提供，企业视觉原稿由 `folio/atelier.js` 提供。稿件配图在 `assets/articles38`，海报和演讲末页在 `assets/atelier`，缩图和分镜在 `assets/leaf` 和 `assets/cuts`。
- 浏览时的分镜图来自三部本地视频，补充帧位于 `folio/*-scan.webp`。三部视频和四首歌曲从 `assets/` 加载，分别使用 `folio/media.js` 与 `folio/deck.js`。路演视频可在两个已配置站点之间切换来源。B 站数据在 `folio/stats.js`，核对日期为 2026 年 12 月 29 日。
- 两个交互示例从 `originals/` 读取本地构建。笔搭子以《春》展示解读结果，三符契在本地读信。示例不连接生产数据库，不发送邮件。
- 中文字体按首页用字和全站用字分开加载。增加文案后请检查 `folio/entry-song.woff2`、`entry-text.woff2`、`song.woff2` 和 `text.woff2` 的字形覆盖。
- 旧网址在原 HTML 入口跳转到对应章节。企业文化与新书的旧链接会打开企业视觉中的对应原稿。GitHub Pages 从仓库 `main` 根目录发布，Vercel 使用相同的静态入口。如变更域名，请同步检查媒体镜像、分享图片和简历超链接。
