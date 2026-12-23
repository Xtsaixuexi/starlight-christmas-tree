// Procedural ridges, conifers and reflected lights
const portrait=innerHeight>innerWidth,pw=innerWidth,ph=innerHeight,cx=pw/2,baseLine=portrait?1362:973;
function plane(w=pw,h=ph){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
const lake=plane(),land=plane(pw,baseLine),starscape=lake.getContext('2d');
lake.id='alps';lake.style='position:absolute;inset:0;pointer-events:none';document.body.insertBefore(lake,stage);
function halo(ctx,x,y,r,c,v){
 let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(.26,c+'63');g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.globalAlpha=clamp(v);ctx.fillRect(x-r,y-r,r*2,r*2)
}
function vista(){
 const ctx=land.getContext('2d'),R=ran;
 let random=Array.from({length:3507},()=>R()-.5);
 function ridge(x){
  let v=0;
  for(let i=0;i<9;i++){
   let u=x/(1<<i)+331*i,a=Math.floor(u);
   v+=(random[a%3507]*(1-u+a)+random[(a+1)%3507]*(u-a))*Math.pow(1.55,i)
  }
  return v
 }
 function fir(x,y,h,c,shine){
  ctx.fillStyle=c;ctx.fillRect(x-h*.011,y-h,h*.022,h);
  for(let i=0;i<16;i++){
   let f=(i+1)/17,w=h*f*(.13+.12*R()),b=y-h+h*f*.92;
   for(let s of [-1,1]){
    ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,b-h*.14);ctx.lineTo(x+s*w,b);ctx.lineTo(x,b-h*.014);ctx.fill();
    if(R()<.7){ctx.strokeStyle=shine;ctx.lineWidth=.5+h*.011;ctx.beginPath();ctx.moveTo(x,b-h*.121);ctx.lineTo(x+s*w,b);ctx.stroke()}
   }
  }
 }
 let m=portrait?1:0.53;
 for(let j=0;j<3;j++){
  let heights=[];
  for(let x=0;x<pw;x++){
   const n=x/pw,edge=Math.abs(n*2-1);
   let peak=0;
   for(let [a,h] of [[.032,394],[.13,308],[.29,218],[.51,100],[.73,201],[.863,355],[1,438]])peak=Math.max(peak,h-Math.abs(n-a+.054*j)*1700);
   heights.push(baseLine-((1-j*.27)*(peak+52+ridge(x+385*j)*1.92)+18)*m)
  }
  for(let x=0;x<pw;x++){
   let y=heights[x],hi=baseLine-y,light=(heights[Math.max(0,x-12)]-y)*.028;
   let g=ctx.createLinearGradient(0,y,0,baseLine);
   g.addColorStop(0,['#607ab0','#384e78','#23395f'][j]);g.addColorStop(1,['#243757','#172643','#10213a'][j]);
   ctx.fillStyle=g;ctx.fillRect(x,y,1,hi);
   for(let i=0;i<hi*.78;i+=2){
    let z=x+i*.36,sh=ridge(z+j*386)-ridge(z+8+j*386);
    let br=(.12+light*.38+.048*sh+.19*R())*(1-i/(hi*.77));
    ctx.globalAlpha=clamp(Math.abs(br));ctx.fillStyle=br>0?'#d1e7ff':'#04081c';ctx.fillRect(x,y+i,1,2.1)
   }
   ctx.globalAlpha=1;
  }
 }
 for(let k=0;k<3;k++){
  for(let i=0;i<pw*.24;i++){
   let x=R()*pw,edge=Math.abs(x/cx-1);
   let y=baseLine-((.3+edge*edge)*81*(1-k*.37)+7*sin(.028*x+2*k)+R()*12)*m;
   fir(x,y,(11+33*R()*edge+13*k)*m,['#162741','#0d1b36','#090f22'][k],'#a3c9ff52')
  }
 }
 for(let x=0;x<pw;x++){
  let h=(26+6*sin(x*.021)+4*sin(x/21)+R()*3)*m;
  ctx.fillStyle='#283755';ctx.fillRect(x,baseLine-h,1,h);ctx.fillStyle='#91a4c8';ctx.fillRect(x,baseLine-h,1,R()*2)
 }
 for(let i=0;i<27;i++){
  let x=(i%2?pw:0)+(i%2?-1:1)*R()*pw*.31,y=baseLine-(18+R()*23)*m,w=(10+R()*36)*m;
  ctx.fillStyle='#12101d';ctx.fillRect(x-w*.5,y-w*.51,w,w*.6);
  ctx.beginPath();ctx.moveTo(x-w*.62,y-w*.49);ctx.lineTo(x,y-w);ctx.lineTo(x+w*.62,y-w*.49);ctx.fill();ctx.strokeStyle='#b1c9ef';ctx.lineWidth=3*m;ctx.stroke();
  for(let a of [-.26,0,.26]){
   if(R()<.18)continue;
   halo(ctx,x+w*a,y-.25*w,w*.43,'#ff923e',.82);
   ctx.globalAlpha=1;ctx.fillStyle='#ffe5a7';ctx.fillRect(x+w*a-2,y-.31*w,w*.115,w*.16)
  }
 }
 for(let i=0;i<40;i++){
  let x=R()**2*pw*.255;if(i%2)x=pw-x;
  fir(x,baseLine-2-R()*24*m,(30+R()*76)*m,'#080f20','#a2c7fa85')
 }
}
vista();
const skySnow=Array.from({length:2300},()=>[ran(),ran(),ran(),ran(),ran()]);
function alpine(t,tint,gain,orb){
 let c=starscape,y=baseLine;
 c.globalCompositeOperation='source-over';c.globalAlpha=1;
 let sky=c.createLinearGradient(0,0,0,y);
 sky.addColorStop(0,'#030612');sky.addColorStop(.53,'#090d27');sky.addColorStop(.92,'#233762');sky.addColorStop(1,'#1f2a49');c.fillStyle=sky;c.fillRect(0,0,pw,ph);
 c.globalCompositeOperation='lighter';
 halo(c,cx,y*.55,pw*.74,tint,.105);
 for(let j=0;j<2;j++){
  for(let i=0;i<pw;i+=3){
   let x=i/pw,h=105+128*(.5+.5*sin(x*12+t*.39+j));
   let col=j?'#8067fc':'#13e9ce',w=y*(.442+j*.068+.13*sin(x*5.6+.37*t+j)+.024*sin(x*21.-t*.49+j));
   let g=c.createLinearGradient(0,w-2*h,0,w+.22*h);g.addColorStop(0,col+'00');g.addColorStop(.61,col+'6c');g.addColorStop(.85,col);g.addColorStop(1,col+'00');
   c.fillStyle=g;c.globalAlpha=(.12+.18*(.5+.5*sin(i*.183+sin(.43*i)*.52+t*.27)))*(.55+.45*cos(x*5+j*3.14))*(portrait?1:.43);c.fillRect(i,w-2*h,3,h*2.23)
  }
 }
 for(let [a,b,f,h,k] of skySnow){
  let X=pw*a+11*sin(.77*t+b*7),Y=(y*b+t*(5+28*h))%y;
  c.globalAlpha=(.19+.81*f)*(.54+.46*cos(a*175+h*t*3));
  c.fillStyle=k>.67?'#ffcf99':'#c4ddff';c.fillRect(X,Y,1+f*2,1+f*2);
  if(k>.986)halo(c,X,Y,6+f*19,tint,.33*h)
 }
 c.globalAlpha=1;c.globalCompositeOperation='source-over';c.drawImage(land,0,0);
 let g=c.createLinearGradient(0,y,0,ph);g.addColorStop(0,'#1d2842');g.addColorStop(.48,'#0a0e25');g.addColorStop(1,'#040614');c.fillStyle=g;c.fillRect(0,y,pw,ph-y);
 for(let i=0;i<ph-y;i+=2){
  let rip=sin(i*.19+t*2)+sin(i*.59-t*3)+sin(i*1.67+t);
  c.globalAlpha=.63*Math.exp(-i/185);c.drawImage(land,0,y-2-i*1.5, pw,2,rip*(1+i*.055),y+i,pw,2);
  if(portrait&&gain>.05&&i<490){
   c.globalAlpha=.34*Math.exp(-i/200)*gain;c.globalCompositeOperation='lighter';
   c.drawImage(canvas,0,Math.max(0,940-1.79*i+rip*5),1920,4,-494+rip*(3+.11*i),y+i,2068,2);
   c.globalCompositeOperation='source-over'
  }
 }
 c.globalCompositeOperation='lighter';halo(c,cx,y,pw*.31,tint,.23*gain);
 for(let [a,b,f,h,k] of skySnow){
  let X=pw*a,Y=y+(ph-y)*b*b;
  c.fillStyle=k>.7?'#ffe5b2':tint;c.globalAlpha=(.1+.12*h)*(.5+.5*sin(t*3+419*b))*(1-b*.64);
  c.fillRect(X,Y,2+12*k,1.5)
 }
 if(!portrait){c.globalAlpha=.52;c.fillStyle='#040414';c.globalCompositeOperation='source-over';c.fillRect(0,0,pw,ph)}
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
 if(orb>0){c.fillStyle='#010517';c.globalAlpha=orb*.54;c.fillRect(0,0,pw,ph)}
}


