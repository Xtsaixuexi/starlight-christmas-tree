# 星光圣诞树 · Starlight Christmas Tree

用一个 HTML 文件送出一棵会发光的圣诞树。选好造型，把照片和祝福放进树下的五个礼物盒，再发给喜欢的人。

**[直接下载可运行的 HTML](https://raw.githubusercontent.com/Xtsaixuexi/starlight-christmas-tree/main/index.html)** · **[下载项目 ZIP](https://github.com/Xtsaixuexi/starlight-christmas-tree/archive/refs/heads/main.zip)**

如果浏览器显示代码，使用“另存为”保存为 `index.html`，或下载 ZIP 解压后打开根目录的 `index.html`。建议使用新版 Chrome 或 Edge。

![八款星光圣诞树](docs/preview.jpg)

## 极光版 · v1.1.0

[下载离线贺卡和两条宣传片](https://github.com/Xtsaixuexi/starlight-christmas-tree/releases/tag/v1.1.0) · [竖屏封面](docs/aurora.jpg) · [动画和配乐源码](film/)

手机版支持填写收件人和祝福。动画宣传片加入极光湖面、星尘转场和玻璃挂球。视频中的雪山场景和字幕为宣传片专用，互动网页使用原版星空背景。

## 三步做一份礼物

先点 **To 亲爱的你**，写下名字和祝福，点「写在树上」。

1. **挑一棵树**　点右上角的树形图标选择八款造型之一，点水滴图标选择六种灯色。拖动可旋转，音符图标控制音乐。
2. **装入礼物**　点树下的盒子，再点「装入礼物」，替换名字和留言，选择照片或其他文件并保存。五份礼物共用 20 MiB 附件额度。
3. **导出分享**　点右上角的下载图标。用浏览器打开新下载的「送给你的圣诞树.html」确认效果，再把这个文件发给对方。

**保存和导出有区别。** 保存使用当前浏览器的本地存储，换浏览器、移动文件或清除缓存后可能看不到之前的修改。分享和备份请用导出。导出的 HTML 包含所有留言和附件，任何拿到文件的人都能读取，请勿将私人版本提交到公开仓库。

## 手势模式

点手掌图标并允许使用摄像头。张开手掌，左右移手选择礼物。拇指与食指捏合打开，松开再捏合即可收起。再次点手掌图标关闭。摄像头默认关闭，手部识别在本机进行。也可以全程使用触屏或鼠标。

摄像头需要浏览器权限及受信任的环境。如果本地文件被浏览器限制，请用 HTTPS 或在项目根目录执行 `python -m http.server 8000 --bind 127.0.0.1`，再打开 [localhost](http://localhost:8000/)。部分手机内置预览器禁用脚本或下载，请换用系统浏览器。不同设备支持的媒体解码格式可能不同。

## 源码与构建

已包含离线成品 `index.html`，无需安装依赖即可使用。开发时修改 `src/` 中的文件，重新构建会覆盖根目录成品。

| 文件 | 用途 |
| --- | --- |
| `src/template.html`、`style.css` | 页面、按钮、贺词和自适应布局 |
| `src/geometry.js`、`renderer.js`、`lights.js` | 粒子几何、着色器、特效、树顶装饰 |
| `src/colors.js`、`styles.js` | 灯色、造型及礼物配色 |
| `src/app.js`、`core.js` | 动画、礼物图形和交互 |
| `src/gifts.js`、`storage.js` | 默认留言、附件、本地保存和分享 |
| `src/greeting.js` | 编辑收件人和祝福，用文本方式安全显示 |
| `src/camera.js`、`music.js` | 手势识别与 Web Audio 八音盒 |

使用 Node.js 20 或更高版本。首次安装依赖需要网络。

```sh
npm ci
npm run build
npx playwright install chromium
npm test
```

如已安装 Chrome，PowerShell 可用 `$env:TREE_BROWSER="chrome"; npm test` 直接测试。测试覆盖树形切换、配色、音乐、旋转、附件、保存、导出和模拟手势，不调用物理摄像头。宣传片中的代码是为画面精简的片段，完整实现见 `src/`。

## English

Open **index.html** in a recent desktop or mobile browser. Tap the name below Merry Christmas to personalize the greeting. Pick a tree and a light color, click a gift, and choose **装入礼物** to add photos and a message. Press **保存礼物** to save locally. Use the download arrow to export a self-contained HTML file you can share. The five boxes share a 20 MiB attachment limit.

Camera access is optional. Enable the hand icon, move your open hand sideways to select a gift, then pinch your thumb and index finger to open it. Release and pinch again to close. Hand tracking runs on your device. Treat exported files as private, since all embedded content can be read by anyone who receives them.

## 第三方资源

- [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision) 和 [Hand Landmarker 模型](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task)，Google LLC，见 [Apache 2.0](assets/Apache-2.0.txt)。
- [Great Vibes](https://fontsource.org/fonts/great-vibes)，Great Vibes Pro Project Authors，见 [SIL OFL 1.1](assets/OFL.txt)。
- 配乐由 Web Audio 在浏览器内合成。
