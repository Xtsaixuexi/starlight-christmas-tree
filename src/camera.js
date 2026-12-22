const view = $("view"),
  guide = $("guide"),
  handButton = $("hand");
let trackerPromise,
  stream,
  running = false,
  session = 0,
  hover = -1,
  xPos = 0.5,
  armed = false,
  lastSeen = 0,
  lastPinch = -2000,
  held = 0;
async function loadHands() {
  const packed = BUNDLED_CAMERA;
  const [model, vision, loader, wasm] = await Promise.all(
    packed.map(async (value) => {
      let raw = Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
      return await new Response(
        new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip")),
      ).arrayBuffer();
    }),
  );
  const url = (data, type = "text/javascript") => URL.createObjectURL(new Blob([data], { type }));
  const { HandLandmarker } = await import(url(vision));
  return HandLandmarker.createFromOptions(
    { wasmLoaderPath: url(loader), wasmBinaryPath: url(wasm, "application/wasm") },
    {
      baseOptions: { modelAssetBuffer: new Uint8Array(model), delegate: "CPU" },
      runningMode: "VIDEO",
      numHands: 1,
      minHandDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
      minHandPresenceConfidence: 0.5,
    },
  );
}
function hoverGift(n) {
  hover = n;
  boxes.forEach((el, i) => el.classList.toggle("chosen", i === n));
}
function stopCamera() {
  ++session;
  running = false;
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  view.srcObject = null;
  view.hidden = guide.hidden = true;
  handButton.classList.remove("active");
  handButton.title = handButton.ariaLabel = "开启手势识别";
  hoverGift(-1);
  armed = false;
  held = 0;
  lastSeen = 0;
}
function gesture(points, now) {
  if (!points) {
    held = 0;
    if (now - lastSeen > 420) {
      hoverGift(-1);
      armed = false;
      held = 0;
      guide.textContent = "请把手掌放在镜头前";
    }
    return;
  }
  let x = 1 - (points[0].x + points[5].x + points[9].x + points[17].x) / 4;
  let prev = xPos;
  xPos = now - lastSeen > 420 ? x : 0.62 * xPos + 0.38 * x;
  if (now - lastSeen < 420 && !card.open) extra += (xPos - prev) * 3.2;
  lastSeen = now;
  const distance = (i, j) =>
    Math.hypot(
      (points[i].x - points[j].x) * (view.videoWidth / view.videoHeight || 1),
      points[i].y - points[j].y,
    );
  const pinch = distance(4, 8) / Math.max(0.025, distance(5, 17));
  let ix = clamp(((xPos - 0.18) / 0.64) * 5, 0, 4.99);
  if (!card.open && (hover < 0 || ix < hover - 0.12 || ix > hover + 1.12))
    hoverGift(Math.floor(ix));
  guide.textContent = card.open
    ? "松开手指，再捏合关闭礼物"
    : "左右移手选礼物 · 拇指和食指捏合打开";
  if (!editor.hidden) {
    armed = false;
    held = 0;
    return;
  }
  if (pinch > 0.58) {
    armed = true;
    held = 0;
  }
  if (pinch > 0.37) held = 0;
  if (armed && pinch < 0.34 && ++held >= 2 && now - lastPinch > 700) {
    lastPinch = now;
    armed = false;
    held = 0;
    if (card.open) card.close();
    else if (hover >= 0) show(hover);
  }
}
handButton.onclick = async () => {
  if (running) {
    stopCamera();
    return;
  }
  running = true;
  const id = ++session;
  handButton.classList.add("active");
  handButton.title = handButton.ariaLabel = "关闭手势识别";
  guide.hidden = false;
  guide.textContent = "请允许摄像头访问，画面仅在本机识别";
  try {
    let media = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false,
    });
    if (id !== session) {
      media.getTracks().forEach((t) => t.stop());
      return;
    }
    stream = media;
    stream.getVideoTracks()[0].onended = () => {
      if (session === id) stopCamera();
    };
    view.srcObject = stream;
    view.hidden = false;
    await view.play();
    if (id !== session) return;
    guide.textContent = "正在启动本地手势识别…";
    const tracker = await (trackerPromise ??= loadHands().catch((e) => {
      trackerPromise = null;
      throw e;
    }));
    let prev = -1;
    function track() {
      if (id !== session) return;
      try {
        const now = performance.now();
        if (view.readyState >= 2 && prev !== view.currentTime) {
          prev = view.currentTime;
          const p = tracker.detectForVideo(view, now).landmarks[0];
          gesture(p, now);
        }
        setTimeout(track, 55);
      } catch (e) {
        stopCamera();
        toast("识别中断，请重新开启手势模式。");
        console.error(e);
      }
    }
    track();
  } catch (e) {
    if (id !== session) return;
    stopCamera();
    console.error(e);
    toast(
      e.name === "NotAllowedError"
        ? "请在浏览器允许摄像头访问，再点手掌图标。"
        : e.name === "NotFoundError"
          ? "未发现摄像头，可以直接点击礼物。"
          : "手势启动失败，请在新版 Chrome 或 Edge 中打开，并检查摄像头。",
    );
  }
};
addEventListener("pagehide", stopCamera);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && running) stopCamera();
});

if (!film) {
  setupPalette();
  setupDesign();
  recover();
}
