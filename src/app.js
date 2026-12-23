const lines = [
  "// Christmas Eve",
  "const tree = new Pine();",
  "",
  "const light = gift.open();",
  "await light.spiral();",
  "const dust = light.scatter();",
  "await dust.gather();",
  "",
  "tree.formFrom(dust);",
  "",
  "await dust.trace(ribbon);",
  "tree.tip = heart(dust);",
  'write("Merry Christmas");',
];
const rows = lines.map((s, i) => {
  let el = document.createElement("div");
  $("source").append(el);
  el.innerHTML =
    "<small>" +
    String(i + 1).padStart(2, " ") +
    "</small>" +
    s
      .replace(/(const|new|await)/g, "<b>$1</b>")
      .replace(/(".*")/, "<mark>$1</mark>")
      .replace(/(\/\/.*)/, "<i>$1</i>");
  return el;
});
rows.at(-1).className = "last";
const colors = [
  ["#eed1ff", "#9969a7", "#fff4d6", "#bd854b"],
  ["#fff2dc", "#d29790", "#fd9bb9", "#b33364"],
  ["#ffb4ce", "#c14778", "#fff1cc", "#c6854e"],
  ["#f6ddff", "#b18db8", "#ff9bbb", "#b33469"],
  ["#ffdddb", "#d16c82", "#fff5dc", "#ba865c"],
];
const boxes = colors.map(([a, b, c, d], i) => {
  let el = document.createElement("button");
  el.className = "box";
  $("boxes").append(el);
  el.innerHTML = `<svg viewBox="-55 -70 110 125" aria-hidden="true"><defs>
 <linearGradient id="a${i}" x2="80%" y2="100%"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
 <linearGradient id="b${i}"><stop stop-color="${d}"/><stop offset=".4" stop-color="${c}"/><stop offset=".7" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>
 <radialGradient id="sh${i}"><stop stop-color="#1c0018"/><stop offset="1" stop-color="#1c0018" stop-opacity="0"/></radialGradient></defs>
 <ellipse cy="36" rx="63" ry="15" fill="url(#sh${i})"/>
 <g transform="scale(${[0.76, 0.86, 1, 0.78, 0.82][i]} 1)">
 <path fill="url(#a${i})" d="M-40-16 L40-16 40 25 8 39 -40 28Z"/>
 <path fill="#400327" opacity=".31" d="M8-11L40-17V25L8 39Z"/>
 <path fill="url(#b${i})" d="M-22-16L-11-14V35L-22 32ZM21-14H29V30L21 34Z"/>
 <path fill="#47011a" opacity=".35" d="M-40-15L40-16V-8L8 5 -40-5Z"/>
 <path fill="url(#a${i})" d="M-44-28 L44-29 44-14 8 0 -44-11Z"/>
 <path fill="#3f0220" opacity=".22" d="M8-14L44-29V-14L8 0Z"/>
 <path fill="${a}" stroke="#ffebf5" stroke-width=".7" d="M-44-28 L-8-40 44-29 8-14Z"/>
 <path fill="url(#b${i})" d="M-24-23L10-36 21-34 -11-20V-4L-24-7ZM-31-32L-24-35 32-24V-9L22-5V-20Z"/>
 <g fill="none" stroke="url(#b${i})" stroke-width="6"><path d="M0-29C-11-66-43-57-23-39Q-15-32 0-29C26-72 44-48 23-37Q11-30 0-29Z"/><path d="M1-30Q-14-30-28-16 M0-31Q14-30 35-21"/></g>
 <ellipse cy="-32" rx="7" ry="6" fill="url(#b${i})"/></g></svg><span></span>`;
  el.onclick = () => show(i);
  return el;
});
function resize() {
  W = innerWidth;
  H = innerHeight;
  let portrait = W / H <= 1.28;
  ratio = Math.min(devicePixelRatio || 1, 2, 2700 / Math.max(W, H));
  U = portrait ? Math.min(W / 949, H / 1660) : Math.min(H / 1310, W / 1970);
  Y = portrait ? H * 0.575 - 450 * U : H * 0.48 - 432 * U;
  canvas.width = Math.round(W * ratio);
  canvas.height = Math.round(H * ratio);
  [-72, 433, 994, 979].forEach((h, i) => {
    let el = $("h" + (i + 1));
    el.style.top = Y + U * h + "px";
    el.style.fontSize = U + "px";
  });
  const G = portrait ? Math.min(W / 680, U * 1.24) : U;
  boxes.forEach((el, i) => {
    let size = G * [0.87, 1, 1.12, 0.95, 0.9][i];
    el.style.fontSize = size + "px";
    el.style.left = (i - 2) * G * 133 + "px";
    el.style.top = Y + U * 1006 - G * (i - 2) ** 2 * 10 + "px";
  });
  if (!portrait) $("source").style.fontSize = Math.min(W * 0.0114, H * 0.021) + "px";
}
resize();
addEventListener("resize", resize);
function draw(t) {
  if (hueTime >= 0) colorMix = clamp((performance.now() - hueTime) / 520);
  spin = extra + t * 0.162;
  paint(t, spin);
  rows.forEach((r, i) => {
    r.style.opacity = clamp((t - i * 0.36) * 3) * 0.9;
  });
  $("greeting").style.opacity = clamp((t - 3.65) * 0.7);
  $("h1").style.opacity = clamp(t - 3.85) * (0.82 + 0.18 * sin(t * 3));
  $("h2").style.opacity = clamp(t * 0.35);
  $("h3").style.opacity = 0.82 + 0.16 * sin(t * 2);
  $("h4").style.opacity = 0.77 + 0.2 * cos(t * 2);
}
if (film) {
  $("tools").hidden = $("tip").hidden = true;
} else {
  function frame(now) {
    if (now - last > 15) {
      draw(Math.max(0, (now - t0) / 1000));
      last = now;
    }
    requestAnimationFrame(frame);
  }
  $("again").onclick = () => {
    t0 = performance.now();
    extra = 0;
  };
  $("stage").onpointerdown = (e) => {
    if (e.target.closest("button")) return;
    drag = [e.clientX, extra];
    $("stage").setPointerCapture(e.pointerId);
  };
  $("stage").onpointermove = (e) => {
    if (drag) extra = drag[1] + (e.clientX - drag[0]) * 0.009;
  };
  $("stage").onpointerup = $("stage").onpointercancel = () => (drag = null);
  t0 = performance.now();
  requestAnimationFrame(frame);
}
