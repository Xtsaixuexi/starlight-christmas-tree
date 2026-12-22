// Eight trees, each with an independent palette and geometry
const models = [
  ["樱花心语", "Rosy Heart", "ff79a6 fff1fc f2bc71 f55896", 0, "✧"],
  ["极光丝绸", "Aurora Silk", "13eac1 5983ff bb4aff d4fff3", 2, "✦"],
  ["冰晶雪松", "Crystal Snow", "64bcff f8ffff 94ebff 508dff", 2, "❄"],
  ["红金冷杉", "Classic Noel", "16b76c 8fdb72 ffbc30 f91131", 3, "★"],
  ["月下星河", "Moonlit Waltz", "5467fb 9d66ff ffbb46 fff0a9", 1, "☾"],
  ["拐杖糖", "Candy Cane", "ff1335 fff9ed ff6184 60ffcd", 5, "♡"],
  ["香槟珍珠", "Champagne Pearls", "df8030 ffe4a5 fffbf1 e49b83", 4, "♢"],
  ["彩虹泡泡", "Prism Pop", "ff5382 ffe27e 28e8e6 b277ff", 1, "◉"],
];
const rainbow = ["ff2254", "ff8441", "ffdd45", "5aff87", "26f4ff", "3274ff", "ad50ff", "ff48c5"];
let design = 0,
  natural = true,
  particles,
  ornaments = [],
  shaderRig,
  originalPaint = paint,
  live = -1,
  styleSince = 0;
const parseColor = (s) => [0, 2, 4].map((j) => parseInt(s.slice(j, j + 2), 16) / 255);
const tones = models.map((v) => v[2].split(" ").map(parseColor)),
  prism = rainbow.map(parseColor);
function mixTone(a, b, v) {
  return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v];
}
function spectrum(k) {
  let n = (k + 80) % 8,
    i = Math.floor(n);
  return mixTone(prism[i], prism[(i + 1) % 8], n - i);
}
const decor = document.createElement("canvas");
decor.style.cssText =
  "position:absolute;inset:0;height:100%;width:100%;pointer-events:none;z-index:-1";
