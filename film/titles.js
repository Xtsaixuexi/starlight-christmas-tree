const stage=$('stage');
const ss=x=>{x=clamp(x);return x*x*(3-2*x)},ease=(x,a,b)=>ss((x-a)/(b-a));
stage.insertAdjacentHTML('beforeend',`
<div id="field"></div>
<div id="desk"><div id="tabline"><b>&lt;/&gt;</b><div id="filename">noel.js</div><span><i></i>JS</span></div>
<div id="progScroll"><div id="program"></div></div></div>
<div id="headline">
<div id="calligraphy"></div><div id="gem">✧</div><div id="zh"></div>
<div id="en"></div><div id="foot"></div><div id="chips"></div></div>
<svg id="pincher" viewBox="-40 0 520 405" fill="none" stroke="#ffe5e3" stroke-linecap="round" stroke-linejoin="round" stroke-width="5">
 <defs><linearGradient id="pfill" x1="0" y1="0" x2=".9" y2=".8"><stop stop-color="#ffcddd" stop-opacity=".36"/><stop offset="1" stop-color="#f087ae" stop-opacity=".04"/></linearGradient></defs>
 <g transform="translate(5 4)"><path id="fingers" fill="url(#pfill)"/><path d="M252 168Q297 176 315 196L350 240M272 226Q304 230 326 268M275 283Q297 284 305 304" stroke-opacity=".62"/><path id="pinchline" stroke="#fff4de" stroke-dasharray="3 14"/><circle id="ptA" r="12" fill="#ffdaaf"/><circle id="ptB" r="12" fill="#ffdaaf"/></g>
</svg>

<div id="photoStack">${['Winter Lights','Merry Christmas','Let It Snow','You & Me'].map((title,j)=>'<div class="print" id="print'+j+'"><div style="background-position:'+['0 100%','0 0','100% 100%','100% 0'][j]+'"></div><span>'+title+'</span></div>').join('')}</div>
<canvas id="addfx" width="1920" height="1080"></canvas><div id="burst"></div>`);
const lid=document.createElementNS('http://www.w3.org/2000/svg','g'),boxGroup=boxes[2].querySelector('svg > g');
for(let p of Array.from(boxGroup.children).slice(3))lid.append(p);boxGroup.append(lid);
const fx=$('addfx').getContext('2d');
const flecks=Array.from({length:1300},()=>[rand(),rand(),rand(),rand(),rand()]);
function glow(x,y,r,color,g=1){
  let a=fx.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,'#ff598600');fx.globalAlpha=clamp(g);fx.fillStyle=a;fx.fillRect(x-r,y-r,r*2,r*2)
}
function flare(x,y,r,alpha){
 glow(x,y,4*r,'#ff97b990',alpha);
 fx.globalAlpha=clamp(alpha);fx.beginPath();fx.moveTo(x-r*1.3,y);
 for(let i=0;i<4;i++){let a=Math.PI+i*Math.PI*.5,b=a+Math.PI*.5;fx.quadraticCurveTo(x,y,x+r*cos(b)*1.3,y+r*sin(b))}
 fx.closePath();fx.fillStyle='#fff6df';fx.fill()
}

const scenes=[0,1,3,2,5,7,6,4];
const times=[0,5,6.25,7.5,8.75,10,11.25,12.5,13.75,17.5,20.5,24.5];
const colorsDemo=[0,1,2,3,4,5];
const code0=[
 '// Christmas Eve',
 'const tree = models[0];',
 'const title = tree[0];',
 '',
 'function frame(time) {',
 '  const t = time / 1000;',
 '  const angle = t * 0.32;',
 '  paint(t, angle);',
 '  requestAnimationFrame(frame);',
 '}',
 '',
 'requestAnimationFrame(frame);'];
