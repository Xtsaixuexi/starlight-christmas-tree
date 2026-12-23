// Starlight overture. An ice crystal, a rose heart, and the original tree share one focal point.
const introSky=document.createElement('canvas');introSky.width=1920;introSky.height=1080;
introSky.style.cssText='position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;z-index:2';stage.appendChild(introSky);
stage.insertAdjacentHTML('beforeend',`<div id="hello"><div id="helloEn">A Christmas Tree for You</div></div>
<style>
#hello{position:absolute;inset:804px 0 auto;z-index:6;pointer-events:none;text-align:center;text-shadow:0 0 16px #fc9abb88,0 2px 13px #0b0212}
#helloEn{font:76px/1.6 Vibes;color:#ffcddd;letter-spacing:.017em}
#helloEn:before,#helloEn:after{content:'✧';display:inline-block;vertical-align:middle;font:27px Georgia;margin:0 35px;color:#ffd49e}
</style>`);
const vfx=introSky.getContext('webgl',{alpha:true,antialias:false,depth:false,preserveDrawingBuffer:true});
let noiseSeed=7471;
const ran=()=>((noiseSeed=(Math.imul(1664525,noiseSeed)+1013904223)>>>0)/4294967296),norm=()=>ran()+ran()+ran()-1.5;
const initNova=()=>{
 let points=[],lines=[];
 const segment=(x,y,X,Y,width=1,type=0)=>lines.push([x,y,X,Y,width,type]);
 // Each arm grows two levels of lateral facets.
 for(let a=0;a<6;a++){
  let theta=a*tau/6;
  const line=(x,y,X,Y,w,k=0)=>segment(x*cos(theta)+y*sin(theta),x*sin(theta)-y*cos(theta),X*cos(theta)+Y*sin(theta),X*sin(theta)-Y*cos(theta),w,k);
  line(0,0,0,319,5);
  for(let side of [-1,1]){
   const L=(x,y,X,Y,w,k=0)=>line(side*x,y,side*X,Y,w,k);
   L(0,298,12,263,2);L(12,263,0,245,1.5);
   L(0,48,37,103,3.5);L(37,103,0,171,2.6);L(0,80,24,106,2,1);L(24,106,0,143,1.5,1);
   L(0,30,75,129.9,2,1);L(75,129.9,82,95,1.6,1);
   L(82,95,97,56,1.5,1);
   L(0,72,52,90,2);L(52,90,62.35,36,2);
   for(let [height,wid] of [[148,99],[182,93],[218,63],[253,37]]){
    L(0,height,wid,height+wid*.87,3);
    L(wid*.48,height+wid*.42,wid*.52,height+wid*.8,1.9);
    L(wid*.72,height+wid*.63,wid*.76,height+wid*.9,1.9);
    L(wid*.54,height+wid*.47,wid*.93,height+wid*.47,1.9);
   }
  }
 }
 const flake=[];
 for(let [x,y,X,Y,w,k] of lines){
  let len=Math.hypot(X-x,Y-y);
  for(let j=0;j<len*.72*w;j++){
   let p=ran(),scatter=w*(j%5?1.15:4.8);
   flake.push([x+(X-x)*p+norm()*scatter,y+(Y-y)*p+norm()*scatter,18*norm()+w*norm(),k])
  }
 }
 for(let i=0;i<51000;i++){
  let [x,y,z,k]=flake[Math.floor(ran()*flake.length)],a=ran()*tau,r=ran(),v=ran(),theta=ran()*tau;
  let b=ran(),rad=b<.29?1-ran()*.055:Math.sqrt(1-r*r);
  let xr=16*sin(a)**3,yr=-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)+2.5);
  let hx=18.5*xr*rad+norm()*8,hy=17.9*yr*rad+norm()*8,hz=(ran()>.5?-1:1)*Math.sqrt(1-rad*rad)*128+norm()*6;
  let hot=i%397===0?2:i%15===0?1:0;
  points.push(x,y,z,k,hx,hy,hz,hot,theta,ran(),v,ran())
 }
 const g=vfx,p=g.createProgram();
 function shader(type,txt){const s=g.createShader(type);g.shaderSource(s,txt);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));g.attachShader(p,s)}
 shader(g.VERTEX_SHADER,`
 precision highp float;
 attribute vec4 ice,rose,extra;
 uniform float time;
 varying vec3 col;
 varying float star;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
  float t=time,ph=extra.x,b=extra.y,f=extra.z,h=extra.w;
  float morph=smoothstep(1.08+.31*b,1.93+.29*b,t);
  float burst=4.*morph*(1.-morph);
  float ascent=smoothstep(2.62+.24*h,4.41+.21*h,t);
  float fold=smoothstep(2.63,3.7,t);
  float glitter=.46+.54*cos(2.7*t+ph*14.1+f*3.4*t);
  float pivot=-.69+.66*smoothstep(-.37,1.19,t)+.24*t;
  vec3 s=ice.xyz;
  s.xy=rot(pivot)*s.xy;
  s.xz=rot(.96*(1.-smoothstep(-.26,.81,t))+.21*sin(3.1*t))*s.xz;
  s.yz=rot(-.12*cos(3.*t))*s.yz;
  s*=.985+1.23*pow(1.-smoothstep(-.15,.76,t),2.)-.16*smoothstep(.83,1.48,t);
  vec3 pink=rose.xyz;
  pink.xz=rot(.51*sin((t-2.29)*2.9))*pink.xz;
  pink.xy*=1.1+.055*sin(t*9.)+.022*cos(t*17.);
  vec3 q=mix(s,pink,morph);
  q.xy=rot(burst*(.55+2.72*h))*q.xy;
  q+=vec3(cos(ph)*920.,sin(ph)*625.,f*700.-250.)*burst*b*b;
  float z=1260./(1260.-q.z);
  vec2 xy=q.xy*z;
  float center=415.+13.*sin(2.65*t);
  // Curl the outer shell into a helix. Its core shrinks to the topper.
  float send=step(.095,h);
  float u=pow(f,.65),reach=u*357.+6.;
  float spin=5.36*u*6.283185+1.28+4.*(1.-ascent);
  vec2 ribbon=vec2(-sin(spin)*reach,158.+758.*u+cos(spin)*reach*.119);
  vec2 core=vec2(xy.x*.177,xy.y*.177+98.);
  vec2 world=xy+vec2(0.,center);
  float w=smoothstep(2.59+b*.35,3.45+.94*(1.-u)+b*.34,t);
  vec2 path=mix(world,ribbon,w);
  path.x+=sin(w*3.14159)*(.36*b+.64)*550.*sin(6.28*w+ph*.6);
  path.y+=sin(w*3.14159)*305.*(f-.4);
  world=mix(mix(world,core,ascent),path,send);
  vec3 frost=mix(vec3(.17,.58,1.),vec3(.68,.98,1.),f);
  if(ice.w>.5)frost=vec3(1.,.56,.22);
  vec3 blossom=mix(vec3(1.,.085,.32),vec3(1.,.69,.72),pow(b,3.));
  col=mix(frost,blossom,morph);
  col=mix(col,vec3(1.,.61,.24),burst*h*.8);
  float energy=mix(.91,.66,morph)*(.3+.87*glitter)*(.35+h*.8)*z;
  energy*=1.+.92*burst;
  energy*=mix((1.-smoothstep(4.28,4.92,t))*(1.+3.8*smoothstep(2.64,3.34,t)),1.-smoothstep(.52,1.,w),send);
  float size=1.35+f*f*4.5;
  if(rose.w==1.){size=14.+15.*f;energy*=.18;}
  star=0.;
  if(rose.w==2.){size=34.+46.*f;energy*=3.8*glitter*glitter;col=mix(col,vec3(1.),.52);star=1.;}
  col*=energy;
  gl_Position=vec4(world.x/960.,1.-world.y/540.,0.,1.);gl_PointSize=max(1.,size*z*(.9+.24*glitter));
 }`);
 shader(g.FRAGMENT_SHADER,`precision mediump float;
 varying vec3 col;varying float star;
 void main(){
  vec2 p=abs(gl_PointCoord*2.-1.);
  float r=dot(p,p),g=max(0.,exp(-r*4.)-.017);
  if(star>.5)g=exp(-r*66.)+.17*exp(-r*4.)+exp(-min(p.x,p.y)*60.-r*3.);
  gl_FragColor=vec4(col*g,g);
 }`);
 g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));g.useProgram(p);
 const starBuf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,starBuf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(points),g.STATIC_DRAW);
 ['ice','rose','extra'].forEach((a,i)=>{const loc=g.getAttribLocation(p,a);g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,4,g.FLOAT,false,48,i*16)});
 const clock=g.getUniformLocation(p,'time');g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);
 const voidPaint=tunnel(g);return (time)=>{g.viewport(0,0,1920,1080);g.clear(g.COLOR_BUFFER_BIT);voidPaint(time);g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,starBuf);for(let i=0;i<3;i++){let j=g.getAttribLocation(p,["ice","rose","extra"][i]);g.enableVertexAttribArray(j);g.vertexAttribPointer(j,4,g.FLOAT,false,48,i*16)}g.uniform1f(clock,time);g.drawArrays(g.POINTS,0,points.length/12)}
};
const spinIce=initNova();