canvas.after(decor);
const dc = decor.getContext("2d");
function geometry(m) {
  let a = [],
    pal = tones[m],
    pi = Math.PI;
  seed = 830 + m * 111;
  ornaments = [];
  const point = (x, y, z, w, c, b = 1, kind = 0) =>
    a.push(x, y, z, w, c[0], c[1], c[2], b, rand() * tau, kind);
  const ring = (ang, y, r, w, c, b = 1, kind = 0) =>
    point(sin(ang) * r, y, cos(ang) * r, w, c, b, kind);
  const orb = (ang, y, r, radius, c, mode = "ball") => ornaments.push([ang, y, r, radius, c, mode]);
  const spark = (ang, y, r, w, c) => {
    ring(ang, y, r, w, c, 1.15, 1);
    ring(ang, y, r, w * 1.3, c, 0.24);
  };
  const warm = [1, 0.62, 0.18],
    cream = [1, 0.91, 0.68];
  function garland(turns, bright) {
    bunch(4600, (i) => {
      let v = i / 4600,
        h = 34 + 830 * v,
        t = 1.2 - v * tau * turns,
        r = 45 + h * 0.411;
      let y = h + 8 * sin(7 * t);
      ring(t, y, r, 2.5, bright, 0.7);
      if (i % 17 === 0) {
        ring(t, y, r, 8, cream, 2);
        ring(t, y, r, 31, bright, 0.52);
      }
      if (i % 79 === 0) spark(t, y, r, 32, cream);
    });
  }
  if (m === 1) {
    // Translucent pleated veils
    for (let band = 0; band < 3; band++) {
      for (let i = 0; i < 1120; i++) {
        let u = i / 1119,
          y = 880 * u,
          ang = u * 9.6 + (band * tau) / 3;
        let r = (19 + u * 362) * (1 + 0.08 * sin(23 * u + band * 2));
        let base = mixTone(pal[0], pal[2], 0.5 + 0.48 * sin(u * 7 + band * 2));
        for (let j = 0; j < 44; j++) {
          let v = j / 43,
            ang2 = ang + v * 2.05 + 0.14 * sin(13 * u + v * 9);
          let wave = sin(v * 7 + u * 12 + band * 2);
          let h = y + u * (39 * wave + 22 * cos(3 * v)) + normal() * 2;
          let c = mixTone(base, pal[1], v * 0.55);
          let k = j == 0 || j == 43;
          ring(
            ang2,
            h,
            r * (0.93 + 0.11 * wave + 0.055 * sin(v * 22 + u * 7)),
            k ? 6 : 5.85,
            c,
            k ? 1.32 : 0.158 + 0.23 * Math.cos(v * 7) ** 8,
          );
        }
        if (i % 6 === 0) ring(ang, y, r, 19, base, 0.08);
      }
    }
    bunch(11700, (i) => {
      let u = rand(),
        t = u * 9.6 + ((i % 3) * tau) / 3 + rand() * 2.08,
        r = (20 + 366 * u) * (1 + 0.27 * normal()),
        y = u * 874 + normal() * 40;
      if (i % 130 == 0) spark(t, y, r, 36, pal[3]);
      else ring(t, y, r, 1.5 + rand() * 4, pal[i % 4], 0.7);
    });
  } else if (m === 2 || m === 3) {
    const snow = m === 2;
    const tiers = snow ? 10 : 8;
    for (let k = 0; k < tiers; k++) {
      let u = (k + 1) / tiers,
        len = 42 + u * (snow ? 347 : 359),
        end = u * 897;
      const arms = 12 + Math.round(u * 29);
      for (let j = 0; j < arms; j++) {
        const ang = (tau * j) / arms + 1.4 * k + rand() * 0.14;
        const tip = len * (0.85 + 0.18 * rand()),
          rise = rand() * 34;
        let hue0 = mixTone(pal[0], pal[1], rand() * 0.35);
        for (let s = 0; s < 47; s++) {
          let v = s / 46,
            base = tip * v,
            drop = end - (1 - v) ** 1.45 * (108 + u * 112) - rise * v;
          let bright = 0.16 + 0.66 * v,
            wide = (1 - v) * (0.11 * tip) + 5;
          for (let f of [-1, 1]) {
            let length = wide * (0.54 + 0.7 * rand());
            for (let i = 0; i < 7; i++) {
              let p = i / 7,
                bias = p * length * f;
              let rr = base + (p - 0.1) * length * 0.91 + normal() * 6,
                yy = drop - p * length * 0.63 + normal() * 10;
              let x = sin(ang) * rr + cos(ang) * bias,
                z = cos(ang) * rr - sin(ang) * bias;
              let c = snow ? mixTone(hue0, pal[1], p * p * 0.95) : hue0;
              point(x, yy, z, 2.56 + rand() * 3.8, c, bright * (snow ? 0.71 : 0.66));
              if (i === 6 && s % 7 === 0) point(x, yy, z, 6, c, 0.64);
            }
          }
        }
        if (j % 3 === 0) spark(ang, end - rise, tip, 24 + rand() * 22, snow ? pal[2] : cream);
      }
      for (let j = 0; j < 2 + k; j++) {
        let h = end - 38 - 24 * rand();
        orb(
          (tau * j) / (2 + k) + k * 1.84,
          h,
          len * 0.85,
          11 + rand() * 13 + u * 8,
          snow
            ? ["e8fdff", "87ddff", "b3ceff"][j % 3]
            : ["ee0c25", "ffd05d", "c0072e", "ed9f30"][(j + k) % 4],
          snow ? (j % 2 ? "flake" : "ball") : "ball",
        );
      }
    }
    if (!snow) {
      garland(5, warm);
      bunch(450, (i) => {
        let v = rand(),
          r = 40 + 345 * v,
          t = i * 2.39;
        ring(t, 47 + 829 * v, r, 6, warm, 1.6);
        ring(t, 47 + 829 * v, r, 18, warm, 0.32);
      });
    } else
      bunch(820, (i) => {
        let t = rand() * tau,
          u = rand();
        ring(t, u * 905, (u * 377 + 37) * (0.77 + rand() * 0.35), rand() * 9 + 2, pal[1], 1.07);
      });
  } else if (m === 4) {
    // Tapered elliptical orbits and suspended stars
    for (let i = 0; i < 8; i++) {
      let y = 60 + i * 113,
        r = 56 + i * 45;
      for (let j = 0; j < 3400; j++) {
        let t = (j / 3400) * tau;
        let y0 = y + sin(t + i * 0.82) * r * 0.17 + 9 * sin(3 * t);
        let c = pal[j % 6 ? 2 : 3];
        ring(t, y0 + normal() * 3, r + normal() * 3, 2.94, c, 0.78);
        if (j % 3 === 0)
          ring(t, y0 + normal() * 13, r + 0.8 + normal() * 18, 2 + rand() * 3, c, 0.42);
        if (j % 4 === 0) ring(t, y0 + 8, r, 11, warm, 0.034);
        if (j % 270 === 0) spark(t, y0, r, 47, pal[3]);
        if (j % (i < 4 ? 850 : 425) === 0) {
          let l = 24 + 38 * rand();
          for (let h = 0; h < l; h++) ring(t, y0 + h, r, 1.45, cream, 0.88);
          orb(t, y0 + l, r, 9 + rand() * 10, "ffdc68", "star");
        }
      }
    }
    bunch(38900, (i) => {
      let v = Math.sqrt(rand()),
        t = rand() * tau,
        r = (v * 358 + 8) * Math.sqrt(rand()),
        c = mixTone(pal[0], pal[1], rand());
      ring(t, 896 * v, r, rand() * 4 + 2.1, c, 0.44 + rand() * 0.59);
      if (i % 71 === 0) ring(t, 896 * v, r, 26, c, 0.09);
      if (i % 201 === 0) spark(t, v * 896, r, 31, pal[1]);
    });
  } else if (m === 5) {
    // Twin peppermint helices
    for (let i = 0; i < 2400; i++) {
      let u = i / 2400,
        y = u * 861 + 18,
        t = 16.4 * u;
      for (let s = 0; s < 2; s++) {
        let ang = t + s * pi,
          r = 16 + u * 357;
        for (let j = 0; j < 31; j++) {
          let p = j / 31,
            tube = 9 + u * 36,
            curve = tau * p;
          let d = cos(curve) * tube,
            h = y + sin(curve) * tube;
          let stripe = (u * 27 + p * 0.82) % 1;
          let c = pal[stripe < 0.44 ? 0 : stripe > 0.8 && stripe < 0.86 ? 2 : 1];
          ring(ang, h, r + d, 4.1 + rand() * 3.1, c, stripe < 0.44 ? 1.08 : 0.49);
          if (j === 3 && i % 2 === 0) ring(ang, h, r + d, 9, cream, 0.24);
        }
        if (i % 30 === 0) spark(ang, y, r + 19, 28, pal[1]);
      }
    }
    bunch(19800, (i) => {
      let v = Math.sqrt(rand()),
        r = v * 332 * Math.sqrt(rand()),
        t = rand() * tau;
      ring(t, v * 884, r, 1 + rand() * 4, i % 4 ? pal[2] : pal[3], 0.62);
    });
    bunch(115, (i) => {
      let u = (i + 0.5) / 115;
      orb(
        i * 2.4,
        44 + u * 813,
        18 + u * 340,
        6 + rand() * 20,
        ["ff2443", "faebd3", "43debb"][i % 3],
      );
    });
  } else if (m === 6) {
    for (let j = 0; j < 7; j++) {
      let y = 27 + 125 * j,
        r = 22 + j * 51;
      let count = 14 + j * 5;
      for (let k = 0; k < count; k++) {
        let ang = (tau * k) / count + j * 1.6;
        let end = 101 + 32 * cos(5 * ang);
        for (let i = 0; i < 146; i++) {
          let p = i / 145,
            h = y + end * p,
            rr = r + 49 * p * p;
          ring(ang, h, rr, 2.68, pal[0], 1.23);
          if (i % 14 === 0) ring(ang, h, rr, 5.6, pal[1], 1.25);
          if (i % 28 === 0) ring(ang, h, rr, 13, pal[1], 0.12);
        }
        orb(ang, y + end, r + 49, 5 + 4 * (k % 2), "fff4de");
        if (k % 4 === 0) spark(ang, y + end, r + 49, 25, pal[2]);
      }
      for (let k = 0; k < 3600; k++) {
        let t = (tau * k) / 3600,
          h = y + (101 + 32 * cos(5 * t)),
          rr = r + 49;
        ring(t, h, rr, 2.8, pal[1], 0.57);
        if (k % 3 === 0) ring(t, h + normal() * 10, rr + normal() * 18, 6, pal[3], 0.19);
        if (k % 39 === 0) ring(t, h + 11, rr, 8, pal[2], 1.6);
      }
    }
    bunch(25700, (i) => {
      let v = rand(),
        r = v * 320 * Math.sqrt(rand());
      ring(rand() * tau, v * 893, r, 2.3 + rand() * 4, pal[i % 4], 0.55);
    });
  } else if (m === 7) {
    for (let i = 0; i < 349; i++) {
      let v = Math.sqrt((i + 0.5) / 349),
        t = i * 2.39996,
        r = 20 + v * 351,
        rd = 7 + rand() * 27;
      let c = spectrum(v * 7.7 + sin(3 * t) * 0.61);
      orb(
        t,
        v * 857 + 17,
        r,
        rd,
        c
          .map((k) =>
            Math.floor(255 * k)
              .toString(16)
              .padStart(2, "0"),
          )
          .join(""),
        "bubble",
      );
    }
    bunch(32900, (i) => {
      let v = Math.sqrt(rand()),
        t = rand() * tau,
        r = (v * 362 + 17) * (0.71 + 0.32 * rand());
      let c = spectrum(v * 7.7 + sin(3 * t) * 0.61);
      ring(t, v * 881, r, 2 + rand() * 4, c, 0.73);
      if (i % 251 === 0) spark(t, v * 881, r, 43, c);
    });
    bunch(8400, (i) => {
      let v = i / 8400,
        t = v * 25.3,
        r = 44 + v * 378;
      ring(t, v * 880 + normal() * 6, r, 3.6, spectrum(v * 7.7), 0.84);
    });
  }
  let max = a.length,
    divisor = [0, 11, 14, 12, 8, 13, 8, 6][m];
  for (let i = 0; i < max; i += divisor * 10) {
    if (a[i + 3] > 9) continue;
    a.push(
      a[i],
      a[i + 1],
      a[i + 2],
      a[i + 3] * 5.5,
      a[i + 4] ** 1.45,
      a[i + 5] ** 1.45,
      a[i + 6] ** 1.45,
      0.25 * a[i + 7],
      a[i + 8],
      0,
    );
  }
  bunch(19700, (i) => {
    let t = rand() * tau,
      r = i % 4 ? rand() ** 1.22 * 926 : [326, 448, 609][i % 3] + normal() * 13;
    ring(
      t,
      998 + normal() * 11,
      r,
      1.3 + rand() * 3.3,
      pal[i % 4],
      (0.18 + rand() * 0.68) * (1 - r / 1010),
      3,
    );
  });
  bunch(1260, (i) =>
    point(
      rand(),
      rand(),
      rand(),
      i % 13 === 0 ? 11 + rand() * 8 : 1.1 + rand() * 4,
      pal[(i + 1) % 4],
      0.25 + rand() * 0.83,
      4,
    ),
  );
  particles = new Float32Array(a);
}
