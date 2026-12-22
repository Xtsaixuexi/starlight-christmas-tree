const shades = [
  ["樱花粉", "#ff97c3", [1, 0.25, 0.53], 0],
  ["星云紫", "#bf92ff", [0.54, 0.235, 1], -58],
  ["冰川蓝", "#73d8ff", [0.105, 0.56, 1], -132],
  ["薄荷绿", "#68fbc9", [0.105, 1, 0.55], -191],
  ["香槟金", "#ffce70", [1, 0.585, 0.1], 65],
  ["圣诞红", "#ff5361", [1, 0.058, 0.095], 27],
];
let hue = 0,
  prevHue = 0,
  hueTime = -1,
  colorMix = 1,
  dim = 1;
function illuminate(n, progress = 1) {
  if (!Number.isInteger(n) || !shades[n]) n = 0;
  if (hue !== n) {
    prevHue = hue;
    hue = n;
  }
  colorMix = progress;
  let d = shades[n][3];
  for (let i = 1; i <= 4; i++) $("h" + i).style.filter = "hue-rotate(" + d + "deg)";
  document.documentElement.style.setProperty("--glow", shades[n][1]);
  if (!gl) canvas.style.filter = "hue-rotate(" + d + "deg)";
}
function setupPalette() {
  const panel = $("swatches"),
    toggle = $("palette");
  let cache = "noel:color:" + key;
  try {
    illuminate(Number(localStorage.getItem(cache) ?? unpacked.hue ?? 0));
  } catch {
    illuminate(unpacked.hue ?? 0);
  }
  function update() {
    toggle.title = toggle.ariaLabel = "切换树色 · " + shades[hue][0];
    Array.from(panel.children).forEach((button, i) =>
      button.setAttribute("aria-pressed", String(i === hue)),
    );
  }
  function popup(on) {
    if (on) {
      $("catalog").hidden = true;
      $("styles").setAttribute("aria-expanded", "false");
    }
    panel.hidden = !on;
    toggle.setAttribute("aria-expanded", String(on));
  }
  shades.forEach(([title, color], n) => {
    let b = document.createElement("button");
    b.title = b.ariaLabel = title;
    b.style.setProperty("--swatch", color);
    b.onclick = () => {
      natural = false;
      illuminate(n, 0);
      hueTime = performance.now();
      update();
      keepDesign();
      try {
        localStorage.setItem(cache, String(hue));
      } catch {}
    };
    panel.append(b);
  });
  update();
  toggle.onclick = () => popup(panel.hidden);
  document.addEventListener("pointerdown", (e) => {
    if (!panel.contains(e.target) && !toggle.contains(e.target)) popup(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") popup(false);
  });
}
