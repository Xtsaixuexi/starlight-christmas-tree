
'use strict';
const film=true,$=id=>document.getElementById(id);
const original=film?'':'<!doctype html>\n'+document.documentElement.outerHTML;
const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
let W,H,U,Y,ratio,spin=0,extra=0,drag=null,t0=performance.now(),last=0;
const shades=[
 ['樱花粉','#ff97c3',[1,.25,.53],0],
 ['星云紫','#bf92ff',[.54,.235,1],-58],
 ['冰川蓝','#73d8ff',[.105,.56,1],-132],
 ['薄荷绿','#68fbc9',[.105,1,.55],-191],
 ['香槟金','#ffce70',[1,.585,.1],65],
 ['圣诞红','#ff5361',[1,.058,.095],27]
];
let hue=0,prevHue=0,hueTime=-1,colorMix=1,dim=1;
function illuminate(n,progress=1){
 if(hue!==n){prevHue=hue;hue=n}
 colorMix=progress;
 let d=shades[n][3];
 for(let i=1;i<=4;i++)$('h'+i).style.filter='hue-rotate('+d+'deg)';
 document.documentElement.style.setProperty('--glow',shades[n][1]);
 if(!gl)canvas.style.filter='hue-rotate('+d+'deg)'
}
function setupPalette(){
 const panel=$('swatches'),toggle=$('palette');
 let cache='noel:color:'+key;
 try{illuminate(Number(localStorage.getItem(cache)??unpacked.hue??0))}catch{illuminate(unpacked.hue??0)}
 function update(){
  toggle.title=toggle.ariaLabel='切换树色 · '+shades[hue][0];
  Array.from(panel.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===hue)))
 }
 function popup(on){panel.hidden=!on;toggle.setAttribute('aria-expanded',String(on))}
 shades.forEach(([title,color],n)=>{
  let b=document.createElement('button');
  b.title=b.ariaLabel=title;b.style.setProperty('--swatch',color);
  b.onclick=()=>{
   natural=false;illuminate(n,0);hueTime=performance.now();update();keepDesign()
   try{localStorage.setItem(cache,String(hue))}catch{}
  };panel.append(b)
 });
 update();toggle.onclick=()=>popup(panel.hidden);
 document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target)&&!toggle.contains(e.target))popup(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')popup(false)});
}

