// 星尘、螺旋丝带、心形树梢与落雪，坐标按树高归一
const canvas = $("sky"),
  gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    preserveDrawingBuffer: film,
  });
let seed = 139,
  rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
const tau = Math.PI * 2,
  cos = Math.cos,
  sin = Math.sin,
  normal = () => rand() + rand() + rand() - 1.5;
let data = [],
  ranges = [];
function dot(x, y, z, size, light, rose, type, flare = 0) {
  data.push(x, y, z, size, light, rose, type, rand() * 6.28, flare);
}
function bunch(n, fn) {
  for (let i = 0; i < n; i++) fn(i);
}
// Swept, softly drooping branch tips
let layers = [0, 82, 183, 301, 434, 578, 736, 900];
for (let level = 1; level < layers.length; level++) {
  const end = layers[level],
    start = Math.max(0, layers[level - 1] - end * 0.14),
    extent = 12 + end * 0.405;
  const n = 60 + level * 28;
  bunch(n, (j) => {
    let a = (tau * (j + 0.3 * rand())) / n,
      s = normal(),
      bend = 0.115 * normal(),
      spread = rand(),
      reach = extent * (0.98 + 0.049 * s + 0.022 * sin(a * 9));
    let power = 0.35 + 0.84 * rand();
    bunch(54 + level * 9, () => {
      let p = 1 - Math.pow(rand(), 1.33),
        r = reach * (p + (1 - p) * (level === 1 ? 0 : 0.33 + 0.22 * spread));
      let ang = a + bend * p + 0.06 * normal(),
        h =
          start +
          (end - start) * (0.04 + 0.96 * Math.pow(p, 0.82)) +
          normal() * (12 + 17 * p) +
          s * 11 +
          8 * sin(7 * a + level);
      let hot = rand(),
        k = rand(),
        f = rand();
      dot(
        r * sin(ang),
        h,
        r * cos(ang),
        f < 0.003 ? 23 + rand() * 22 : f < 0.053 ? 9 + rand() * 11 : 1.7 + 5 * k * k,
        1.28 *
          power *
          (hot < 0.05 ? 1.45 : 0.14 + 0.66 * rand()) *
          (f < 0.053 && f >= 0.003 ? 0.24 : 1),
        0.02 + 0.45 * rand(),
        0,
        f < 0.003 ? 1 : 0,
      );
    });
  });
}
bunch(10500, () => {
  let u = Math.sqrt(rand()),
    a = rand() * tau,
    r = (u * 394 + 12) * (1 + 0.19 * normal());
  dot(sin(a) * r, u * 898 + normal() * 42, cos(a) * r, rand() * 3 + 1, rand() * 0.64, 0.45, 0);
});
bunch(26500, (i) => {
  let u = rand(),
    a = u * tau * 5.36 + 1.28,
    haze = i % 5 === 1,
    swirl = sin(a * 1.7);
  let r = u * 395 + 15 + normal() * 15,
    h = 10 + u * 876 + normal() * (i % 3 ? 12 : 32) + swirl * 4;
  dot(
    -sin(a) * r,
    h,
    cos(a) * r,
    haze ? rand() * 39 + 19 : 1.8 + rand() * 4,
    haze ? 0.088 : 0.25 + 0.69 * rand(),
    0.68 + rand() * 0.13,
    1,
  );
});
bunch(3700, (i) => {
  let a = rand() * tau,
    r = (i % 2 ? 1 - 0.055 * rand() : Math.sqrt(rand())) + 0.052 * normal(),
    x = 16 * sin(a) ** 3,
    y = 13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a);
  dot(
    3.69 * x * r + normal() * 3,
    -(y + 2.55) * 3.36 * r + normal() * 3,
    normal() * 25,
    i % 14 === 0 ? 14 : 1.1 + rand() * 3.3,
    i % 14 === 0 ? 0.11 : 0.18 + rand() * 0.61,
    0.51 + rand() * 0.29,
    2,
    i % 343 === 0 ? 1 : 0,
  );
});
bunch(31000, (i) => {
  let a = rand() * tau,
    spread = i % 5 === 0,
    r = spread ? [315, 475, 668][i % 3] + normal() * 20 : Math.pow(rand(), 1.48) * 1220;
  dot(
    r * sin(a),
    994 + normal() * 13,
    r * cos(a),
    1 + rand() ** 2 * 4,
    (0.05 + rand() * 0.58) * (1 - r / 1520),
    0.45 + 0.53 * rand(),
    3,
  );
});
bunch(2180, (i) =>
  dot(
    rand(),
    rand(),
    rand(),
    i % 24 === 0 ? 9 + rand() * 17 : 0.9 + rand() ** 2 * 4.2,
    0.18 + rand() * 1.15,
    rand() * 0.5,
    4,
    i % 76 === 0 ? 1 : 0,
  ),
);
const vertices = new Float32Array(data);
data = null;
let paint;
if (gl) {
  const program = gl.createProgram();
  function shader(kind, source) {
    const s = gl.createShader(kind);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program, s);
  }
  shader(
    gl.VERTEX_SHADER,
    `
 precision highp float;
 attribute vec3 pos, style, info;
 uniform vec4 screen;
 uniform vec4 anim;
 uniform vec3 theme,previous;
 varying vec4 tint;
 varying float spark;
 void main(){
   float t=anim.x, spin=anim.y, k=info.x, ph=info.y, br=style.y, size=style.x;
   float flash=0.5+0.5*sin(t*(2.0+mod(ph*4.33,3.4))+ph*13.5);
   float tw=flash*flash;
   float z=pos.z,x=pos.x,y=pos.y;
   if(k<1.5){
    float a=k<0.5?spin:spin*0.76;
    x=pos.x*cos(a)+pos.z*sin(a);z=pos.z*cos(a)-pos.x*sin(a);
    float depth=z/(26.0+y*.412);
    br*=smoothstep(-1.25,0.86,depth)*.87+.13;
    if(k>0.5){
      br*=smoothstep(-0.6,0.3,depth)*1.4+.054;
      br*=1.+.7*pow(.5+.5*cos(0.043*y+4.*t),4.);
    }
    float progress=smoothstep(0.,1.25,t-(1.-clamp(y/900.,0.,1.))*2.8-ph*.079-(k>.5?0.:.32));
    float d=1.-progress;
    x+=d*(sin(ph*51.+t)*390.+x*1.43);
    y+=z*.134+sin(ph*9.+t*1.5)*1.95+d*180.*cos(ph*72.);
    if(k<.5&&size>8.&&info.z<.5){size*=1.55;br*=1.06;}br*=progress*(.38+1.03*tw)*(.49+.55*smoothstep(0.,710.,y));
    if(k>.5)br+=.12*progress*pow(d,.5);
    size*=.89+.38*tw;
   }else if(k<2.5){
    float pulse=1.+.065*sin(t*3.)+.025*sin(t*6.);
    float fade=smoothstep(3.8,5.,t);
    x*=pulse*(.56+.44*fade);y=y*pulse*(.56+.44*fade)-72.+sin(t*1.4)*3.;
    br*=fade*(.41+tw);
    if(info.z>.5)size*=7.;
   }else if(k<3.5){
    float a=t*.036;
    x=pos.x*cos(a)+pos.z*sin(a);z=pos.z*cos(a)-pos.x*sin(a);
    y+=z*.115;
    br*=(.59+tw)*(.56+.44*smoothstep(.2,2.,t));
   }else{
    x=mod(pos.x*screen.x+17.*sin(ph+t*.52)+t*5.,screen.x)-screen.x*.5;
    y=mod(pos.y*screen.y+t*(10.+pos.z*pos.z*55.),screen.y)-screen.z;
    br*=(.28+.6*tw)*(size>8.?.21:1.);
    if(info.z>.5){size=22.+17.*tw;br*=1.6;}
   }
   if(info.z>.5){br*=tw*tw*2.4;size*=.6+.54*tw;}
   gl_Position=vec4(2.*x/screen.x,1.-2.*(y+screen.z)/screen.y,0.,1.);
   float px=size*screen.w;
   gl_PointSize=max(1.25,px);
   br*=min(1.,px/1.25);
   
   float transition=anim.z*1.55-(1.-clamp(pos.y/1080.,0.,1.));
   vec3 bright=mix(previous,theme,smoothstep(.01,.55,transition));
   vec3 white=mix(vec3(1.),bright,.39);
   vec3 hueColor=mix(white,bright,clamp(style.z*1.29,0.,1.));
   if(k<4.)br*=anim.w*(1.+.62*exp(-80.*(transition-.29)*(transition-.29)));
   tint=vec4(k<4.?hueColor:mix(vec3(1.),theme,.22),br);
   spark=info.z;
 }`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `
 precision mediump float;
 varying vec4 tint;varying float spark;
 void main(){
   vec2 p=gl_PointCoord*2.-1.;
   float r=dot(p,p);
   float a=max(0.,exp(-r*4.8)-.008);
   vec3 color=tint.rgb;
   if(spark>.5){
     vec2 q=abs(p);
     a=exp(-r*88.)+exp(-r*5.)*.17+exp(-min(q.x,q.y)*49.-r*3.);
     color=mix(color,vec3(1.),.57);
   }
   float b=a*tint.w;
   gl_FragColor=vec4(color*b,b*.52);
 }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  ["pos", "style", "info"].forEach((attr, i) => {
    let a = gl.getAttribLocation(program, attr);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 36, i * 12);
  });
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  let screenU = gl.getUniformLocation(program, "screen"),
    timeU = gl.getUniformLocation(program, "anim");
  const prevColor = gl.getUniformLocation(program, "previous"),
    nextColor = gl.getUniformLocation(program, "theme");
  paint = (t, spin) => {
    gl.uniform3fv(prevColor, shades[prevHue][2]);
    gl.uniform3fv(nextColor, shades[hue][2]);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(screenU, W / U, H / U, Y / U, U * ratio);
    gl.uniform4f(timeU, t, spin, colorMix, dim);
    gl.drawArrays(gl.POINTS, 0, vertices.length / 9);
  };
  canvas.addEventListener("webglcontextrestored", () => location.reload());
} else {
  const ctx = canvas.getContext("2d");
  paint = (t, spin) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(U * ratio, 0, 0, U * ratio, canvas.width / 2, Y * ratio);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < vertices.length; i += 27) {
      let [x, y, z, s, b, c, k, f] = vertices.subarray(i, i + 8),
        a = k === 1 ? spin * 0.76 : spin;
      if (k < 2 || k === 3) {
        if (k !== 3 && t < 3.8 - (3 * y) / 900) continue;
        let q = x * cos(a) + z * sin(a);
        z = z * cos(a) - x * sin(a);
        x = q;
        y += z * 0.132;
        if (z < 0 && k !== 3) b *= 0.21;
      } else if (k === 2) {
        if (t < 4) continue;
        y -= 72;
        x *= 1 + 0.06 * sin(t * 3);
      } else {
        x = ((x - 0.5) * W) / U;
        y = (((y * H) / U + 25 * t) % (H / U)) - Y / U;
      }
      ctx.fillStyle = c > 0.7 ? "#ff80b1" : "#ffe6fa";
      ctx.globalAlpha = Math.min(1, b * (0.55 + 0.39 * sin(f + t * 3)));
      ctx.fillRect(x, y, Math.min(4, s * 0.68), Math.min(4, s * 0.68));
    }
  };
}