const ghost=plane(1920,1080),ghostCtx=ghost.getContext('2d');
ghost.style='position:absolute;inset:0;pointer-events:none;z-index:-1';decor.after(ghost);
const glint=plane(1920,1080),brush=glint.getContext('2d');
glint.style='position:absolute;inset:0;z-index:2;pointer-events:none;mix-blend-mode:screen';stage.append(glint);
const sand=Array.from({length:9300},()=>[ran(),ran(),ran(),ran(),ran()]);
const hueList=['#ff98c6','#6cfdd8','#ffca62','#92d9ff','#ff707b','#f790ed','#ffdf8e','#af8fff'];
function gleam(q,t,hue,intense=1){
 let c=brush;c.globalCompositeOperation='lighter';
 for(let [a,b,d,f,h] of sand){
  let v=155+Math.sqrt(b)*635,ang=6.28*(a*.055+Math.floor(d*7)/7)+t*.32+v*.0065+h*.13;
  let x=960+v*cos(ang),y=943+v*.129*sin(ang)+(f-.5)*21;
  let op=clamp((.6+.37*sin(46*h+t*3.7))*(1-b*.76)*intense);
  c.globalAlpha=op;c.fillStyle=h>.85?'#fff5de':h>.31?'#ffbf76':hue;c.fillRect(x,y,1+f*1.92,1+f*1.14)
 }
 if(q===null)return;
 let pow=sin(q*Math.PI);
 let y=1030-1060*q;
 for(let [a,b,d,f,h] of sand.slice(0,2550)){
  let x=(a-.5)*(260+780*(1-q)),j=y+76*cos(x*.006+q*tau)+(b-.5)*(17+174*f*f);
  c.fillStyle=h>.69?'#fff6c8':hue;c.globalAlpha=clamp((1-f*.61)*pow);
  c.fillRect(960+x,j,1+d*4,1+d*4);
  if(d>.992)halo(c,960+x,j,32,hue,pow*.39)
 }
 c.save();c.translate(960,y);c.scale(1,.16);halo(c,0,0,520,hue,pow*.52);c.restore()
}
function scene(t,local){
 brush.clearRect(0,0,1920,1080);ghost.style.display='none';
 canvas.style.maskImage=decor.style.maskImage='none';
 let step=[5,6.25,7.5,8.75,10,11.25,12.5,13.75,17.5].find(s=>t>=s&&t<s+.5);
 let q=step?ease(t-step,0,.5):null;
 if(step){
  render(step-.002);ghostCtx.clearRect(0,0,1920,1080);ghostCtx.drawImage(canvas,0,0);ghostCtx.drawImage(decor,0,0);
  ghost.style.display='block';let p=110-120*q;
  let mask=(a,b)=>'linear-gradient(180deg,'+a+' '+(p-10)+'%,'+b+' '+(p+10)+'%)';
  ghost.style.maskImage=mask('black','transparent');canvas.style.maskImage=decor.style.maskImage=mask('transparent','black');
  ghost.style.transform='scale('+(1+q*.08)+')'
 }
 render(t);
 let index=times.filter(a=>t>=a).length-1,light=index===8?shades[hue][1]:hueList[index]||hueList[0];
 gleam(q,local,light,1-.84*ease(t,17.5,18.4)*(1-ease(t,24,24.85)));
 if(index===8){
  let prog=((t-13.75)%.625)/.625;
  let c=brush;c.save();c.translate(960,966);c.scale(1,.16);
  c.globalAlpha=(1-prog)**1.55;c.strokeStyle=light;c.lineWidth=7;c.beginPath();c.arc(0,0,110+694*prog,0,tau);c.stroke();c.restore()
 }
 return light
}


