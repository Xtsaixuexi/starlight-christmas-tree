# 极光圣诞树宣传片

本目录独立于根目录的互动贺卡。竖版 1080 × 1920，25 秒。横版 1920 × 1080，34.25 秒。两版均为 24 fps。

在仓库根目录安装依赖后进入 film 目录。需要 Node.js 20+、Chrome、Python 3.10+ 和支持 WebGL 的环境。脚本默认调用 python 命令。

```sh
npm ci
cd film
python -m pip install numpy scipy imageio-ffmpeg
node portrait.cjs
node wide.cjs
```

以上命令生成静帧预览和封面。接着在同一目录生成视频、合成音乐、检查帧数，成品写入 film/outputs/。

```sh
node portrait.cjs film
node wide.cjs film
node prismrun.cjs film
python codesound.py
python prismscore.py
python mobmusic.py
python export.py
```

- 在 aurora.js 调整雪山、湖面、扫光、玻璃挂球和竖屏字幕。
- 在 starburst.js 调整星海、雪花、爱心和烟花。
- 在 titles.js 调整树形顺序、代码栏和照片展示。moments.png 是四格示例图。
- 在 engine.js 调整粒子树、配色与绘制逻辑。该模块只用于渲染宣传片。
- 字体和相机组件的许可说明见仓库根目录 assets/。实际字体回退取决于操作系统。