// 星尘、螺旋丝带、心形树梢与落雪，坐标按树高归一
const canvas=$('sky'),gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,preserveDrawingBuffer:film});
let seed=139,rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const tau=Math.PI*2,cos=Math.cos,sin=Math.sin,normal=()=>rand()+rand()+rand()-1.5;
let data=[],ranges=[];
function dot(x,y,z,size,light,rose,type,flare=0){
 data.push(x,y,z,size,light,rose,type,rand()*6.28,flare);
}
function bunch(n,fn){for(let i=0;i<n;i++)fn(i)}
// Swept, softly drooping branch tips
let layers=[0,82,183,301,434,578,736,900];
for(let level=1;level<layers.length;level++){
 const end=layers[level], start=Math.max(0,layers[level-1]-end*.14), extent=12+end*.405;
 const n=60+level*28;
 bunch(n,j=>{
  let a=tau*(j+.3*rand())/n,s=normal(), bend=.115*normal(),spread=rand(),reach=extent*(.98+.049*s+.022*sin(a*9));
  let power=.35+.84*rand();
  bunch(54+level*9,()=>{
   let p=1-Math.pow(rand(),1.33),r=reach*(p+(1-p)*(level===1?0:.33+.22*spread));
   let ang=a+bend*p+.06*normal(),h=start+(end-start)*(.04+.96*Math.pow(p,.82))+normal()*(12+17*p)+s*11+8*sin(7*a+level);
   let hot=rand(),k=rand(), f=rand();
   dot(r*sin(ang),h,r*cos(ang),f<.003?23+rand()*22:f<.053?9+rand()*11:1.7+5*k*k,
    1.28*power*(hot<.05?1.45:.14+.66*rand())*(f<.053&&f>=.003?.24:1),.02+.45*rand(),0,f<.003?1:0);
  })
 })
}
bunch(10500,()=>{
 let u=Math.sqrt(rand()),a=rand()*tau,r=(u*394+12)*(1+.19*normal());
 dot(sin(a)*r,u*898+normal()*42,cos(a)*r,rand()*3+1,rand()*.64,.45,0)
});
bunch(26500,i=>{
 let u=rand(),a=u*tau*5.36+1.28, haze=i%5===1,swirl=sin(a*1.7);
 let r=(u*395+15)+normal()*15, h=10+u*876+normal()*(i%3?12:32)+swirl*4;
 dot(-sin(a)*r,h,cos(a)*r,haze?rand()*39+19:1.8+rand()*4,haze?.088:.25+.69*rand(),.68+rand()*.13,1);
});
bunch(3700,i=>{
 let a=rand()*tau, r=(i%2?1-.055*rand():Math.sqrt(rand()))+.052*normal(), x=16*sin(a)**3, y=13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a);
 dot(3.69*x*r+normal()*3,-(y+2.55)*3.36*r+normal()*3,normal()*25,i%14===0?14:1.1+rand()*3.3,i%14===0?.11:.18+rand()*.61,.51+rand()*.29,2,i%343===0?1:0)
});
bunch(31000,i=>{
 let a=rand()*tau,spread=i%5===0,r=spread?([315,475,668][i%3]+normal()*20):Math.pow(rand(),1.48)*1220;
 dot(r*sin(a),994+normal()*13,r*cos(a),1+rand()**2*4,(.05+rand()*.58)*(1-r/1520),.45+.53*rand(),3)
});
bunch(2180,i=>dot(rand(),rand(),rand(),i%24===0?9+rand()*17:.9+rand()**2*4.2,.18+rand()*1.15,rand()*.5,4,i%76===0?1:0))
const vertices=new Float32Array(data);data=null;
let paint;
if(gl){
 const program=gl.createProgram();
 function shader(kind,source){
  const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s);
 }
 shader(gl.VERTEX_SHADER,`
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
 }`);
 shader(gl.FRAGMENT_SHADER,`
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
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
 ['pos','style','info'].forEach((attr,i)=>{let a=gl.getAttribLocation(program,attr);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,i*12)});
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 let screenU=gl.getUniformLocation(program,'screen'),timeU=gl.getUniformLocation(program,'anim');
 const prevColor=gl.getUniformLocation(program,'previous'),nextColor=gl.getUniformLocation(program,'theme');
 paint=(t,spin)=>{
  gl.uniform3fv(prevColor,shades[prevHue][2]);gl.uniform3fv(nextColor,shades[hue][2]);
  gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform4f(screenU,W/U,H/U,Y/U,U*ratio);gl.uniform4f(timeU,t,spin,colorMix,dim);
  gl.drawArrays(gl.POINTS,0,vertices.length/9);
 }
 canvas.addEventListener('webglcontextrestored',()=>location.reload());
}else{
 const ctx=canvas.getContext('2d');
 paint=(t,spin)=>{
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.setTransform(U*ratio,0,0,U*ratio,canvas.width/2,Y*ratio);ctx.globalCompositeOperation='lighter';
  for(let i=0;i<vertices.length;i+=27){
   let [x,y,z,s,b,c,k,f]=vertices.subarray(i,i+8),a=k===1?spin*.76:spin;
   if(k<2||k===3){
    if(k!==3&&t<3.8-3*y/900)continue;
    let q=x*cos(a)+z*sin(a);z=z*cos(a)-x*sin(a);x=q;y+=z*.132;
    if(z<0&&k!==3)b*=.21;
   }else if(k===2){if(t<4)continue;y-=72;x*=1+.06*sin(t*3)}
   else{x=(x-.5)*W/U;y=(y*H/U+25*t)%(H/U)-Y/U}
   ctx.fillStyle=c>.7?'#ff80b1':'#ffe6fa';ctx.globalAlpha=Math.min(1,b*(.55+.39*sin(f+t*3)));
   ctx.fillRect(x,y,Math.min(4,s*.68),Math.min(4,s*.68))
  }
 }
}






// Original eight-bar music box miniature
const score=[[83,86,90,88,86,81],[79,83,86,83,81,-1],[76,79,83,86,90,91],[90,-1,88,86,81,-1],[83,86,91,90,86,83],[81,85,88,86,85,81],[79,83,86,88,81,78],[79,-1,86,83,79,-1]],bass=[[55,62,71],[52,59,67],[48,55,64],[50,57,66],[47,54,62],[45,52,61],[48,55,62],[43,50,59]];
const beat=.425,duration=beat*48;
function song(ctx,bus,when){
 function bell(n,at,g,low){
  for(const [factor,volume,decay] of (low?[[1,1,2.5],[2,.22,1.7]]:[[1,1,1.85],[2.004,.26,1.05],[3.99,.09,.61],[5.21,.04,.15]])){
   let osc=ctx.createOscillator(),amp=ctx.createGain();
   osc.frequency.value=440*2**((n-69)/12)*factor;osc.connect(amp);amp.connect(bus);
   amp.gain.setValueAtTime(0,at);amp.gain.linearRampToValueAtTime(g*volume,at+.009);amp.gain.exponentialRampToValueAtTime(.00001,at+decay);
   osc.start(at);osc.stop(at+decay+.01)
  }
 }
 score.forEach((bar,i)=>{let at=when+i*6*beat;bar.forEach((n,j)=>{if(n>=0)bell(n,at+j*beat,.105*(j%3?.76:1),false)});
 bass[i].forEach((n,j)=>bell(n,at+j*beat*.99,.094,true))})
}
let context,bus,timer;
$('sound').onclick=async()=>{
 if(!context){
  context=new AudioContext();bus=context.createGain();bus.gain.value=.7;bus.connect(context.destination);
  let at=context.currentTime+.05;function schedule(){if(at<context.currentTime+1){song(context,bus,at);at+=duration}}schedule();timer=setInterval(schedule,400);
  await context.resume()
 }else if(context.state==='running')await context.suspend();else await context.resume();
 const on=context.state==='running';$('sound').classList.toggle('active',on);$('sound').title=$('sound').ariaLabel=on?'暂停八音盒':'播放八音盒'
};

// Eight trees, each with an independent palette and geometry
const models=[
 ['樱花心语','Rosy Heart','ff79a6 fff1fc f2bc71 f55896',0,'✧'],
 ['极光丝绸','Aurora Silk','13eac1 5983ff bb4aff d4fff3',2,'✦'],
 ['冰晶雪松','Crystal Snow','64bcff f8ffff 94ebff 508dff',2,'❄'],
 ['红金冷杉','Classic Noel','16b76c 8fdb72 ffbc30 f91131',3,'★'],
 ['月下星河','Moonlit Waltz','5467fb 9d66ff ffbb46 fff0a9',1,'☾'],
 ['拐杖糖','Candy Cane','ff1335 fff9ed ff6184 60ffcd',5,'♡'],
 ['香槟珍珠','Champagne Pearls','df8030 ffe4a5 fffbf1 e49b83',4,'♢'],
 ['彩虹泡泡','Prism Pop','ff5382 ffe27e 28e8e6 b277ff',1,'◉']
];
const rainbow=['ff2254','ff8441','ffdd45','5aff87','26f4ff','3274ff','ad50ff','ff48c5'];
let design=0,natural=true,particles,ornaments=[],shaderRig,originalPaint=paint,live=-1,styleSince=0;
const parseColor=s=>[0,2,4].map(j=>parseInt(s.slice(j,j+2),16)/255);
const tones=models.map(v=>v[2].split(' ').map(parseColor)),prism=rainbow.map(parseColor);
function mixTone(a,b,v){return [a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v,a[2]+(b[2]-a[2])*v]}
function spectrum(k){let n=(k+80)%8,i=Math.floor(n);return mixTone(prism[i],prism[(i+1)%8],n-i)}
const decor=document.createElement('canvas');decor.style.cssText='position:absolute;inset:0;height:100%;width:100%;pointer-events:none;z-index:-1';canvas.after(decor);
const dc=decor.getContext('2d');
function geometry(m){
 let a=[],pal=tones[m],pi=Math.PI;seed=830+m*111;ornaments=[];
 const point=(x,y,z,w,c,b=1,kind=0)=>a.push(x,y,z,w,c[0],c[1],c[2],b,rand()*tau,kind);
 const ring=(ang,y,r,w,c,b=1,kind=0)=>point(sin(ang)*r,y,cos(ang)*r,w,c,b,kind);
 const orb=(ang,y,r,radius,c,mode='ball')=>ornaments.push([ang,y,r,radius,c,mode]);
 const spark=(ang,y,r,w,c)=>{ring(ang,y,r,w,c,1.15,1);ring(ang,y,r,w*1.3,c,.24)};
 const warm=[1,.62,.18],cream=[1,.91,.68];
 function garland(turns,bright){
  bunch(4600,i=>{
   let v=i/4600,h=34+830*v,t=1.2-v*tau*turns,r=45+h*.411;
   let y=h+8*sin(7*t);
   ring(t,y,r,2.5,bright,.7);
   if(i%17===0){ring(t,y,r,8,cream,2);ring(t,y,r,31,bright,.52)}
   if(i%79===0)spark(t,y,r,32,cream)
  })
 }
 if(m===1){
  // Translucent pleated veils
  for(let band=0;band<3;band++){
   for(let i=0;i<1120;i++){
    let u=i/1119,y=880*u,ang=u*9.6+band*tau/3;
    let r=(19+u*362)*(1+.08*sin(23*u+band*2));
    let base=mixTone(pal[0],pal[2],.5+.48*sin(u*7+band*2));
    for(let j=0;j<44;j++){
     let v=j/43,ang2=ang+v*2.05+.14*sin(13*u+v*9);
     let wave=sin(v*7+u*12+band*2);
     let h=y+u*(39*wave+22*cos(3*v))+normal()*2;
     let c=mixTone(base,pal[1],v*.55);
     let k=j==0||j==43;
     ring(ang2,h,r*(.93+.11*wave+.055*sin(v*22+u*7)),k?6:5.85,c,k?1.32:.158+.23*Math.cos(v*7)**8)
    }
    if(i%6===0)ring(ang,y,r,19,base,.08);
   }
  }
  bunch(11700,i=>{
   let u=rand(),t=u*9.6+(i%3)*tau/3+rand()*2.08,r=(20+366*u)*(1+.27*normal()),y=u*874+normal()*40;
   if(i%130==0)spark(t,y,r,36,pal[3]);else ring(t,y,r,1.5+rand()*4,pal[i%4],.7)
  });
 }else if(m===2||m===3){
  const snow=m===2;
  const tiers=snow?10:8;
  for(let k=0;k<tiers;k++){
   let u=(k+1)/tiers,len=42+u*(snow?347:359),end=u*897;
   const arms=12+Math.round(u*29);
   for(let j=0;j<arms;j++){
    const ang=tau*j/arms+1.4*k+rand()*.14;
    const tip=len*(.85+.18*rand()),rise=rand()*34;
    let hue0=mixTone(pal[0],pal[1],rand()*.35);
    for(let s=0;s<47;s++){
     let v=s/46,base=tip*v,drop=end-(1-v)**1.45*(108+u*112)-rise*v;
     let bright=.16+.66*v,wide=(1-v)*(.11*tip)+5;
     for(let f of [-1,1]){
      let length=wide*(.54+.7*rand());
      for(let i=0;i<7;i++){
       let p=i/7,bias=p*length*f;
       let rr=base+(p-.1)*length*.91+normal()*6,yy=drop-p*length*.63+normal()*10;
       let x=sin(ang)*rr+cos(ang)*bias,z=cos(ang)*rr-sin(ang)*bias;
       let c=snow?mixTone(hue0,pal[1],p*p*.95):hue0;
       point(x,yy,z,2.56+rand()*3.8,c,bright*(snow?.71:.66));
       if(i===6&&s%7===0)point(x,yy,z,6,c,.64);
      }
     }
    }
    if(j%3===0)spark(ang,end-rise,tip,24+rand()*22,snow?pal[2]:cream)
   }
   for(let j=0;j<2+k;j++){
    let h=end-38-24*rand();
    orb(tau*j/(2+k)+k*1.84,h,len*.85,11+rand()*13+u*8,snow?['e8fdff','87ddff','b3ceff'][j%3]:['ee0c25','ffd05d','c0072e','ed9f30'][(j+k)%4],snow?(j%2?'flake':'ball'):'ball')
   }
  }
  if(!snow){garland(5,warm); bunch(450,i=>{let v=rand(),r=40+345*v,t=i*2.39;ring(t,47+829*v,r,6,warm,1.6);ring(t,47+829*v,r,18,warm,.32)})}
  else bunch(820,i=>{let t=rand()*tau,u=rand();ring(t,u*905,(u*377+37)*(.77+rand()*.35),rand()*9+2,pal[1],1.07)})
 }else if(m===4){
  // Tapered elliptical orbits and suspended stars
  for(let i=0;i<8;i++){
   let y=60+i*113,r=56+i*45;
   for(let j=0;j<3400;j++){
    let t=j/3400*tau;
    let y0=y+sin(t+i*.82)*r*.17+9*sin(3*t);
    let c=pal[j%6?2:3];
    ring(t,y0+normal()*3,r+normal()*3,2.94,c,.78);
    if(j%3===0)ring(t,y0+normal()*13,r+.8+normal()*18,2+rand()*3,c,.42);
    if(j%4===0)ring(t,y0+8,r,11,warm,.034);
    if(j%270===0)spark(t,y0,r,47,pal[3]);
    if(j%(i<4?850:425)===0){
     let l=24+38*rand();
     for(let h=0;h<l;h++)ring(t,y0+h,r,1.45,cream,.88);
     orb(t,y0+l,r,9+rand()*10,'ffdc68','star');
    }
   }
  }
  bunch(38900,i=>{
   let v=Math.sqrt(rand()),t=rand()*tau,r=(v*358+8)*Math.sqrt(rand()),c=mixTone(pal[0],pal[1],rand());
   ring(t,896*v,r,rand()*4+2.1,c,.44+rand()*.59);
   if(i%71===0)ring(t,896*v,r,26,c,.09);
   if(i%201===0)spark(t,v*896,r,31,pal[1])
  })
 }else if(m===5){
  // Twin peppermint helices
  for(let i=0;i<2400;i++){
   let u=i/2400,y=u*861+18,t=16.4*u;
   for(let s=0;s<2;s++){
    let ang=t+s*pi,r=16+u*357;
    for(let j=0;j<31;j++){
     let p=j/31,tube=9+u*36,curve=tau*p;
     let d=cos(curve)*tube,h=y+sin(curve)*tube;
     let stripe=(u*27+p*.82)%1;
     let c=pal[stripe<.44?0:stripe>.8&&stripe<.86?2:1];
     ring(ang,h,r+d,4.1+rand()*3.1,c,stripe<.44?1.08:.49);
     if(j===3&&i%2===0)ring(ang,h,r+d,9,cream,.24)
    }
    if(i%30===0)spark(ang,y,r+19,28,pal[1])
   }
  }
  bunch(19800,i=>{let v=Math.sqrt(rand()),r=v*332*Math.sqrt(rand()),t=rand()*tau;
   ring(t,v*884,r,1+rand()*4,i%4?pal[2]:pal[3],.62)});
  bunch(115,i=>{let u=(i+.5)/115;orb(i*2.4,44+u*813,18+u*340,6+rand()*20,['ff2443','faebd3','43debb'][i%3])})
 }else if(m===6){
  for(let j=0;j<7;j++){
   let y=27+125*j,r=22+j*51;
   let count=14+j*5;
   for(let k=0;k<count;k++){
    let ang=tau*k/count+j*1.6;
    let end=101+32*cos(5*ang);
    for(let i=0;i<146;i++){
     let p=i/145,h=y+end*p,rr=r+49*p*p;
     ring(ang,h,rr,2.68,pal[0],1.23);
     if(i%14===0)ring(ang,h,rr,5.6,pal[1],1.25);
     if(i%28===0)ring(ang,h,rr,13,pal[1],.12)
    }
    orb(ang,y+end,r+49,5+4*(k%2),'fff4de');
    if(k%4===0)spark(ang,y+end,r+49,25,pal[2])
   }
   for(let k=0;k<3600;k++){
    let t=tau*k/3600,h=y+(101+32*cos(5*t)),rr=r+49;
    ring(t,h,rr,2.8,pal[1],.57);
    if(k%3===0)ring(t,h+normal()*10,rr+normal()*18,6,pal[3],.19);
    if(k%39===0)ring(t,h+11,rr,8,pal[2],1.6);
   }
  }
  bunch(25700,i=>{let v=rand(),r=v*320*Math.sqrt(rand());ring(rand()*tau,v*893,r,2.3+rand()*4,pal[i%4],.55)})
 }else if(m===7){
  for(let i=0;i<349;i++){
   let v=Math.sqrt((i+.5)/349),t=i*2.39996,r=20+v*351,rd=7+rand()*27;
   let c=spectrum(v*7.7+sin(3*t)*.61);
   orb(t,v*857+17,r,rd,c.map(k=>Math.floor(255*k).toString(16).padStart(2,'0')).join(''),'bubble')
  }
  bunch(32900,i=>{
   let v=Math.sqrt(rand()),t=rand()*tau,r=(v*362+17)*(.71+.32*rand());
   let c=spectrum(v*7.7+sin(3*t)*.61);
   ring(t,v*881,r,2+rand()*4,c,.73);
   if(i%251===0)spark(t,v*881,r,43,c);
  });
  bunch(8400,i=>{let v=i/8400,t=v*25.3,r=44+v*378;ring(t,v*880+normal()*6,r,3.6,spectrum(v*7.7),.84)})
 }
 let max=a.length,divisor=[0,11,14,12,8,13,8,6][m];
 for(let i=0;i<max;i+=divisor*10){
  if(a[i+3]>9)continue;
  a.push(a[i],a[i+1],a[i+2],a[i+3]*5.5,a[i+4]**1.45,a[i+5]**1.45,a[i+6]**1.45,.25*a[i+7],a[i+8],0)
 }
 bunch(19700,i=>{
  let t=rand()*tau,r=i%4?rand()**1.22*926:[326,448,609][i%3]+normal()*13;
  ring(t,998+normal()*11,r,1.3+rand()*3.3,pal[i%4],(.18+rand()*.68)*(1-r/1010),3)
 });
 bunch(1260,i=>point(rand(),rand(),rand(),i%13===0?11+rand()*8:1.1+rand()*4,pal[(i+1)%4],.25+rand()*.83,4));
 particles=new Float32Array(a);
}



function initRig(){
 const g=gl,pg=g.createProgram();
 function shader(type,text){let s=g.createShader(type);g.shaderSource(s,text);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));g.attachShader(pg,s)}
 shader(g.VERTEX_SHADER,`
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
 }`);
 shader(g.FRAGMENT_SHADER,`precision mediump float;
 varying vec3 rgb;varying float ray;
 void main(){vec2 p=abs(gl_PointCoord*2.-1.);float q=dot(p,p);
 float f=max(0.,exp(-q*4.8)-.008);
 if(ray>.5)f=exp(-q*83.)+exp(-q*4.)*.12+exp(-min(p.x,p.y)*53.-q*3.);
 gl_FragColor=vec4(rgb*f,max(rgb.r,max(rgb.g,rgb.b))*f*.54);}`);
 g.linkProgram(pg);if(!g.getProgramParameter(pg,g.LINK_STATUS))throw Error(g.getProgramInfoLog(pg));
 let v=g.createBuffer(),[fr,cl,col]=['frame','clock','ink'].map(k=>g.getUniformLocation(pg,k));
 const org=g.getParameter(g.CURRENT_PROGRAM),old=g.getParameter(g.ARRAY_BUFFER_BINDING);
 function bind(program,buffer,names,sizes,stride){
  g.useProgram(program);g.bindBuffer(g.ARRAY_BUFFER,buffer);let offset=0;
  names.forEach((s,i)=>{let a=g.getAttribLocation(program,s);g.enableVertexAttribArray(a);g.vertexAttribPointer(a,sizes[i],g.FLOAT,false,stride,offset);offset+=sizes[i]*4})
 }
 let last=null;
 return (t,a)=>{
  bind(pg,v,['pos','col','opt'],[4,4,2],40);
  if(last!==particles){g.bufferData(g.ARRAY_BUFFER,particles,g.STATIC_DRAW);last=particles}
  g.viewport(0,0,canvas.width,canvas.height);g.clear(g.COLOR_BUFFER_BIT);
  g.uniform4f(fr,W/U,H/U,Y/U,U*ratio);g.uniform4f(cl,t,a,natural?0:1,dim);
  g.uniform3fv(col,shades[hue][2]);
  g.drawArrays(g.POINTS,0,particles.length/10);
  bind(org,old,['pos','style','info'],[3,3,3],36)
 }
}
function dotCircle(c,x,y,r,f){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=f;c.fill()}
function star(c,x,y,r,col,n=5,z=.42){
 c.beginPath();
 for(let i=0;i<2*n;i++){let t=tau*i/(2*n),k=i%2?r*z:r;c.lineTo(x+k*sin(t),y-k*cos(t))}
 c.closePath();c.fillStyle=col;c.fill()
}
function ice(c,r,col){
 c.strokeStyle=col;c.lineCap='round';c.lineWidth=r*.064;
 for(let j=0;j<6;j++){
  c.rotate(tau/6);c.beginPath();c.moveTo(0,0);c.lineTo(0,-r);
  for(let p of [.32,.63])for(let s of [-1,1]){c.moveTo(0,-r*p);c.lineTo(s*r*.205,-r*(p+.18))}
  c.stroke();dotCircle(c,0,-r,r*.06,col)
 }
}
const sprites=new Map();
function globe(c,x,y,r,s,bubble){
 let k=s+bubble,el=sprites.get(k);
 if(!el){
  el=document.createElement('canvas');el.width=el.height=128;let q=el.getContext('2d');q.translate(64,64);
  let g=q.createRadialGradient(-17,-24,2,0,0,56);
  if(bubble){
   g.addColorStop(0,'#0b093363');g.addColorStop(.59,'#'+s+'36');g.addColorStop(.84,'#'+s+'ca');g.addColorStop(.96,'#fff7f5cc');g.addColorStop(1,'#'+s)
  }else{
   g.addColorStop(0,'#fffbee');g.addColorStop(.11,'#'+s);g.addColorStop(.27,'#'+s);g.addColorStop(.69,'#'+s);g.addColorStop(1,'#24102f')
  }
  dotCircle(q,0,0,56,g);
  let l=q.createLinearGradient(0,-54,0,54);
  l.addColorStop(0,'#fffcfa97');l.addColorStop(.31,'#fff8ff03');l.addColorStop(.74,'#1b061d7b');l.addColorStop(1,'#ffdb9585');
  dotCircle(q,0,0,56,l);
  q.lineWidth=6;q.strokeStyle='#ffffffc0';q.beginPath();q.arc(0,1,43,3.63,4.55);q.stroke();
  q.lineWidth=3;q.beginPath();q.arc(0,2,45,.7,1.39);q.stroke();
  dotCircle(q,-19,-24,6,'#fffde8');dotCircle(q,-9,-30,2,'#fff');
  sprites.set(k,el);
 }
 c.drawImage(el,x-r*1.15,y-r*1.15,r*2.3,r*2.3)
}
function topArt(t,m,gloss){
 const c=dc;
 c.save();c.translate(0,-60+3*sin(t*1.8));c.scale(1+.038*sin(t*3),1+.038*sin(t*3));
 c.shadowColor=gloss;c.shadowBlur=U*ratio*27;
 const satin=c.createLinearGradient(-51,-38,43,52);['#fff4c1','#df8619','#fff7c0','#e89521','#fff0b4'].forEach((v,i)=>satin.addColorStop(i/4,v));
 if(m===1){
  c.rotate(.23*sin(t));star(c,0,0,86,'#8bfff6',8,.23);star(c,0,0,56,'#fff',4,.27);
  c.rotate(t*.5);for(let i=0;i<12;i++){c.rotate(tau/12);dotCircle(c,0,66,2.24,'#e9fbff')}
 }else if(m===2){c.rotate(t*.13);ice(c,72,'#e2faff');star(c,0,0,20,'#fff',6,.65)}
 else if(m===3){star(c,0,0,78,satin);c.shadowBlur=0;star(c,0,0,58,'#ffdda2');for(let i=0;i<5;i++){c.rotate(tau/5);c.beginPath();c.moveTo(0,0);c.lineTo(0,-73);c.lineTo(18,-25);c.fillStyle='#b4550b9a';c.fill()}}
 else if(m===4){
  c.rotate(-.41);c.beginPath();c.arc(0,0,67,.6,4.95);c.bezierCurveTo(-22,-41,-17,49,55,38);c.fillStyle=satin;c.fill();star(c,29,-2,30,'#fff6c9',4,.31);star(c,58,-35,13,'#fff6c9',4,.3)
 }else if(m===5){
  let red=c.createLinearGradient(0,-52,0,40);['#fff2df','#fa2941','#af0022','#ff6780','#bb0023'].forEach((s,i)=>red.addColorStop(i/4,s));
  for(let j=0;j<2;j++){
   c.scale(-1,1);c.beginPath();c.moveTo(-3,0);c.quadraticCurveTo(39,3,46,69);c.lineTo(27,56);c.lineTo(13,67);c.quadraticCurveTo(17,30,-3,0);c.fillStyle=red;c.fill();
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(53,-70,99,-69,84,8);c.bezierCurveTo(78,44,23,21,0,0);c.fillStyle=red;c.fill();
   c.beginPath();c.moveTo(12,0);c.quadraticCurveTo(61,-33,74,0);c.quadraticCurveTo(64,20,12,0);c.fillStyle='#810f2a';c.fill()
  }
  globe(c,0,1,23,'ff1941',false)
 }else if(m===6){
  c.beginPath();c.moveTo(0,-74);c.lineTo(45,-3);c.lineTo(0,72);c.lineTo(-45,-3);c.closePath();c.strokeStyle=satin;c.lineWidth=6;c.stroke();
  star(c,0,0,41,'#fff5db',4,.26);dotCircle(c,0,0,12,'#fff')
 }else if(m===7){
  c.rotate(-.42);globe(c,0,0,55,'bb4dff',true);c.beginPath();c.ellipse(0,0,92,17,0,-.53,piValue()+.53);c.strokeStyle='#ffdb74';c.lineWidth=6;c.stroke();star(c,61,13,18,'#fff7d4',4,.29);function piValue(){return Math.PI}
 }
 c.restore()
}
paint=(t,a)=>{
 if(decor.width!==canvas.width||decor.height!==canvas.height){decor.width=canvas.width;decor.height=canvas.height}
 dc.setTransform(1,0,0,1,0,0);dc.clearRect(0,0,decor.width,decor.height);
 if(design===0){originalPaint(t,a);return}
 if(live!==design){geometry(design);live=design}
 let c=dc,s=U*ratio;
 c.setTransform(s,0,0,s,canvas.width/2,Y*ratio);
 if(gl){if(!shaderRig)shaderRig=initRig();shaderRig(t,a)}
 else{
  let g=canvas.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);
  c.globalCompositeOperation='lighter';
  let tint=natural?tones[design]:[parseColor(shades[hue][1].slice(1))];
  for(let i=0;i<particles.length;i+=30){
   let q=particles,x=q[i]*cos(a)+q[i+2]*sin(a),y=q[i+1]+.119*(q[i+2]*cos(a)-q[i]*sin(a));
   if(q[i+9]===4||t<3-3*y/900)continue;
   let w=Math.min(5,q[i+3]*.72);c.globalAlpha=clamp(q[i+7]*.75);c.fillStyle=natural?'rgb('+[q[i+4],q[i+5],q[i+6]].map(k=>k*255)+')':shades[hue][1];c.fillRect(x,y,w,w)
  }
  c.globalCompositeOperation='source-over'
 }
 const list=ornaments.map(([id,y,r,rad,clr,kind])=>[sin(id+a)*r,y,cos(id+a)*r,rad,clr,kind]).filter(q=>q[2]>-14).sort((a,b)=>a[2]-b[2]);
 for(let [x,h,z,r,clr,kind] of list){
  let y=h+.119*z;
  c.globalAlpha=clamp((t-(1-h/900)*2.8-.6)*1.34)*clamp(.35+z/76)*dim;
  let color=natural?clr:shades[hue][1].slice(1);
  if(kind==='flake'){c.save();c.translate(x,y);ice(c,r*1.15,'#fff');c.restore()}
  else if(kind==='star'){c.save();c.translate(x,y);c.rotate(.18*sin(t*2+x));star(c,0,0,r,'#ffed9e');c.restore()}
  else globe(c,x,y,r,color,kind==='bubble');
 }
 c.globalAlpha=dim*clamp(t-3.68);topArt(t,design,shades[hue][1]);c.globalAlpha=1;
}


const lines=['// Christmas Eve','const tree = new Pine();','','const light = gift.open();','await light.spiral();','const dust = light.scatter();','await dust.gather();','','tree.formFrom(dust);','','await dust.trace(ribbon);','tree.tip = heart(dust);','write("Merry Christmas");'];
const rows=lines.map((s,i)=>{
 let el=document.createElement('div'); $('source').append(el);
 el.innerHTML='<small>'+String(i+1).padStart(2,' ')+'</small>'+s.replace(/(const|new|await)/g,'<b>$1</b>').replace(/(".*")/,'<mark>$1</mark>').replace(/(\/\/.*)/,'<i>$1</i>');
 return el;
});rows.at(-1).className='last';
const colors=[['#eed1ff','#9969a7','#fff4d6','#bd854b'],['#fff2dc','#d29790','#fd9bb9','#b33364'],['#ffb4ce','#c14778','#fff1cc','#c6854e'],['#f6ddff','#b18db8','#ff9bbb','#b33469'],['#ffdddb','#d16c82','#fff5dc','#ba865c']];
const boxes=colors.map(([a,b,c,d],i)=>{
 let el=document.createElement('button');el.className='box';$('boxes').append(el);
 el.innerHTML=`<svg viewBox="-55 -70 110 125" aria-hidden="true"><defs>
 <linearGradient id="a${i}" x2="80%" y2="100%"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
 <linearGradient id="b${i}"><stop stop-color="${d}"/><stop offset=".4" stop-color="${c}"/><stop offset=".7" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>
 <radialGradient id="sh${i}"><stop stop-color="#1c0018"/><stop offset="1" stop-color="#1c0018" stop-opacity="0"/></radialGradient></defs>
 <ellipse cy="36" rx="63" ry="15" fill="url(#sh${i})"/>
 <g transform="scale(${[.76,.86,1,.78,.82][i]} 1)">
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
 el.onclick=()=>show(i);
 return el
});
function resize(){
 W=1920;H=1080;let portrait=W/H<=1.28;
 ratio=Math.min(devicePixelRatio||1,2,2700/Math.max(W,H));U=portrait?Math.min(W/949,H/1660):Math.min(H/1310,W/1970);
 Y=portrait?H*.56-450*U:H*.48-432*U;
 canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);
 [ -72,433,994,979 ].forEach((h,i)=>{let el=$('h'+(i+1));el.style.top=(Y+U*h)+'px';el.style.fontSize=U+'px'});
 const G=portrait?Math.min(W/680,U*1.24):U;
 boxes.forEach((el,i)=>{
  let size=G*[.87,1,1.12,.95,.9][i];
  el.style.fontSize=size+'px';el.style.left=(i-2)*G*133+'px';
  el.style.top=Y+U*1006-G*(i-2)**2*10+'px'
 });
 if(!portrait)$('source').style.fontSize=Math.min(W*.0114,H*.021)+'px';
}
resize();addEventListener('resize',resize);
function draw(t){
 if(hueTime>=0)colorMix=clamp((performance.now()-hueTime)/520);spin=extra+t*.162;paint(t,spin);
 rows.forEach((r,i)=>{r.style.opacity=clamp((t-i*.36)*3)*.9});
 $('greeting').style.opacity=clamp((t-3.65)*.7);
 $('h1').style.opacity=clamp(t-3.85)*(.82+.18*sin(t*3));
 $('h2').style.opacity=clamp(t*.35);
 $('h3').style.opacity=.82+.16*sin(t*2);
 $('h4').style.opacity=.77+.2*cos(t*2);
}
if(film){$('tools').hidden=$('tip').hidden=true}
else{
 function frame(now){
  if(now-last>15){draw(Math.max(0,(now-t0)/1000));last=now}
  requestAnimationFrame(frame)
 }
 $('again').onclick=()=>{t0=performance.now();extra=0};
 $('stage').onpointerdown=e=>{if(e.target.closest('button'))return;drag=[e.clientX,extra];$('stage').setPointerCapture(e.pointerId)};
 $('stage').onpointermove=e=>{if(drag)extra=drag[1]+(e.clientX-drag[0])*.009};
 $('stage').onpointerup=$('stage').onpointercancel=()=>drag=null;
 t0=performance.now();requestAnimationFrame(frame)
}
const defaults=[
 ['初雪','想和你一起看今年的初雪。\n如果雪来得太晚，\n就先把这一场送给你。'],
 ['口袋里的暖冬','天冷的时候，\n我的左边口袋留给你的右手。'],
 ['写给你','我把想说的话藏进了这棵树。\n每一颗星星亮起来的时候，\n都是我又想了你一次。\n\n圣诞快乐，我喜欢你。'],
 ['下一站','下次见面，去散散步吧。\n走到路灯亮起，\n再绕一点远路回家。'],
 ['许个愿','希望很多年以后的圣诞夜，\n我还可以凑到你耳边，\n问你今年想要什么礼物。']
].map(([title,note])=>({title,note,items:[]}));
const pack=$('packed').textContent;
const unpacked=pack==='EMPTY'?{id:'snow-v1',gifts:defaults}:JSON.parse(decodeURIComponent(escape(atob(pack))));
let gifts=unpacked.gifts,current=0,draft=[],db,toastTimer,dirty=false;
const card=$('card'),editor=$('editor'),read=$('read');
function toast(text){clearTimeout(toastTimer);$('msg').textContent=text;$('msg').hidden=false;toastTimer=setTimeout(()=>$('msg').hidden=true,3800)}
function labels(){boxes.forEach((el,i)=>{el.querySelector('span').textContent=el.title=gifts[i].title;el.ariaLabel='打开礼物 · '+gifts[i].title})}
labels();
const key=location.pathname+':'+unpacked.id;
async function recover(){
 try{
 db=await new Promise((yes,no)=>{
 let req=indexedDB.open('StarlitSnow',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('letters');
 req.onsuccess=()=>yes(req.result);req.onerror=no
 });
 let req=db.transaction('letters').objectStore('letters').get(key);
 req.onsuccess=()=>{if(req.result&&!dirty&&editor.hidden){gifts=req.result;labels();if(card.open)show(current)}}
 }catch{db=null}
}
const designKey='noel:design:'+key;
function keepDesign(){
 try{localStorage.setItem(designKey,JSON.stringify({design,natural}))}catch{}
 markDesign()
}
function recolorBoxes(){
 const palette=natural?models[design][2].split(' '):[shades[hue][1].slice(1),'fff7dc',shades[hue][1].slice(1),'fff3ed'];
 const col=s=>'#'+s;
 function tone(s,f){return col(parseColor(s).map(v=>Math.floor((f<0?v*(1+f):v+(1-v)*f)*255).toString(16).padStart(2,'0')).join(''))}
 boxes.forEach((box,i)=>{
  let paper=palette[[1,0,3,1,0][i]],bow=palette[[0,2,2,3,2][i]];
  if(design===3&&natural){paper=['137753','e41232','cc0e22','178656','fff3ce'][i];bow=i===4?'d01424':'ffb43d'}
  let colors=[tone(paper,.58),tone(paper,-.27),tone(bow,-.48),tone(bow,.53)];
  let stops=box.querySelectorAll('linearGradient stop');
  [0,1,2,3,3,2].forEach((v,j)=>stops[j].setAttribute('stop-color',colors[v]));
  const paths=box.querySelectorAll('svg path');paths[6].setAttribute('fill',colors[0]);
 });
}
function markDesign(){
 document.querySelectorAll('#catalog button[data-idx]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===design)));
 document.querySelectorAll('#swatches button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===hue&&!natural)));
 $('styles').title='圣诞树造型 · '+models[design][0];
 $('palette').title=$('palette').ariaLabel='切换树色 · '+(natural?'原配色':shades[hue][0]);
 recolorBoxes()
}
function setupDesign(){
 const pane=$('catalog'),toggle=$('styles');
 let pref=unpacked;
 try{pref=JSON.parse(localStorage.getItem(designKey))||pref}catch{}
 design=Number.isInteger(pref.design)&&models[pref.design]?pref.design:0;
 natural=pref.natural??(hue===0);
 if(natural)illuminate(models[design][3]);
 pane.innerHTML='<div>选择造型 <small>水滴图标可另选颜色</small></div>';
 models.forEach(([name,sub,colors,swatch,icon],i)=>{
  const b=document.createElement('button'),stops=colors.split(' ');
  b.setAttribute('data-idx',i);b.style.setProperty('--shade','#'+stops[0]);
  b.innerHTML='<span>'+icon+'</span>'+name+'<i>'+stops.map(v=>'<em style="background:#'+v+'"></em>').join('')+'</i>';
  b.onclick=()=>{
   design=i;natural=true;illuminate(swatch);hueTime=-1;
   keepDesign();pane.hidden=true;toggle.setAttribute('aria-expanded','false');
   if(performance.now()-t0<5200)t0=performance.now()-5200
  };pane.append(b)
 });
 toggle.onclick=()=>{pane.hidden=!pane.hidden;toggle.setAttribute('aria-expanded',String(!pane.hidden))};
 document.addEventListener('pointerdown',e=>{if(!pane.contains(e.target)&&!toggle.contains(e.target)){pane.hidden=true;toggle.setAttribute('aria-expanded','false')}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){pane.hidden=true;toggle.setAttribute('aria-expanded','false')}});
 markDesign();
}


if(!film){recover();setupPalette();setupDesign()}
function storeLetters(){
 return new Promise((yes,no)=>{
 if(!db)return no();
 let tx=db.transaction('letters','readwrite');
 tx.objectStore('letters').put(gifts,key);
 tx.oncomplete=yes;tx.onerror=tx.onabort=no
 })
}
function show(i){
 current=i;const gift=gifts[i];
 $('serial').textContent='Gift  0'+(i+1);
 $('heading').textContent=gift.title;$('note').textContent=gift.note;
 $('files').replaceChildren();
 for(const file of gift.items){
  const type=file.data.split(';')[0].slice(5),tag=/^image\/(png|jpg|jpeg|webp|gif|avif|bmp)$/.test(type)?'img':type.startsWith('video/')?'video':type.startsWith('audio/')?'audio':'';
  if(tag){let el=document.createElement(tag);el.controls=true;el.preload='metadata';el.playsInline=true;el.src=file.data;el.alt=file.name;$('files').append(el)}
  const a=document.createElement('a');a.textContent=file.name;a.href=file.data;a.download=file.name;$('files').append(a)
 }
 editor.hidden=true;read.hidden=false;
 if(!card.open)card.showModal();card.scrollTop=0;
}
function drawList(){
 $('listing').replaceChildren();
 draft.forEach((file,i)=>{
  const row=document.createElement('div'),b=document.createElement('button');
  row.textContent=file.name+' · '+(file.size/1048576).toFixed(2)+' MB';b.type='button';b.textContent='移除';
  b.onclick=()=>{draft.splice(i,1);drawList()};if(/^data:image\/(png|jpeg|jpg|webp|gif|avif|bmp);/.test(file.data)){let preview=document.createElement('img');preview.src=file.data;row.prepend(preview)}
  row.append(b);$('listing').append(row)
 })
}
$('close').onclick=()=>card.close();
card.onclose=()=>{$('files').replaceChildren();editor.hidden=true;draft=[]};
card.onclick=e=>{if(e.target===card&&editor.hidden){const r=card.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)card.close()}};
$('next').onclick=()=>show((current+1)%5);
$('cancel').onclick=()=>show(current);
$('edit').onclick=()=>{
 const g=gifts[current];$('files').replaceChildren();read.hidden=true;editor.hidden=false;
 $('heading').textContent='装入礼物';$('name').value=g.title;$('words').value=g.note;$('err').textContent='';
 draft=g.items.slice();drawList();card.scrollTop=0;
};
function readFile(file){
 return new Promise((yes,no)=>{const r=new FileReader();r.onload=()=>yes({name:file.name,size:file.size,data:r.result});r.onerror=no;r.readAsDataURL(file)})
}
$('pick').onchange=async e=>{
 const files=Array.from(e.target.files);e.target.value='';
 let used=[...draft,...files,...gifts.filter((_,i)=>i!==current).flatMap(g=>g.items)].reduce((a,x)=>a+x.size,0);
 if(used>20971520){$('err').textContent='附件总计超过 20 MB，请选择小一点的文件。';return}
 $('keep').disabled=true;$('err').textContent='正在装入…';
 const dest=draft;
 try{const chosen=await Promise.all(files.map(readFile));if(dest===draft){draft.push(...chosen);drawList();$('err').textContent=''}}
 catch{$('err').textContent='文件未能读入，请重新选择。'}
 finally{$('keep').disabled=false}
};
editor.onsubmit=async e=>{
 e.preventDefault();if($('keep').disabled)return;
 const title=$('name').value.trim();if(!title){$('err').textContent='给礼物起个名字吧。';return}
 gifts[current]={title,note:$('words').value,items:draft.slice()};dirty=true;labels();card.close();
 try{await storeLetters();toast('已保存在此浏览器。点右上角下载，可带走全部礼物。')}
 catch{toast('浏览器未能持久保存，请立即点右上角下载备份。')}
};
$('save').onclick=()=>{
 const id=Date.now()+'-'+Math.random().toString(36).slice(2);
 const bytes=new TextEncoder().encode(JSON.stringify({id,gifts,hue,design,natural}));let text='';
 for(let j=0;j<bytes.length;j+=24576)text+=btoa(String.fromCharCode(...bytes.subarray(j,j+24576)));
 const html=original.replace(/(<script type="application\/json" id="packed">)[^<]*/,(_,tag)=>tag+text);
 const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');
 a.href=url;a.download='送给你的圣诞树.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
 toast('已生成含全部留言和附件的网页，请只发给想送的人。')
};

const view=$('view'),guide=$('guide'),handButton=$('hand');
let trackerPromise,stream,running=false,session=0,hover=-1,xPos=.5,armed=false,lastSeen=0,lastPinch=-2000,held=0;
async function loadHands(){
 const packed=BUNDLED_CAMERA;
 const [model,vision,loader,wasm]=await Promise.all(packed.map(async value=>{
  let raw=Uint8Array.from(atob(value),c=>c.charCodeAt(0));
  return await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 }));
 const url=(data,type='text/javascript')=>URL.createObjectURL(new Blob([data],{type}));
 const {HandLandmarker}=await import(url(vision));
 return HandLandmarker.createFromOptions({wasmLoaderPath:url(loader),wasmBinaryPath:url(wasm,'application/wasm')},
 {baseOptions:{modelAssetBuffer:new Uint8Array(model),delegate:'CPU'},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.5,minTrackingConfidence:.5,minHandPresenceConfidence:.5})
}
function hoverGift(n){hover=n;boxes.forEach((el,i)=>el.classList.toggle('chosen',i===n))}
function stopCamera(){
 ++session;running=false;stream?.getTracks().forEach(t=>t.stop());stream=null;
 view.srcObject=null;view.hidden=guide.hidden=true;
 handButton.classList.remove('active');handButton.title=handButton.ariaLabel='开启手势识别';
 hoverGift(-1);armed=false;held=0;lastSeen=0
}
function gesture(points,now){
 if(!points){
  if(now-lastSeen>420){hoverGift(-1);armed=false;held=0;guide.textContent='请把手掌放在镜头前'}
  return
 }
 let x=1-(points[0].x+points[5].x+points[9].x+points[17].x)/4;
 let prev=xPos;
 xPos=now-lastSeen>420?x:.62*xPos+.38*x;
 if(now-lastSeen<420&&!card.open)extra+=(xPos-prev)*3.2;
 lastSeen=now;
 const distance=(i,j)=>Math.hypot((points[i].x-points[j].x)*(view.videoWidth/view.videoHeight||1),points[i].y-points[j].y);
 const pinch=distance(4,8)/Math.max(.025,distance(5,17));
 let ix=clamp((xPos-.18)/.64*5,0,4.99);
 if(!card.open&&(hover<0||ix<hover-.12||ix>hover+1.12))hoverGift(Math.floor(ix));
 guide.textContent=card.open?'松开手指，再捏合关闭礼物':'左右移手选礼物 · 拇指和食指捏合打开';
 if(!editor.hidden){armed=false;held=0;return}
 if(pinch>.58){armed=true;held=0}
 if(pinch>.37)held=0;
 if(armed&&pinch<.34&&++held>=2&&now-lastPinch>700){
  lastPinch=now;armed=false;held=0;
  if(card.open)card.close();else if(hover>=0)show(hover)
 }
}
handButton.onclick=async()=>{
 if(running){stopCamera();return}
 running=true;const id=++session;
 handButton.classList.add('active');handButton.title=handButton.ariaLabel='关闭手势识别';
 guide.hidden=false;guide.textContent='请允许摄像头访问，画面仅在本机识别';
 try{
  let media=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
  if(id!==session){media.getTracks().forEach(t=>t.stop());return}
  stream=media;stream.getVideoTracks()[0].onended=()=>{if(session===id)stopCamera()};
  view.srcObject=stream;view.hidden=false;await view.play();
  if(id!==session)return;
  guide.textContent='正在启动本地手势识别…';
  const tracker=await (trackerPromise??=loadHands().catch(e=>{trackerPromise=null;throw e}));
  let prev=-1;
  function track(){
   if(id!==session)return;
   try{
    const now=performance.now();
    if(view.readyState>=2&&prev!==view.currentTime){
     prev=view.currentTime;const p=tracker.detectForVideo(view,now).landmarks[0];
     gesture(p,now);
    }
    setTimeout(track,55)
   }catch(e){stopCamera();toast('识别中断，请重新开启手势模式。');console.error(e)}
  }
  track()
 }catch(e){
  if(id!==session)return;stopCamera();console.error(e);
  toast(e.name==='NotAllowedError'?'请在浏览器允许摄像头访问，再点手掌图标。':e.name==='NotFoundError'?'未发现摄像头，可以直接点击礼物。':'手势启动失败，请在新版 Chrome 或 Edge 中打开，并检查摄像头。')
 }
};
addEventListener('pagehide',stopCamera);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)stopCamera()});
