from pathlib import Path
import subprocess as sp,shutil
from imageio_ffmpeg import get_ffmpeg_exe
Path('outputs').mkdir(exist_ok=True)
ff=get_ffmpeg_exe()
def run(*args):
 sp.run([ff,'-nostdin','-y','-hide_banner','-loglevel','error','-xerror',*args],check=True)
Path('sumwide.txt').write_text("file 'prism.mp4'\nfile 'wide.mp4'\n")
for length,label,inputs,audio in [(34.25,'横屏代码版',['-f','concat','-safe','0','-i','sumwide.txt'],'prism.wav'),(25,'抖音竖屏版',['-i','portrait.mp4'],'mobile.wav')]:
 name='极光圣诞树-'+label+'.mp4'
 run(*inputs,'-i',audio,'-t',str(length),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','224k','-movflags','+faststart',name)
 r=sp.run([ff,'-nostdin','-nostats','-hide_banner','-xerror','-i',name,'-af','volumedetect','-progress','pipe:1','-f','null','-'],capture_output=True,check=True)
 log=r.stdout.decode()
 frames=int(log.split('frame=')[-1].splitlines()[0])
 print(frames, [line for line in r.stderr.decode(errors='ignore').splitlines() if 'Duration:' in line or 'max_volume' in line or 'mean_volume' in line or 'Video: h264' in line],flush=True)
 assert frames==24*length
 if length==25:
  run('-i',name,'-vf',"select='eq(n,64)+eq(n,89)+eq(n,90)+eq(n,123)+eq(n,317)+eq(n,344)+eq(n,393)+eq(n,453)+eq(n,520)+eq(n,559)',scale=216:384,tile=5x2",'-frames:v','1','-q:v','2','filmcheck.jpg')
 Path(name).replace(Path('outputs')/name)
shutil.copyfile('mobileCover.jpg','outputs/极光圣诞树-竖屏封面.jpg')
run('-i','mobileCover.jpg','-vf','scale=336:598','-frames:v','1','-q:v','2','ccheck.jpg')
