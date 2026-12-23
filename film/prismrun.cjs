const fs=require('fs'),{chromium}=require('playwright'),cp=require('child_process'),{pathToFileURL}=require('url'),path=require('path');
const ff=cp.execFileSync('python',['-c','import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())']).toString().trim();
const url=n=>pathToFileURL(path.resolve(n)).href;
const fps=24,sec=6.25,preview=!process.argv.includes('film');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--allow-pre-commit-input']});
try{
 const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
 page.on('pageerror',e=>console.log(e.message));page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,150))});
 await page.goto(url('mobilefilm.html'));await page.evaluate(()=>document.fonts.ready);
 const client=await page.context().newCDPSession(page);
 let ffm,done,shot=0;
 if(!preview){
 ffm=cp.spawn(ff,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate',String(fps),'-i','pipe:0','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-c:v','libx264','-preset','veryfast','-crf','17','-maxrate','38M','-bufsize','52M','-threads','5','prism.mp4'],{stdio:['pipe','inherit','inherit']});
 done=new Promise(resolve=>ffm.on('close',resolve))}
 for(let i of preview?[0,.45,1.04,1.43,1.76,2.04,2.47,2.97,3.36,3.65,4,4.41,4.92,5.24,5.65,6.13]:Array.from({length:fps*sec},(_,j)=>j)){
  await page.evaluate(t=>overture(t),preview?i:i/fps);
  const jpg=Buffer.from((await client.send('Page.captureScreenshot',{format:'jpeg',quality:96})).data,'base64');
  if(preview)fs.writeFileSync('prism'+(shot++)+'.jpg',jpg);
  else{if(!ffm.stdin.write(jpg))await new Promise(r=>ffm.stdin.once('drain',r));if(i%48===0)console.log(i,new Date())}
 }
 if(ffm){ffm.stdin.end();console.log('exit',await done)}
}finally{await browser.close()}})()
