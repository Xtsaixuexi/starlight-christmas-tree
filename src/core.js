"use strict";
const film = false,
  $ = (id) => document.getElementById(id);
const original = film ? "" : "<!doctype html>\n" + document.documentElement.outerHTML;
const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
let W,
  H,
  U,
  Y,
  ratio,
  spin = 0,
  extra = 0,
  drag = null,
  t0 = performance.now(),
  last = 0;