const lens=plane(),lctx=lens.getContext('2d');
lens.style='position:absolute;inset:0;pointer-events:none;z-index:6';document.body.append(lens);
document.body.insertAdjacentHTML('beforeend',`<style>
body{margin:0;background:#040519;overflow:hidden}
#stage{inset:auto;width:1920px;height:1080px;top:0;left:0;background:none;z-index:1}
#stage:after{display:none}
#mobile{display:none}
@media (orientation:portrait){
#stage{left:-420px;top:330px;mask-image:linear-gradient(transparent,#000 5%,#000 95%,transparent)}
#desk,#headline,#hello{display:none!important}
#pincher{left:986px;top:647px;width:358px}
#mobile{display:block;position:absolute;inset:0;pointer-events:none;z-index:8;text-align:center;color:#fff4ec;text-shadow:0 1px 8px #030219,0 0 36px var(--pr)}
#cap{position:absolute;width:100%;top:145px}
#cursive{font:105px/1.34 Vibes;color:#ffefdf}
#label{font:550 63px/1.34 "Noto Serif SC",STZhongsong,serif;letter-spacing:.085em}
#sig{position:absolute;width:100%;top:1460px;font:34px/1.52 Consolas,monospace;letter-spacing:.015em;color:#fff5ee}
#sig b{color:var(--pr);font-weight:normal}
#sig u{text-decoration:none;color:#ffe4b0}
#sig span{font-family:"Noto Serif SC",serif;font-size:43px;letter-spacing:.1em}
#dots{display:flex;gap:37px;align-items:center;justify-content:center;height:66px}
#dots i{border-radius:50%;width:41px;height:41px;background:var(--t);box-shadow:0 0 18px var(--t)}
#dots .lit{outline:3px solid white;outline-offset:9px}
#sig:before{content:'';display:block;margin:0 auto 25px;width:460px;height:1.5px;background:linear-gradient(90deg,transparent,var(--pr),transparent)}
}
</style><div id="mobile"><div id="cap"><div id="cursive"></div><div id="label"></div></div><div id="sig"></div></div>`);
function sphere(f,t){
 let c=lctx;c.clearRect(0,0,pw,ph);if(f<=0)return;
 let x=cx,y=portrait?864:540,r=portrait?391:399;
 c.save();c.globalAlpha=f;c.translate(x,y);c.scale(1+.87*(1-f),1+.87*(1-f));
 c.strokeStyle='#f7ce85';c.lineWidth=3;c.beginPath();c.moveTo(0,-r-(portrait?146:800));c.lineTo(0,-r-86);c.stroke();c.beginPath();c.arc(0,-r-68,21,0,tau);c.stroke();
 let m=c.createLinearGradient(-52,0,52,0);['#99581e','#ffdb8b','#fff2dc','#bb7639','#ffe4a0'].forEach((col,i)=>m.addColorStop(i/4,col));
 c.fillStyle=m;c.fillRect(-50,-r-49,100,53);
 for(let i=-46;i<49;i+=7){c.fillStyle='#622e244c';c.fillRect(i,-r-45,3,49)}
 c.fillStyle=m;c.fillRect(-57,-r-8,114,11);c.fillRect(-48,-r-55,96,8);
 let g=c.createRadialGradient(0,0,r*.59,0,0,r);
 for(let [a,col] of [[0,'#8fe0ff00'],[.68,'#9acbff15'],[.87,'#f6dcbd3b'],[.96,'#8ba9f780'],[1,'#ffe5affa']])g.addColorStop(a,col);
 c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,tau);c.fill();c.lineWidth=4;c.strokeStyle='#ffe7ae';c.stroke();
 for(let [a,b,i] of [[3.65,4.31,8],[3.86,4.24,3],[.3,1.44,4],[5.27,5.74,2]]){
  c.beginPath();c.strokeStyle='#fff5d8aa';c.lineWidth=i;c.lineCap='round';c.arc(0,0,r-20-i*2,a,b);c.stroke()
 }
 for(let [a,b,v] of skySnow.slice(0,430)){
  let ang=a*tau+.18*t;c.globalAlpha=f*v*.9;c.fillStyle='#ffe1a4';c.fillRect(cos(ang)*(r+17*b),sin(ang)*(r+17*b),2+v*3,2+v*3)
 }
 c.globalCompositeOperation='lighter';halo(c,cos(t*.7)*r,sin(t*.7)*r,94,'#ffd991',f);
 c.restore()
}
function phoneText(t,s,color,cover){
 if(!portrait)return;
 let idx=times.filter(a=>s>=a).length-1;
 const id=scenes[idx]||0,model=models[id],tips=['Pink','Violet','Ice Blue','Mint','Gold','Red'];
 let top=model[1],cn=model[0],sig='<b>const</b> tree = models[<u>'+id+'</u>];';
 let alpha=1,scale=1;
 if(t<3.75){
  top='A Christmas Tree';cn='';sig='';$('cursive').innerHTML='A Christmas Tree<br><span style="font-size:78px">for You</span>';
  alpha=(.7+.3*ease(t,0,.42))*(1-ease(t,2.39,2.85));$('cap').style.top='94px'
 }else{
  $('cap').style.top='97px';
  if(s<5){top='Merry Christmas';cn='用代码点亮圣诞树';sig='<u>01</u> / 08　<b>const</b> tree = models[<u>0</u>];'}
  if(s>=5&&s<13.75){sig='<u>0'+(idx+1)+'</u> / 08　<b>✦</b>　'+model[1];top='Merry Christmas'}
  if(s>=13.75&&s<17.5){
   top=tips[hue];cn=shades[hue][0];
   sig='<div id="dots">'+shades.map((v,j)=>'<i style="--t:'+v[1]+'" class="'+(j===hue?'lit':'')+'"></i>').join('')+'</div>'
  }
  if(s>=17.5&&s<20.5){top='A Little Magic';cn='捏合手指，拆礼物';sig='<b>if</b> (pinch) show(<u>2</u>);'}
  if(s>=20.5&&s<24.5){top='Photo Gifts';cn='把照片藏进礼盒';sig='<span>五个礼盒，五份惊喜</span>'}
  if(s>=24.5){top='Merry Christmas';cn='你想把哪一棵送给谁？';sig='<span>选个编号，发给想念的人</span>'}
  if(cover){top='Merry Christmas';cn='给你写了一棵圣诞树';sig='<span>八款树形　✦　照片礼盒</span>'}
  let u=s-times[idx];
  alpha=cover?1:.42+.58*ease(u,0,.28);scale=.95+.05*alpha;
  $('cursive').textContent=top
 }
 $('label').textContent=cn;$('sig').innerHTML=sig;$('sig').style.display=sig?'block':'none';
 $('mobile').style.setProperty('--pr',color);
 $('cap').style.opacity=alpha;$('sig').style.opacity=alpha;
 $('cap').style.transform='translateY('+(16*(1-alpha))+'px) scale('+scale+')';
}
function finalCut(t,cover=false){
 let s=!portrait?t:t<3.75?0:t<5?(t-3.75)*4:t<17.5?t:t<19.375?17.5+(t-17.5)*1.6:t<22.5?20.5+(t-19.375)*1.28:24.5+(t-22.5)*1.4;
 let orb=ease(s,12.65,13.22)*(1-ease(s,13.83,14.48)),light='#ff98c6';
 let intro=portrait&&t<3.75;
 stage.style.mixBlendMode=intro?'screen':'normal';
 let power=intro?ease(t,2,3.55):1;
 if(intro){
  overture(t*6.25/3.75);
  glint.style.opacity=0;
  introSky.style.maskImage='linear-gradient(transparent,black 16%,black 82%,transparent)';
  stage.style.transform+=' scale('+(1.064+.10*(1-ease(t,.2,1.38)))+')'
 }else{
  glint.style.opacity=1;canvas.style.opacity=1;
  $('hello').style.display='none';introSky.style.display='none';
  stage.style.transformOrigin='960px 540px';
  light=scene(s,t);
  let f=portrait?1.064:1;
  let scale=f-(portrait?.48:.42)*orb;
  if(portrait)stage.style.transform='scale('+scale+')';
  else{
   stage.style.transform='none';
   for(let el of [canvas,decor,glint,ghost,$('boxes')]){
    el.style.scale=String(scale);el.style.transformOrigin=el===$('boxes')?'0 540px':'50% 50%'
   }
   $('boxes').style.opacity=1-orb;
  }
 }
 if(portrait&&intro)introSky.style.display='block';
 alpine(t,light,power,orb);sphere(orb,t);
 phoneText(t,s,light,cover);
 document.body.style.opacity=portrait?1-ease(t,24.78,25):1;
 lake.style.opacity=portrait?1:ease(t,0,1)*(1-ease(t,27.66,28));
}