const code1=['// Eight tree designs','const trees = [',...scenes.map((v,i)=>'  "'+models[v][1]+'"'+(i===7?'':',')),'];','','design = scenes[index];','recolorBoxes();'];
const code2=['// Pick a light color','const palette = [',...shades.map(([k,c],i)=>'  "'+c+'"'+(i===5?' ':',')+'   // '+['Pink','Violet','Ice blue','Mint','Gold','Red'][i]),'];','','natural = false;','illuminate(index);','recolorBoxes();'];
const code3=['// Hand tracking','const pinch = distance(4, 8)','  / distance(5, 17);','','if (pinch > 0.58) {','  armed = true;','}','','if (armed && pinch < 0.34) {','  armed = false;','  show(hover);','}'];
const code4=['// A photo in each gift','async function addPhoto(file) {','  const photo = await','    readFile(file);','','  const gift = gifts[2];','  gift.items.push(photo);','  gift.title = "冬日相册";','  labels();','  await storeLetters();','}','','show(2);'];
const code5=['// Pack the tree and gifts','const data = {','  design,','  hue,','  natural,','  gifts','};','','const json =','  JSON.stringify(data);','','// Export to HTML','const save = $("save");','save.click();'];
const sections=[code0,code1,code2,code3,code4,code5];
const labelsEN=['noel.js','styles.js','lights.js','camera.js','gifts.js','noel.js'];
const program=$('program'),linesUI=Array.from({length:14},(_,i)=>{
 const el=document.createElement('div');el.className='line';el.innerHTML='<small>'+String(i+1).padStart(2,'0')+'</small><span></span>';program.append(el);return el
});
const swatches=shades.map((a,i)=>{let el=document.createElement('i');el.style.setProperty('--s',a[1]);$('chips').append(el);return el});
function syntax(text){
 let span=(tag,a)=>'<'+tag+'>'+a.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</'+tag+'>';
 return text.split(/(\/\/.*|"[^"]*"?|\b(?:const|function|if|async|await|false|true)\b|\b\d+(?:\.\d+)?\b|\w+(?=\())/g).map((s,i)=>span(i%2?(s.startsWith('//')?'i':s.startsWith('"')||/^\d/.test(s)?'u':/^(const|function|if|async|await|false|true)$/.test(s)?'b':'em'):'span',s)).join('')
}
function typeEditor(sec,t,index,tone){
 const code=sections[sec];$('filename').textContent=labelsEN[sec];
 let age=t-[0,5,13.75,17.5,20.5,24.5][sec];
 let speed=[62,151,137,93,100,95][sec],chars=age*speed+[26,60,38,25,28,40][sec];
 let active=code.length-1,counts=[];
 for(let [i,line] of code.entries()){counts[i]=Math.max(0,Math.floor(chars));if(chars>0&&chars<=line.length+2)active=i;chars-=line.length+2}
 if(sec===1)active=2+index;
 if(sec===2)active=2+tone;
 if(sec===3&&age>2.46)active=10;
 if(sec===4&&age>2.61)active=6;
 linesUI.forEach((el,i)=>{
  let s=code[i]||'',n=counts[i]||0;
  if(sec===1&&i<11||sec===2&&i<9)n=s.length;
  const current=i===active;
  el.className='line'+(current?' lit cursor'+(Math.sin(t*9)<-.4&&n>=s.length?' off':''):'');
  el.lastChild.innerHTML=syntax(s.slice(0,n));
  el.style.opacity=i>=code.length?0:current?1:n>0?.88:.32;
 });
 $('desk').style.opacity=sec===0?1:.65+.35*ss(age/.18);
 $('desk').style.transform='translateY('+(sec?11*(1-ss(age/.32)):0)+'px)';
}
const dust=Array.from({length:880},()=>[rand(),rand(),rand(),rand(),rand()]);
function confetti(t){
 if(t<0||t>2)return;
 for(let [a,b,c,d,g] of dust){
  let u=t-.22*a;if(u<0)continue;
  let x=960+Math.sin(tau*b)*Math.sqrt(c)*550*(1-Math.exp(-u*3.9)),y=800-(.65+g*.8)*680*(1-Math.exp(-u*3.7))+240*u*u;
  let op=(1-ss(u/1.7))*(.58+.42*sin(a*49+u*6));
  if(a<.065)flare(x,y,d*13+2,op);else{fx.globalAlpha=op;fx.fillStyle=d>.5?'#ffd4a2':'#ff9ec2';fx.beginPath();fx.arc(x,y,1+g*2.8,0,tau);fx.fill()}
 }
}
function render(t){
 const e=(a,b)=>ease(t,a,b),win=(a,b,c,d)=>e(a,b)*(1-e(c,d));
 const index=times.filter(a=>t>=a).length-1;
 const sec=index===0?0:index<=7?1:index-6;
 const pageTime=t-times[index];
 const switcher=clamp(Math.floor((t-13.75)/.625),0,5);
 const id=sec===1?scenes[index]:0;
 const tone=sec===2?switcher:models[id][3];
 const angle=t*.32;
 design=id;natural=sec!==2;
 hue=tone;prevHue=sec===2?Math.max(0,tone-1):tone;
 illuminate(tone,sec===2?ss((t-13.75-.625*tone)/.31):1);
 recolorBoxes();
 const accent=sec===1?['ff94bc','94ffe9','ffbf64','aaeaff','ff9ca9','ffacfd','ffd899','ffc980'][index]:shades[tone][1].slice(1);
 stage.style.setProperty('--tone','#'+accent);
 $('field').style.background='radial-gradient(ellipse at 50% 60%,#'+accent+'13,transparent 53%)';
 let motion=win(17.62,18.8,24.25,24.9),photo=win(20.3,20.86,24.1,24.82),opening=e(20.24,20.8)*(1-e(24.14,24.6));
 let wave=sec===1?.022*(1-e(times[index],times[index]+.64)):0;
 U=.854+.011*sin(t*1.64)+wave+.041*motion;
 Y=146+.013*1080*cos(t*1.1)-6*motion;
 dim=1-.49*motion-.29*photo;
 let playTime=t<2?4.46+t*1.655:7.77+(t-2);
 paint(playTime,angle);
 for(let [i,h] of [-72,433,994,979].entries()){
  let el=$('h'+(i+1));el.style.top=(Y+U*h)+'px';el.style.fontSize=U+'px';el.style.opacity=dim;
 }
 let scale=.944,base=Y+972*U;
 boxes.forEach((el,i)=>{
  let mid=i===2,s=i-2;
  el.style.fontSize=(scale*[.83,.96,1.12,.94,.88][i]+(mid?motion*1.65-.69*photo:0))+'px';
  el.style.left=s*scale*(134+18*motion)+'px';
  el.style.top=(base-s*s*scale*10-(mid?motion*186-photo*86:0))+'px';
  el.style.opacity=mid?1:1-.68*motion;
  el.querySelector('svg').style.transform='rotate('+(mid?sin(t*52)*3.2*win(19.94,20.22,20.29,20.51):0)+'deg)'
 });
 lid.setAttribute('transform','translate('+opening*99+' '+(-110*opening)+') rotate('+opening*39+')');lid.style.opacity=1-opening;
 typeEditor(sec,t,index,switcher);
 let txt=[
  ['Merry Christmas','用代码点亮圣诞树','Light up Christmas with code','HTML   ·   CSS   ·   JavaScript'],
  [models[id][1],models[id][0],'8 款造型 · 8 tree designs',String(index+1).padStart(2,'0')+'    /    08'],
  ['Christmas Lights','六种灯色，随心切换','Choose from six light colors',''],
  ['A Little Magic','捏合手指，拆开礼物','Pinch to open a gift',''],
  ['Photo Gifts','把照片藏进礼盒','Fill five gift boxes with photos','自定义留言  ·  Add a personal note'],
  ['Merry Christmas','定制你的圣诞树','Make your own Christmas tree','单文件源码  ·  离线运行\nOne HTML file  ·  Works offline']
 ][sec];
 $('calligraphy').textContent=txt[0];$('zh').textContent=txt[1];$('en').textContent=txt[2];$('foot').textContent=txt[3];$('gem').textContent=sec===0||sec===5?'♡':'✦';
 $('calligraphy').style.fontSize=(txt[0].length>14?77:91)+'px';
 $('zh').style.fontSize=(txt[1].length>8?45:52)+'px';
 $('headline').style.opacity=sec===0?1:.22+.78*e(times[index],times[index]+.26);
 $('headline').style.transform='translateY('+(sec===3?-73:0)+'px) translateY('+(sec===0?0:(1-ss(pageTime/.32))*21)+'px)';
 $('chips').style.opacity=sec===2?1:0;swatches.forEach((v,i)=>v.className=switcher===i?'on':'');
 let pp=win(17.82,18.38,20.29,20.53),pinch=e(19.52,20.29);
 $('pincher').style.opacity=pp;$('pincher').style.transform='translateY(-78px) scale('+(pp*.19+.82)+')';
 let A=81+80*pinch,B=306-80*pinch;
 $('fingers').setAttribute('d',`M408 225 C369 181 296 111 256 88 Q187 ${A-49} 80 ${A-32} C22 ${A-19} 30 ${A+30} 82 ${A+27} Q169 ${A+16} 223 188 Q216 214 187 229 Q138 ${B-47} 85 ${B-30} C24 ${B-21} 36 ${B+42} 99 ${B+32} Q181 ${B+23} 225 343 Q301 391 410 362`);
 $('pinchline').setAttribute('d','M73 '+A+'V'+B);
 for(let [pt,y] of [['ptA',A],['ptB',B]]){$(pt).setAttribute('cx',73);$(pt).setAttribute('cy',y)}

 let xT=20.46;
 for(let j=0;j<4;j++){
  let el=$('print'+j),age=t-xT-.72*j,g=ss(age/.55),exit=e(24.03+.06*j,24.48+.06*j),later=ss((age-.69)/.53);
  let s=j%2===1?1:-1,delta=ss((age-1.46)/.62);
  el.style.zIndex=j;
  el.style.opacity=g*(1-exit);
  el.style.transform='translate3d('+(s*later*(104-31*delta))+'px,'+(390*(1-g)+44*later+470*exit-27*sin(age*1.24))+'px,'+(-100*(1-g)-120*later)+'px) rotateY('+s*(1-g)*55+'deg) rotate('+s*(6+later*10+13*exit)+'deg) scale('+(g*(1-.1*later)*(1-.75*exit))+')'
 }
 fx.clearRect(0,0,1920,1080);fx.globalCompositeOperation='lighter';
 for(let [p,q,r,s,l] of dust.slice(0,280)){
  let x=p*1920+12*sin(q*6+t),y=(q*1150+(19+18*s)*t)%1150-35;
  let op=(.4+.32*sin(t*2+58*l))*(x>590&&x<1320?.85:.47);
  if(l>.95)flare(x,y,5+r*10,op);else{fx.fillStyle='#fff0f5';fx.globalAlpha=op;fx.fillRect(x,y,1+r*2.2,1+r*2.2)}
 }
 if(!portrait&&(sec===1||t>0&&t<2.2)){
  let age=sec===1?pageTime:t-.32;
  if(age>=0&&age<1.02){
   let u=age/1.02;
   for(let [a,b,c,d,g] of dust.slice(0,360)){
    let k=u-a*.26;if(k<=0||k>1)continue;
    let p=ss(k),x=488+470*p+(b-.5)*a*85,y=(288+46*(sec?2+index:4))*(1-p)+137*p+Math.sin(k*Math.PI)*126+(c-.5)*a*92;
    let opa=ss(k/.12)*(1-ss((k-.68)/.32));
    if(g>.986)flare(x,y,12,opa);else{fx.globalAlpha=opa*.67;fx.fillStyle=d>.4?'#'+accent:'#fff';fx.fillRect(x,y,1+d*3,1+d*3)}
   }
  }
 }
 if(t>19.63&&t<20.5)flare(1462,718,8+44*pinch,win(19.7,20.3,20.32,20.5));
 confetti(t-20.3);
 if(t>20.1&&t<24.71)glow(960,817,264,'#ffdeb4',win(20.19,20.59,24.19,24.64)*.82);
 $('burst').style.opacity=.34*win(20.23,20.52,20.52,20.86)+.24*win(24.26,24.5,24.51,24.89);
 stage.style.opacity=1-.97*e(27.66,28)
}
