function initRig() {
  const g = gl,
    pg = g.createProgram();
  function shader(type, text) {
    let s = g.createShader(type);
    g.shaderSource(s, text);
    g.compileShader(s);
    if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s));
    g.attachShader(pg, s);
  }
  shader(
    g.VERTEX_SHADER,
    `
 precision highp float;
 attribute vec4 pos,col; attribute vec2 opt;
 uniform vec4 frame,clock;
 uniform vec3 ink;
 varying vec3 rgb;varying float ray;
 void main(){
 float t=clock.x,k=opt.y,a=k==3.?t*.036:clock.y;
 float x=pos.x*cos(a)+pos.z*sin(a),z=pos.z*cos(a)-pos.x*sin(a);
 float y=pos.y+z*.119,s=pos.w,b=col.w;
 vec3 c=col.xyz;
 float tw=.5+.5*sin((1.56+mod(opt.x*13.,2.7))*t+opt.x*31.);
 ray=0.;
 if(k<3.){
  float p=smoothstep(0.,1.3,t-(1.-pos.y/900.)*2.8-opt.x*.081);
  x+=(1.-p)*sin(opt.x*41.+t)*472.;
  y+=(1.-p)*cos(opt.x*59.+t)*218.;
  float f=clamp(z/(pos.y*.41+35.),-1.,1.);
  b*=p*(.45+.74*tw)*(.25+.78*smoothstep(-.87,.82,f));
  s*=.95+.16*f;
  if(k==1.){ray=1.;b*=2.25*tw*tw;s*=.47+.66*tw;}
 }else if(k==3.){
  b*=.38+.62*tw;
 }else{
  x=mod(pos.x*frame.x+18.*sin(opt.x+t*.55)+t*4.,frame.x)-frame.x*.5;
  y=mod(pos.y*frame.y+t*(16.+pos.z*48.),frame.y)-frame.z;
  b*=(.28+.67*tw)*(s>8.?.17:1.);c=mix(c,vec3(1.),.72);
 }
 gl_Position=vec4(2.*x/frame.x,1.-2.*(y+frame.z)/frame.y,0.,1.);
 float px=s*frame.w;gl_PointSize=max(1.15,px);
 float l=max(c.r,max(c.g,c.b));
 vec3 custom=mix(ink,vec3(1.),min(c.r,min(c.g,c.b))*.9);
 rgb=mix(c,custom*l,clock.z)*b*clock.w*min(1.,px/1.15);
 }`,
  );
  shader(
    g.FRAGMENT_SHADER,
    `precision mediump float;
 varying vec3 rgb;varying float ray;
 void main(){vec2 p=abs(gl_PointCoord*2.-1.);float q=dot(p,p);
 float f=max(0.,exp(-q*4.8)-.008);
 if(ray>.5)f=exp(-q*83.)+exp(-q*4.)*.12+exp(-min(p.x,p.y)*53.-q*3.);
 gl_FragColor=vec4(rgb*f,max(rgb.r,max(rgb.g,rgb.b))*f*.54);}`,
  );
  g.linkProgram(pg);
  if (!g.getProgramParameter(pg, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(pg));
  let v = g.createBuffer(),
    [fr, cl, col] = ["frame", "clock", "ink"].map((k) => g.getUniformLocation(pg, k));
  const org = g.getParameter(g.CURRENT_PROGRAM),
    old = g.getParameter(g.ARRAY_BUFFER_BINDING);
  function bind(program, buffer, names, sizes, stride) {
    g.useProgram(program);
    g.bindBuffer(g.ARRAY_BUFFER, buffer);
    let offset = 0;
    names.forEach((s, i) => {
      let a = g.getAttribLocation(program, s);
      g.enableVertexAttribArray(a);
      g.vertexAttribPointer(a, sizes[i], g.FLOAT, false, stride, offset);
      offset += sizes[i] * 4;
    });
  }
  let last = null;
  return (t, a) => {
    bind(pg, v, ["pos", "col", "opt"], [4, 4, 2], 40);
    if (last !== particles) {
      g.bufferData(g.ARRAY_BUFFER, particles, g.STATIC_DRAW);
      last = particles;
    }
    g.viewport(0, 0, canvas.width, canvas.height);
    g.clear(g.COLOR_BUFFER_BIT);
    g.uniform4f(fr, W / U, H / U, Y / U, U * ratio);
    g.uniform4f(cl, t, a, natural ? 0 : 1, dim);
    g.uniform3fv(col, shades[hue][2]);
    g.drawArrays(g.POINTS, 0, particles.length / 10);
    bind(org, old, ["pos", "style", "info"], [3, 3, 3], 36);
  };
}
function dotCircle(c, x, y, r, f) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = f;
  c.fill();
}
function star(c, x, y, r, col, n = 5, z = 0.42) {
  c.beginPath();
  for (let i = 0; i < 2 * n; i++) {
    let t = (tau * i) / (2 * n),
      k = i % 2 ? r * z : r;
    c.lineTo(x + k * sin(t), y - k * cos(t));
  }
  c.closePath();
  c.fillStyle = col;
  c.fill();
}
function ice(c, r, col) {
  c.strokeStyle = col;
  c.lineCap = "round";
  c.lineWidth = r * 0.064;
  for (let j = 0; j < 6; j++) {
    c.rotate(tau / 6);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, -r);
    for (let p of [0.32, 0.63])
      for (let s of [-1, 1]) {
        c.moveTo(0, -r * p);
        c.lineTo(s * r * 0.205, -r * (p + 0.18));
      }
    c.stroke();
    dotCircle(c, 0, -r, r * 0.06, col);
  }
}
const sprites = new Map();
function globe(c, x, y, r, s, bubble) {
  let k = s + bubble,
    el = sprites.get(k);
  if (!el) {
    el = document.createElement("canvas");
    el.width = el.height = 128;
    let q = el.getContext("2d");
    q.translate(64, 64);
    let g = q.createRadialGradient(-17, -24, 2, 0, 0, 56);
    if (bubble) {
      g.addColorStop(0, "#0b093363");
      g.addColorStop(0.59, "#" + s + "36");
      g.addColorStop(0.84, "#" + s + "ca");
      g.addColorStop(0.96, "#fff7f5cc");
      g.addColorStop(1, "#" + s);
    } else {
      g.addColorStop(0, "#fffbee");
      g.addColorStop(0.11, "#" + s);
      g.addColorStop(0.27, "#" + s);
      g.addColorStop(0.69, "#" + s);
      g.addColorStop(1, "#24102f");
    }
    dotCircle(q, 0, 0, 56, g);
    let l = q.createLinearGradient(0, -54, 0, 54);
    l.addColorStop(0, "#fffcfa97");
    l.addColorStop(0.31, "#fff8ff03");
    l.addColorStop(0.74, "#1b061d7b");
    l.addColorStop(1, "#ffdb9585");
    dotCircle(q, 0, 0, 56, l);
    q.lineWidth = 6;
    q.strokeStyle = "#ffffffc0";
    q.beginPath();
    q.arc(0, 1, 43, 3.63, 4.55);
    q.stroke();
    q.lineWidth = 3;
    q.beginPath();
    q.arc(0, 2, 45, 0.7, 1.39);
    q.stroke();
    dotCircle(q, -19, -24, 6, "#fffde8");
    dotCircle(q, -9, -30, 2, "#fff");
    sprites.set(k, el);
  }
  c.drawImage(el, x - r * 1.15, y - r * 1.15, r * 2.3, r * 2.3);
}
function topArt(t, m, gloss) {
  const c = dc;
  c.save();
  c.translate(0, -60 + 3 * sin(t * 1.8));
  c.scale(1 + 0.038 * sin(t * 3), 1 + 0.038 * sin(t * 3));
  c.shadowColor = gloss;
  c.shadowBlur = U * ratio * 27;
  const satin = c.createLinearGradient(-51, -38, 43, 52);
  ["#fff4c1", "#df8619", "#fff7c0", "#e89521", "#fff0b4"].forEach((v, i) =>
    satin.addColorStop(i / 4, v),
  );
  if (m === 1) {
    c.rotate(0.23 * sin(t));
    star(c, 0, 0, 86, "#8bfff6", 8, 0.23);
    star(c, 0, 0, 56, "#fff", 4, 0.27);
    c.rotate(t * 0.5);
    for (let i = 0; i < 12; i++) {
      c.rotate(tau / 12);
      dotCircle(c, 0, 66, 2.24, "#e9fbff");
    }
  } else if (m === 2) {
    c.rotate(t * 0.13);
    ice(c, 72, "#e2faff");
    star(c, 0, 0, 20, "#fff", 6, 0.65);
  } else if (m === 3) {
    star(c, 0, 0, 78, satin);
    c.shadowBlur = 0;
    star(c, 0, 0, 58, "#ffdda2");
    for (let i = 0; i < 5; i++) {
      c.rotate(tau / 5);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -73);
      c.lineTo(18, -25);
      c.fillStyle = "#b4550b9a";
      c.fill();
    }
  } else if (m === 4) {
    c.rotate(-0.41);
    c.beginPath();
    c.arc(0, 0, 67, 0.6, 4.95);
    c.bezierCurveTo(-22, -41, -17, 49, 55, 38);
    c.fillStyle = satin;
    c.fill();
    star(c, 29, -2, 30, "#fff6c9", 4, 0.31);
    star(c, 58, -35, 13, "#fff6c9", 4, 0.3);
  } else if (m === 5) {
    let red = c.createLinearGradient(0, -52, 0, 40);
    ["#fff2df", "#fa2941", "#af0022", "#ff6780", "#bb0023"].forEach((s, i) =>
      red.addColorStop(i / 4, s),
    );
    for (let j = 0; j < 2; j++) {
      c.scale(-1, 1);
      c.beginPath();
      c.moveTo(-3, 0);
      c.quadraticCurveTo(39, 3, 46, 69);
      c.lineTo(27, 56);
      c.lineTo(13, 67);
      c.quadraticCurveTo(17, 30, -3, 0);
      c.fillStyle = red;
      c.fill();
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(53, -70, 99, -69, 84, 8);
      c.bezierCurveTo(78, 44, 23, 21, 0, 0);
      c.fillStyle = red;
      c.fill();
      c.beginPath();
      c.moveTo(12, 0);
      c.quadraticCurveTo(61, -33, 74, 0);
      c.quadraticCurveTo(64, 20, 12, 0);
      c.fillStyle = "#810f2a";
      c.fill();
    }
    globe(c, 0, 1, 23, "ff1941", false);
  } else if (m === 6) {
    c.beginPath();
    c.moveTo(0, -74);
    c.lineTo(45, -3);
    c.lineTo(0, 72);
    c.lineTo(-45, -3);
    c.closePath();
    c.strokeStyle = satin;
    c.lineWidth = 6;
    c.stroke();
    star(c, 0, 0, 41, "#fff5db", 4, 0.26);
    dotCircle(c, 0, 0, 12, "#fff");
  } else if (m === 7) {
    c.rotate(-0.42);
    globe(c, 0, 0, 55, "bb4dff", true);
    c.beginPath();
    c.ellipse(0, 0, 92, 17, 0, -0.53, Math.PI + 0.53);
    c.strokeStyle = "#ffdb74";
    c.lineWidth = 6;
    c.stroke();
    star(c, 61, 13, 18, "#fff7d4", 4, 0.29);
  }
  c.restore();
}
paint = (t, a) => {
  if (decor.width !== canvas.width || decor.height !== canvas.height) {
    decor.width = canvas.width;
    decor.height = canvas.height;
  }
  dc.setTransform(1, 0, 0, 1, 0, 0);
  dc.clearRect(0, 0, decor.width, decor.height);
  if (design === 0) {
    originalPaint(t, a);
    return;
  }
  if (live !== design) {
    geometry(design);
    live = design;
  }
  let c = dc,
    s = U * ratio;
  c.setTransform(s, 0, 0, s, canvas.width / 2, Y * ratio);
  if (gl) {
    if (!shaderRig) shaderRig = initRig();
    shaderRig(t, a);
  } else {
    let g = canvas.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    c.globalCompositeOperation = "lighter";
    let tint = natural ? tones[design] : [parseColor(shades[hue][1].slice(1))];
    for (let i = 0; i < particles.length; i += 30) {
      let q = particles,
        x = q[i] * cos(a) + q[i + 2] * sin(a),
        y = q[i + 1] + 0.119 * (q[i + 2] * cos(a) - q[i] * sin(a));
      if (q[i + 9] === 4 || t < 3 - (3 * y) / 900) continue;
      let w = Math.min(5, q[i + 3] * 0.72);
      c.globalAlpha = clamp(q[i + 7] * 0.75);
      c.fillStyle = natural
        ? "rgb(" + [q[i + 4], q[i + 5], q[i + 6]].map((k) => k * 255) + ")"
        : shades[hue][1];
      c.fillRect(x, y, w, w);
    }
    c.globalCompositeOperation = "source-over";
  }
  const list = ornaments
    .map(([id, y, r, rad, clr, kind]) => [sin(id + a) * r, y, cos(id + a) * r, rad, clr, kind])
    .filter((q) => q[2] > -14)
    .sort((a, b) => a[2] - b[2]);
  for (let [x, h, z, r, clr, kind] of list) {
    let y = h + 0.119 * z;
    c.globalAlpha = clamp((t - (1 - h / 900) * 2.8 - 0.6) * 1.34) * clamp(0.35 + z / 76) * dim;
    let color = natural ? clr : shades[hue][1].slice(1);
    if (kind === "flake") {
      c.save();
      c.translate(x, y);
      ice(c, r * 1.15, "#fff");
      c.restore();
    } else if (kind === "star") {
      c.save();
      c.translate(x, y);
      c.rotate(0.18 * sin(t * 2 + x));
      star(c, 0, 0, r, "#ffed9e");
      c.restore();
    } else globe(c, x, y, r, color, kind === "bubble");
  }
  c.globalAlpha = dim * clamp(t - 3.68);
  topArt(t, design, shades[hue][1]);
  c.globalAlpha = 1;
};
