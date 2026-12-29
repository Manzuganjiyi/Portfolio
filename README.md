# 任颢天 · 作品与经历

[查看作品集](https://manzuganjiyi.github.io/Portfolio/)　[备用入口](https://ren-haotian-portfolio.vercel.app/)

从 TTC 的《AI 人才市场图鉴》翻起，可以接着看公众号选题、企业视觉和路演视频。全站 15 个项目，另外四组分别是独立影像、心理实践、产品与叙事、AI 音乐。

## 推荐入口

- [市场工作](https://manzuganjiyi.github.io/Portfolio/#project/report)里能按城市、薪资、流动意愿查看原报告图表，沿着选题读到发布的文章。
- [B 站创作](https://manzuganjiyi.github.io/Portfolio/#project/bili)保留六支手选代表作。点击投稿数可查看[最新发布](https://manzuganjiyi.github.io/Portfolio/#project/bili?archive=1)，打开条目可查看原片和互动数据。可以按播放、投币、点赞、评论、收藏、转发或时间排序。筛选后的合计只统计当前结果，评论不含弹幕。
- [我死后](https://manzuganjiyi.github.io/Portfolio/#project/story)是一支 46 分 18 秒的竖屏叙事动画。通过场景名或进度条选好起点，点画面可转到 B 站原投稿。
- [音乐影像](https://manzuganjiyi.github.io/Portfolio/#project/mv)包括《Best to You》的对照镜头与站内全片、《Self Control》的结尾和原投稿，以及《Butterfly Net》的前期分镜构图示意。
- [友谊动物农场](https://manzuganjiyi.github.io/Portfolio/#project/class)从自我介绍和复述同伴的话，走到怎样表达自己能接受的玩笑尺度。[青少年成长中心](https://manzuganjiyi.github.io/Portfolio/#project/center)展示实习和绘本工作坊，[校心理气象站](https://manzuganjiyi.github.io/Portfolio/#project/activities)展示校园活动与通讯稿。
- [笔搭子](https://manzuganjiyi.github.io/Portfolio/#project/product?mode=authors)可查看原句批注、相似作者和分享卡片。[三符契](https://manzuganjiyi.github.io/Portfolio/#project/game)可查阅人物卡、愿望和连续七夜的信件。
- [音乐页](https://manzuganjiyi.github.io/Portfolio/#project/music)收录四首完整作品。[经历页](https://manzuganjiyi.github.io/Portfolio/#about)可打印简历。

## 浏览与部署

鼠标滚轮或触摸滑动可浏览作品，左右方向键和底部标题可以直接换项目。左上角的波纹返回首页，通过作品索引可搜索和切换动效偏好。

浏览和播放使用静态文件。将入口 index.html 和同级目录保持在一起，发布到静态托管服务即可，不需要连接作者的电脑。保留 originals 目录可让两套互动演示正常加载。打开部署版时请使用 HTTP 或 HTTPS 服务，离线查看请使用单独的离线包。外部平台的视频、文章和个人主页仍需联网。

## B 站投稿

网站打开或回到相关页面时检查公开新稿。六支代表作由 `folio/featured.js` 中的 BV 号单独指定。列表默认按发布时间从新到旧展示。新稿不会挤掉代表作，也不会自动改写制作记录。只收录 UID 398586729 的公开投稿。

服务读取[公开投稿订阅](https://rsshub.rssforever.com/bilibili/user/video/398586729)里的原片链接，再向 B 站逐支核实 BV 号、作者、公开状态、标题、封面、时长、日期与六项统计。不使用个人登录信息。站内的播放合计仅对应已收录的公开视频。图文、动态和关注列表不在收录范围。

访问触发同步，正常缓存约 15 分钟。投稿列表顶部显示核对新稿的时间，作品页显示统计时间。订阅有延迟，临时不可用时保留已有列表。订阅只覆盖近期稿件，历史记录来自已核对的发布清单及缓存。若长期无人访问且新稿超出订阅范围，需同空间投稿页核对。离线版保留打包时的数据。

## 维护

保留 `api/bili.js`、`lib/list.js`、`folio/bili.json`、包清单和 `vercel.json` 一起部署。GitHub Pages 调用此作品集的 Vercel 接口。更新手选名单时，先把核实过的投稿数据保存到发布清单，并同步更新静态数据。然后在 `folio/featured.js` 中调整六个 BV 号与可选的标题、短标题和制作说明。配对说明按原片 BV 号计算。
