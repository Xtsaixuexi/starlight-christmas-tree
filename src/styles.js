const designKey = "noel:design:" + key;
function keepDesign() {
  try {
    localStorage.setItem(designKey, JSON.stringify({ design, natural }));
  } catch {}
  markDesign();
}
function recolorBoxes() {
  const palette = natural
    ? models[design][2].split(" ")
    : [shades[hue][1].slice(1), "fff7dc", shades[hue][1].slice(1), "fff3ed"];
  const col = (s) => "#" + s;
  function tone(s, f) {
    return col(
      parseColor(s)
        .map((v) =>
          Math.floor((f < 0 ? v * (1 + f) : v + (1 - v) * f) * 255)
            .toString(16)
            .padStart(2, "0"),
        )
        .join(""),
    );
  }
  boxes.forEach((box, i) => {
    let paper = palette[[1, 0, 3, 1, 0][i]],
      bow = palette[[0, 2, 2, 3, 2][i]];
    if (design === 3 && natural) {
      paper = ["137753", "e41232", "cc0e22", "178656", "fff3ce"][i];
      bow = i === 4 ? "d01424" : "ffb43d";
    }
    let colors = [tone(paper, 0.58), tone(paper, -0.27), tone(bow, -0.48), tone(bow, 0.53)];
    let stops = box.querySelectorAll("linearGradient stop");
    [0, 1, 2, 3, 3, 2].forEach((v, j) => stops[j].setAttribute("stop-color", colors[v]));
    const paths = box.querySelectorAll("svg path");
    paths[6].setAttribute("fill", colors[0]);
  });
}
function markDesign() {
  document
    .querySelectorAll("#catalog button[data-idx]")
    .forEach((b, i) => b.setAttribute("aria-pressed", String(i === design)));
  document
    .querySelectorAll("#swatches button")
    .forEach((b, i) => b.setAttribute("aria-pressed", String(i === hue && !natural)));
  $("styles").title = "圣诞树造型 · " + models[design][0];
  $("palette").title = $("palette").ariaLabel =
    "切换树色 · " + (natural ? "原配色" : shades[hue][0]);
  recolorBoxes();
}
function setupDesign() {
  const pane = $("catalog"),
    toggle = $("styles");
  let pref = unpacked;
  try {
    pref = JSON.parse(localStorage.getItem(designKey)) || pref;
  } catch {}
  design = Number.isInteger(pref.design) && models[pref.design] ? pref.design : 0;
  natural = pref.natural ?? hue === 0;
  if (natural) illuminate(models[design][3]);
  pane.innerHTML = "<div>选择造型 <small>水滴图标可另选颜色</small></div>";
  models.forEach(([name, sub, colors, swatch, icon], i) => {
    const b = document.createElement("button"),
      stops = colors.split(" ");
    b.setAttribute("data-idx", i);
    b.style.setProperty("--shade", "#" + stops[0]);
    b.innerHTML =
      "<span>" +
      icon +
      "</span>" +
      name +
      "<i>" +
      stops.map((v) => '<em style="background:#' + v + '"></em>').join("") +
      "</i>";
    b.onclick = () => {
      design = i;
      natural = true;
      illuminate(swatch);
      hueTime = -1;
      keepDesign();
      pane.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      if (performance.now() - t0 < 5200) t0 = performance.now() - 5200;
    };
    pane.append(b);
  });
  toggle.onclick = () => {
    $("swatches").hidden = true;
    $("palette").setAttribute("aria-expanded", "false");
    pane.hidden = !pane.hidden;
    toggle.setAttribute("aria-expanded", String(!pane.hidden));
  };
  document.addEventListener("pointerdown", (e) => {
    if (!pane.contains(e.target) && !toggle.contains(e.target)) {
      pane.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      pane.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
    }
  });
  markDesign();
}
