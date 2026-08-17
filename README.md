# 任颢天 · 个人作品展示

内容创作 · 心理洞察 · 文字表达。聚焦青少年心理与成人初显期的内容表达。

求职意向：编辑 / 内容运营实习

## 本地预览

```bash
# 直接用浏览器打开 index.html 即可；或起一个本地静态服务器：
python -m http.server 8000
# 然后访问 http://localhost:8000
```

## 部署（GitHub Pages）

本仓库已配好 Git LFS 处理 `assets/*.mp4`（视频），其余为静态文件。

推送到 GitHub 后，在仓库 **Settings → Pages** 选择 `main` 分支、`/ (root)` 目录，保存即可获得 `https://<用户名>.github.io/<仓库名>/` 永久地址。

> 注意：GitHub 免费账户的 LFS 带宽为 1GB/月。两个视频共约 309MB，适合作品集这类低频访问场景；若担心带宽，可把视频改为外链（B 站 / 对象存储）后在 `index.html` 中替换 `assets/media*.mp4` 路径。

## 目录结构

```
index.html        # 网站入口
assets/           # 图片与视频（*.mp4 走 LFS）
  media1.mp4      # 《二十而已，我正要长大》成人初显期科普视频
  media2.mp4      # 笔搭子产品演示
```
