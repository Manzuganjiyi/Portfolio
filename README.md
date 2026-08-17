# 任颢天 · 个人作品展示

内容创作 · 心理洞察 · 文字表达。聚焦青少年心理与成人初显期的内容表达。

求职意向：编辑 / 内容运营实习

## 在线地址（GitHub Pages，永久）

**https://manzuganjiyi.github.io/Portfolio/**

## 本地预览

```bash
# 直接用浏览器打开 index.html 即可；或起一个本地静态服务器：
python -m http.server 8000
# 然后访问 http://localhost:8000
```

## 部署说明

- 网站为纯静态文件（`index.html` + `assets/` 图片），由 GitHub Pages 从 `main` 分支根目录构建。
- 两个视频（共约 309MB）**托管在 GitHub Releases**（`media-v1` 标签），通过 `https://github.com/Manzuganjiyi/Portfolio/releases/download/media-v1/media*.mp4` 引用。原因：GitHub Pages 不服务 Git LFS 里的视频二进制（只会得到几字节的指针文件），而 Release 资产可公开流式播放，且与仓库同生命周期、稳定可用。
- `assets/*.mp4` 走 Git LFS 仅用于本地仓库存档，线上播放不依赖它们。

## 目录结构

```
index.html        # 网站入口
assets/           # 图片（png/jpg/svg）；*.mp4 走 LFS 仅本地存档
  image17.png     # 视频1 海报
  image45.png     # 视频2 海报
build_site.py     # 站点生成脚本
```

## 修改后更新

```bash
python build_site.py && cp portfolio.html index.html
git add index.html build_site.py README.md
git commit -m "更新内容"
git push
```
