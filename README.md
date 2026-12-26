# 任颢天 · 作品与经历

[作品集](https://ren-haotian-portfolio.vercel.app/)　[GitHub Pages 备用站](https://manzuganjiyi.github.io/Portfolio/)

TTC 的行业图鉴、公众号、现场视频和出版宣传构成开篇。随后是两款产品、个人影像、心理实践和音乐。可以直接打开[九城研究](https://ren-haotian-portfolio.vercel.app/#project/report?view=city)、[选题工具](https://ren-haotian-portfolio.vercel.app/#project/editorial?notes=1)或[工作经历](https://ren-haotian-portfolio.vercel.app/#about)。

## 本地预览

在项目根目录执行 `python -m http.server 8000 --bind 127.0.0.1`，用浏览器打开 [本地首页](http://127.0.0.1:8000/)。需要测试视频的任意时间定位时，请使用支持字节范围请求的静态服务器。直接从文件系统打开页面会限制内置应用的同源通信。

## 浏览与分享

首页可以直接翻开图鉴。鼠标停在页脚刻度上可查看其他作品的封面，拖动刻度并松开即可跳到该作品。手机上用左右轻扫或底部的前后页切换。键盘左右键翻页，I 打开索引，Esc 退出当前预览。播放器获得焦点时，方向键优先控制进度。

可以复制地址分享当前作品、推文或视频片段。例如[直接查看路演第 12 秒的剪辑](https://ren-haotian-portfolio.vercel.app/#project/video?t=12.07)。音乐页在选择歌曲后会更新地址，打开链接后由访客自己播放。访问[经历页](https://ren-haotian-portfolio.vercel.app/#about)可以打印不含手机号的简历。

## 维护

- 入口为 `index.html`。作品分组和先后顺序集中在 `folio/works.js`。路由、触控、键盘、预览与弹窗由 `folio/router.js` 管理。
- 首页书页和图表之间的转场在 `folio/flow.js`。全站色板为 `palette-fixed.css`。字体子集、播放器时间轴图和社交分享图放在 `folio/`。
- TTC 的稿件与图表在 `folio/press.js`。视频与音频分别使用 `folio/media.js` 和 `folio/deck.js`。三部本地视频和四首歌曲从 `assets/` 加载。B 站数据按作品 ID 记录在 `folio/stats.js`，核对日期为 2026 年 12 月 26 日。
- 两个交互示例从 `originals/` 读取本地构建。笔搭子以《春》展示解读结果，三符契在本地连读来信。示例不连接生产数据库或发信服务。
- `index.html` 会优先载入 `entry-song.woff2` 和 `entry-text.woff2`，其他字形由同目录的 `song.woff2` 和 `text.woff2` 补足。添加新文案时，检查签名、标题和正文的中文字体。
- 路演视频在正式站和备用站各保留一份。只有这两个站点之间会自动切换视频来源，镜像地址写在 `folio/media.js`。如变更域名，记得一并更新站点分享图片地址、简历超链接和二维码。
- 旧项目网址在原 HTML 入口转向对应章节。发布从仓库 `main` 分支根目录进行，Vercel 使用相同的静态入口。更新前请保留现有页面和媒体的相对路径。