function tunnel(g){
 const p=g.createProgram();
 function add(type,src){
  let s=g.createShader(type);g.shaderSource(s,src);g.compileShader(s);
  if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));g.attachShader(p,s)
 }
 add(g.VERTEX_SHADER,`attribute vec2 corner;varying vec2 uv;
 void main(){uv=corner*vec2(1.77778,1.0)-vec2(0.,.23);gl_Position=vec4(corner,0.,1.);}`);
 add(g.FRAGMENT_SHADER,`precision highp float;
 varying vec2 uv;uniform float t;uniform sampler2D grain;
 #define S smoothstep
 mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 float nz(vec2 x){return texture2D(grain,x*(1./256.)).r;}
 float cloud(vec2 x){
  mat2 m=mat2(1.77,-1.13,1.13,1.77);
  float a=.51*nz(x);x=m*x;
  a+=.26*nz(x);x=m*x;
  a+=.135*nz(x);x=m*x;
  a+=.072*nz(x);x=m*x;
  return a+.035*nz(x);
 }
 float wave(float a,float w){return exp(-abs(a)*w);}
 void main(){
  float r=length(uv)+.0001, an=atan(uv.y,uv.x);
  float det=S(1.12,1.44,t)*(1.-S(1.51,2.08,t));
  float heart=S(1.27,2.12,t);
  float zoom=1.-S(.0,.95,t);
  float surge=S(2.46,2.73,t)*(1.-S(2.73,3.38,t));
  float lift=S(2.67,3.97,t);
  vec2 p=uv;
  p.y+=lift*.58;
  p=turn(-.32-.52*t+1.5*r+det*.66+.21*sin(4.*r+t))*p;
  float u=length(p);
  vec2 q=p*(2.67+1.6*zoom-.68*det)+vec2(21.+.24*t,11.-.12*t);
  float field=cloud(q),vein=cloud(q*3.2+field*2.9);
  float ridge=abs(abs(p.y)-(.27+.29*u)+.56*(field-.51)+.22*(vein-.5));
  float spiral=(wave(ridge,6.)*.52+wave(ridge,34.)*.32+wave(ridge,127.)*.42)*(.4+1.27*vein);
  float turb=cloud(q*6.+3.*field);
  float gal=(.16+spiral)*pow(max(0.,.36*vein+.65*field+.46*turb-.33),1.42);
  vec3 cold=mix(vec3(.07,.32,1.15),vec3(.58,.075,.95),S(-.7,.6,p.y));
  cold=mix(cold,vec3(.15,.97,1.1),S(.53,.8,field));
  vec3 hot=mix(vec3(1.,.05,.36),vec3(.45,.08,.94),S(-.4,.6,p.y));
  hot=mix(hot,vec3(1.,.44,.09),S(.53,.8,field));
  vec3 tint=mix(cold,hot,heart);
  vec3 c=tint*gal*(1.55+1.2*det)*S(.27,1.03,r);
  float rays=nz(vec2(cos(an),sin(an))*133.+3.*t);
  rays=pow(rays,5.)+.25*pow(nz(vec2(cos(an),sin(an))*47.+t),3.);
  c+=mix(tint,vec3(1.,.74,.44),det*.75)*rays*(det*1.26+zoom*.86+.25*surge+.10)*S(.09,.57,r)/(r+.4);
  for(int i=0;i<2;i++){
   float b=float(i);
   float age=t-mix(1.265,2.565,b);
   float rad=max(0.,age)*(3.32-.66*b);
   float diff=r-rad+.085*(field-.5)+.05*(vein-.5);
   float shell=wave(diff,17.)*.39+wave(diff,95.)*1.04+wave(diff+.052,195.)*.65;
   vec3 ca=mix(vec3(.28,.55,1.),vec3(1.,.16,.32),b);
   vec3 cb=mix(vec3(1.,.63,.17),vec3(1.,.61,.41),b);
   c+=(mix(ca,cb,S(-.047,.034,diff))*shell+vec3(1.,.85,.62)*wave(diff,260.))*S(.0,.13,age)*(1.-S(.26,.73,age))*(.45+1.42*vein);
  }
  float path=abs(uv.y+.15*sin(3.*uv.x+3.*t)*sin(uv.x));
  c+=vec3(1.,.6,.3)*wave(path,51.)*wave(r,1.4)*(det+surge)*.47;
  c*=1.-.88*S(.52,1.04,-uv.y)*(1.-S(.43,1.,abs(uv.x)))*(1.-lift);
  c*=1.-S(3.48,4.84,t);
  gl_FragColor=vec4(1.-exp(-c),.82*(1.-S(2.7,4.4,t)));
 }`);
 g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));g.useProgram(p);
 const loc=g.getAttribLocation(p,'corner'),clock=g.getUniformLocation(p,'t');
 const buffer=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buffer);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
 let ns=new Uint8Array(256*256);
 for(let i=0;i<ns.length;i++)ns[i]=ran()*256;
 let tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,tex);
 g.texImage2D(g.TEXTURE_2D,0,g.LUMINANCE,256,256,0,g.LUMINANCE,g.UNSIGNED_BYTE,ns);
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
 return t=>{
  if(t>4.84)return;
  g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,buffer);g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,2,g.FLOAT,false,0,0);
  g.uniform1f(clock,t);g.drawArrays(g.TRIANGLES,0,3);
 }
}


const skyBits=Array.from({length:4800},()=>[ran(),ran(),ran(),ran(),ran()]);
function comet(t,w,side){
 if(w<=0)return;
 function place(time){
  let a=2.89*time+Math.PI*side+.78;
  let r=535+65*cos(time*3.1)+110*(1-ease(time,0,.57));
  const x=cos(a)*r,y=sin(a)*r*.32,tilt=-.37+.145*sin(time*1.76)+side*.46;
  return [960+x*cos(tilt)-y*sin(tilt),415+y*cos(tilt)+x*sin(tilt),.55+.43*sin(a)]
 }
 let hue=side?'#b5f5ff':'#ffdf9b';
 for(let i=0;i<6;i++){
  fx.beginPath();fx.lineWidth=i===0?2.2:.84;
  let start=place(t),x=start[0],y=start[1];
  let end=place(t-.97),grad=fx.createLinearGradient(x,y,end[0],end[1]);
  grad.addColorStop(0,hue);grad.addColorStop(.42,hue+'55');grad.addColorStop(1,hue+'00');fx.strokeStyle=grad;
  for(let j=0;j<107;j++){let p=j/106,[X,Y]=place(t-p);fx.lineTo(X+sin(8*p+i)*15*p,Y+cos(9*p+i)*18*p)}
  fx.globalAlpha=w*(i===0?.96:.51);fx.stroke()
 }
 for(let [a,b,c,d,f] of skyBits.slice(0,1170)){
  let h=a*a,[x,y,depth]=place(t-h*1.21),o=depth*(1-h)*w;
  x+=(b-.5)*110*h+7*cos(c*25);y+=(c-.5)*112*h+9*sin(d*32);
  if(f>.986)flare(x,y,d*15,o);
  else{fx.globalAlpha=o*(.3+.68*d);fx.fillStyle=hue;fx.fillRect(x,y,1+3*f,1+3*f)}
 }
 let [x,y,z]=place(t);
 glow(x,y,125,side?'#6fc3ff':'#ff8b45',w*z*.6);flare(x,y,22+34*z,w)
}
function overture(real){let t=real*.8;
 const e=(a,b)=>ease(t,a,b),pulse=(a,b,c,d)=>e(a,b)*(1-e(c,d));
 // Set the final frame to the exact composition and particle time of the original.
 render(0);
 let dissolve=1-e(4.36,5);
 let growth=clamp((t-2.78)/2.22),sceneT=4.46*growth;
 stage.style.transformOrigin="960px 442px";stage.style.transform="scale("+(1+.087*pulse(1.17,1.51,1.51,2.06)+.12*pulse(2.45,2.84,2.84,4.39))+")";paint(sceneT,(1-growth)*-.89);
 canvas.style.opacity=e(2.61,3.17);
 for(let i=1;i<=4;i++)$('h'+i).style.opacity=e(i===1?4.14:2.88,i===1?4.98:4.23);
 $('desk').style.opacity=e(4.37,4.98);$('headline').style.opacity=e(4.4,5);
 $('desk').style.transform='translateX('+(-53*(1-e(4.14,4.94)))+'px)';
 $('headline').style.transform='translateX('+(48*(1-e(4.23,5)))+'px)';
 boxes.forEach((el,i)=>{
  let a=3.56+.13*Math.abs(i-2),q=e(a,a+.68);
  el.style.opacity=q;
  el.querySelector('svg').style.transform='translateY('+((1-q)*55)+'px) scale('+(.42+.58*q+.17*Math.sin(Math.PI*q))+')'
 });
 spinIce(t);
 let caption=1-e(2.48,2.88);
 $('hello').style.opacity=caption;$('hello').style.transform='translateY('+(18*(1-e(0,.54))-41*(1-caption))+'px)';
 $('helloEn').style.opacity=e(.13,.58);
 if(t>4.99)return;
 fx.clearRect(0,0,1920,1080);fx.globalCompositeOperation='lighter';
 let rose=e(1.27,2.02),light=dissolve*(.5+.5*cos(t*3.2));
 // A rotating galaxy of distant lights, and its near-field dust.
 glow(958,412,874,'#4624bd',dissolve*(1-rose)*.26);
 glow(955,405,677,'#1579cc',dissolve*(1-rose)*.24);
 glow(960,427,710,'#e21661',pulse(1.32,2.04,2.75,3.8)*.32);
 let flareTime=pulse(1.09,1.43,1.52,2.06);
 for(let [a,b,c,d,f] of skyBits){
  let k=1.13*t+c*6.28;
  let dep=.32+.68*d;
  let angle=a*tau+.11*t+.32*c+.32*flareTime*d;
  let r=1298*Math.sqrt(b)+68*t*d+226*flareTime*f;
  let x=960+r*cos(angle),y=448+r*sin(angle)*.73;
  let sparkle=dissolve*(.29+.7*f)*(.56+.44*sin(k*3.3+a*12));
  if(x<0||x>1920||y<0||y>1080)continue;
  if(y>759&&x>460&&x<1460)sparkle*=1-caption*.86;
  if(c>.982){
    glow(x,y,9+f*41,rose>.4?'#ff849d':'#7caeff',sparkle*.24)
  }else if(c<.018){flare(x,y,4+f*13,sparkle*.66)}
  else if(flareTime>.01||d>.958){
    const streak=(2+38*flareTime)*dep;
    fx.beginPath();fx.moveTo(x,y);fx.lineTo(x+streak*cos(angle),y+streak*sin(angle)*.73);
    fx.strokeStyle=c>.55?'#ffd3c0':rose>.5?'#ff92c6':'#72ceff';fx.globalAlpha=sparkle*.74;fx.lineWidth=.52+dep*1.3;fx.stroke()
  }else{
   fx.fillStyle=c>.5?'#ffede3':rose>.3?'#ffc5d3':'#cdf3ff';fx.globalAlpha=sparkle;
   fx.beginPath();fx.arc(x,y,.35+1.56*dep*f,0,tau);fx.fill()
  }
 }
 comet(t,1-e(1.08,1.53),0);comet(t+.1,1-e(1.18,1.65),1);
 // Twin sparks trace the outer contours of the heart.
 if(t>1.62&&t<3.31){
  let q=e(1.66,2.8);
  for(let side of [-1,1]){
   for(let j=0;j<178;j++){
    let a=Math.PI*(q-j/600);
    if(a<0)break;
    let x=960+side*327*sin(a)**3,y=415-19.7*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)+2.5);
    let opacity=(1-j/178)*pulse(1.6,1.96,2.66,2.96);
    fx.globalAlpha=opacity;fx.fillStyle='#ffeac2';fx.beginPath();fx.arc(x,y,1.9,0,tau);fx.fill();
    if(!j)flare(x,y,31,opacity)
   }
  }
 }
 // Corkscrew of light meeting the rising heart at the tip.
 if(t>=2.83&&t<4.99){
  let path=e(2.86,4.65);
  for(let [a,b,c,d,f] of skyBits.slice(0,1700)){
   let v=1-path+a*a*.349;
   if(v>1)continue;
   let theta=1.28+v*5.36*tau-.76*.89*(1-growth),radius=15+395*v;
   let x=960-sin(theta)*radius*U+(b-.5)*a*47,y=Y+U*(v*876+10+cos(theta)*radius*.134)+(c-.5)*38*a;
   let op=(1-a)*pulse(2.83,3.09,4.53,4.91)*(.68+.32*cos(theta));
   fx.globalAlpha=op;fx.fillStyle=d<.57?'#fff0cc':'#ff96ac';fx.fillRect(x,y,1+4*f,1+4*f);
   if(f>.994)flare(x,y,18,op)
  }
 }
 flare(960,408,66*flareTime+.01,.68*flareTime);
 let snap=pulse(2.48,2.72,2.75,3.12);
 if(snap>0){glow(960,437,502,'#ffd8ad',snap*.58);flare(960,434,75,snap)}
 const finalGlint=pulse(4.21,4.56,4.62,4.99);
 if(finalGlint>0){
  glow(960,115,225,'#ff81ba',.49*finalGlint);flare(960,105,78,finalGlint);
  for(let [a,b,c,d,f] of skyBits.slice(0,490)){
   let theta=a*tau,dist=14+e(4.18,5.27)*b*560;
   fx.fillStyle=d>.57?'#ffcb93':'#ffd4ef';fx.globalAlpha=finalGlint*(1-b*.68);
   fx.fillRect(960+cos(theta)*dist,111+sin(theta)*dist+35*f,2+3*c,2+3*c)
  }
 }
 cinema(t);fx.globalAlpha=1;
 $('burst').style.opacity=.059*flareTime+.047*snap;
}

const motes=Array.from({length:3600},()=>[ran(),ran(),ran(),ran(),ran(),ran()]);
function cinema(t){
 const fade=(a,b)=>ease(t,a,b);
 function line(x,y,X,Y,w,c,a){
  if(a<.006)return;
  fx.strokeStyle=c;fx.lineWidth=w;fx.globalAlpha=clamp(a);fx.beginPath();fx.moveTo(x,y);fx.lineTo(X,Y);fx.stroke()
 }
 // A star flight and two accelerating shock waves, projected from the camera axis.
 for(let [start,life,blue] of [[-.59,1.42,true],[1.21,1.05,true],[2.58,1.04,false]]){
  let age=(t-start)/life;
  if(age<0||age>1)continue;
  for(let [a,b,c,d,f,h] of motes){
   let k=age-.36*b;if(k<=0)continue;
   let u=k/(1.01-k*.86),r=(u*.82+.013)*(164+1390*d);
   if(r>1230)continue;
   let ang=a*tau+.22*k,dx=cos(ang),dy=sin(ang),x=960+dx*r,y=415+dy*r;
   if(x<0||x>1920||y<0||y>1080)continue;
   let sz=(.3+2.5*f*f)*(.52+r/940);
   let v=(.24+.66*h)*ease(r,62,365)*(1-ease(age,.58,1))*(start<0?.84:1);
   if(Math.abs(x-960)<485&&y>753&&t<2.78)v*=.16;
   let tail=r*(.012+.174*f*f)*(.6+age);
   let color=c>.8?'#fff2ce':c>.58?'#ffb452':blue?(c>.18?'#69d9ff':'#b184ff'):(c>.18?'#ff83ad':'#cb88ff');
   line(x,y,x-dx*tail,y-dy*tail,sz,color,v);
   if(f>.78)line(x,y,x-dx*tail*.21,y-dy*tail*.21,sz*.75,'#fffcf4',v);
   if(h>.992)flare(x,y,sz*4,v)
  }
 }
 // Pairs of illuminated silk ribbons circle in perspective.
 for(let id=0;id<2;id++){
  let k=t-id*1.53;
  if(k<0||k>1.59)continue;
  for(let side of [0,1]){
   let cool=!id&&side;
   function place(v,j){
    let a=v*3.95+side*Math.PI-.56;
    let rad=890-487*ease(v,.02,1.44)+38*sin(3*v+j*3);
    let x=rad*cos(a),y=rad*.34*sin(a)+j*23+19*cos(3*a+j*2);
    let tilt=(id?.32:-.42)+.15*cos(v*3.4);
    return [960+x*cos(tilt)-y*sin(tilt),422+x*sin(tilt)+y*cos(tilt),.58+.41*sin(a)];
   }
   let op=ease(k,0,.21)*(1-ease(k,1.07,1.57));
   for(let j=-12;j<=12;j++){
    let [x,y]=place(k,j/10);
    for(let u=1;u<=88;u++){
     let f=u/88,[X,Y,dep]=place(k-.89*f,j/10);
     line(x,y,X,Y,!j?3:j%4===0?1.06:4.8,!j?'#fffaed':cool?'#77efff':side?'#ffbc52':id?'#ff559c':'#ad91ff',op*dep*(1-f)**1.4*(!j?.95:j%4===0?.58:.105));
     x=X;y=Y
    }
   }
   let [x,y]=place(k,0);glow(x,y,127,cool?'#29daff':side?'#ff953b':'#a468ff',.73*op);flare(x,y,43,op)
  }
 }
 function pyros(when,x,y,r,hue,hue2,seed){
  if(portrait){x=960+(x-960)*.55;r*=.72}let u=t-when;
  if(u<-.51||u>1.42)return;
  let fadeOut=1-fade(4.16,4.78);
  if(u<0){
   let a=1+u/.51;
   for(let i=0;i<115;i++){
    let v=a-i/340;
    if(v<0)break;
    let xx=960+(x-960)*v,yy=y+(895-y)*(1-v)**1.76;
    fx.fillStyle=hue;fx.globalAlpha=(1-i/115)*.52;fx.fillRect(xx,yy,5,4);if(i===0)flare(xx,yy,25,.86)
   }
   return
  }
  const blast=Math.exp(-8*u)*fadeOut;
  glow(x,y,228,hue,blast*.83);flare(x,y,57,blast);
  for(let j=0;j<265;j++){
   const [a,b,c,d,f,h]=motes[seed+j];
   let ang=a*tau,dx=cos(ang),dy=sin(ang);
   let speed=r*(.39+.6*Math.sqrt(b))*(j%5===0?.55:1),life=.67+.74*f;
   let alpha=(1-ease(u,.33,life))*fadeOut*(1.19+.44*cos(u*23+c*48));
   if(alpha<=.004)continue;
   let color=c<.16?'#fff9ec':c>.63?hue:hue2;
   function pos(s){let v=(1-Math.exp(-s*3.72))*speed;return [x+dx*v+10*s*s,y+dy*v*(.83+.17*d)+112*s*s]}
   let [X,Y]=pos(u);
   fx.globalAlpha=clamp(alpha);fx.fillStyle='#ffeecc';fx.fillRect(X,Y,3.45,3.45);
   if(h>.927&&u>.16)flare(X,Y,7+4*b,clamp(alpha*.79));
   for(let i=1;i<=8;i++){
    let age=u-i*(.015+.037*d);if(age<0)break;
    let [xx,yy]=pos(age);
    line(X,Y,xx,yy,1.6+2.3*h,color,alpha*(1-i/9)*(.51+.65*f));
    if(i%2===0){fx.fillStyle=color;fx.globalAlpha=clamp(alpha*(1-i/9));fx.fillRect(xx+6*sin(d*60+i),yy+6*cos(a*60+i),2.2,2.2)}
    X=xx;Y=yy
   }
  }
 }
 pyros(3.32,341,318,345,'#38ccff','#b395ff',63);
 pyros(3.49,1545,304,365,'#ff9659','#ff5372',381);
 pyros(3.84,114,584,219,'#fa539b','#ffb14a',666);
 pyros(3.96,1791,583,224,'#9164ff','#42c8ff',1030);
 pyros(4.07,542,170,207,'#ffbf52','#ff7d65',1350);
 pyros(4.16,1359,137,195,'#fcba58','#ff66af',1857);
 let time=t-3.31;
 if(time>0&&time<1.6){
  let f=ease(time,0,.51)*(1-ease(time,.89,1.58));
  for(let [a,b,c,d,h] of motes.slice(0,1450)){
   let ang=tau*a+t*.5,rad=(452+347*b)*(1-.82*Math.exp(-time*4));
   let x=960+cos(ang)*rad,y=936+sin(ang)*rad*.116-75*d*d*time;
   line(x,y,x+sin(ang)*(.6+15*c),y-cos(ang)*2*c,1+2*h,h>.58?'#ffac56':'#ff65a3',f*(1-b)*d)
  }
 }
 for(let [at,y] of [[1.44,410],[2.716,432],[4.52,109]]){
  let pulse=Math.exp(-((t-at)**2)/.014);
  if(pulse<.008)continue;
  fx.save();fx.translate(960,y);fx.scale(1,.024);glow(0,0,910,'#ffc984',pulse*.95);fx.restore();
  line(120,y,1800,y,1.4,'#fff6ea',pulse*.55);
 }
}
