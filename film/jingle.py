import numpy as np
from scipy import signal
from scipy.io import wavfile
import imageio_ffmpeg as ff, subprocess as sp,os
R=44100
pi=np.pi
rng=np.random.default_rng(717)
def time(sec):return np.arange(round(sec*R))/R
def freq(key):return 440*2**((key-69)/12)
def space(a):
 n=int(a*R)
 return np.zeros((n,2))
def play(t,s,vol,pan=0,send=.2):
 i=round(t*R)
 if i<0:s=s[-i:];i=0
 if i>=len(out):return
 n=min(len(out)-i,len(s))
 y=s[:n,None]*np.array([np.sqrt(1-pan),np.sqrt(1+pan)])[None,:]*vol
 out[i:i+n]+=y
 wet[i:i+n]+=y*send
def env(t,at,dec):return (1-np.exp(-t/at))*np.exp(-t/dec)*np.minimum(1,(t[-1]-t)/.04)
def piano(at,n,vol,pan=0,dec=.65):
 t=time(2.28);f=2*pi*freq(n)*t
 sound=(np.sin(f)+.48*np.sin(1.002*f)+.31*np.sin(2.003*f)*np.exp(-t*2.4)+.19*np.sin(3.008*f)*np.exp(-t*7.4)+.13*np.sin(4.018*f)*np.exp(-t*15))
 play(at,sound*env(t,.004,dec),vol,pan,.37)
def bell(at,n,vol,pan=0,dec=.43):
 t=time(2.4)
 f=2*pi*freq(n)*t
 sound=(np.sin(f)+.25*np.sin(2.001*f)*np.exp(-t*2.1)+.17*np.sin(2.675*f)*np.exp(-t*8)+.09*np.sin(4.007*f)*np.exp(-t*15))
 play(at,sound*env(t,.0017,dec),vol,pan,.58)
def pad(at,ns,vol,d):
 t=time(d+.57)
 for i,n in enumerate(ns):
  phase=2*pi*freq(n)*t
  y=(np.sin(phase*.997)+np.sin(phase*1.003)+.43*np.sin(phase*2)+.28*np.sin(phase*3.006))*(1-np.exp(-t*7))*np.exp(-np.maximum(t-d+.22,0)*7)
  play(at,y,vol,[-.63,.43,.72,-.34][i%4],.6)
def noise(d,low,high):
 t=time(d);s=signal.sosfilt(signal.butter(2,[low,high],btype='bandpass',fs=R,output='sos'),rng.normal(size=t.shape))
 return t,s/np.std(s)
def sweep(at,d=.48,v=.016):
 t,s=noise(d,400,3600)
 y=s*np.sin(pi*t/d)**3
 play(at-.65*d,y,v,0,.23)
def hit(at,g):
 t=time(.42)
 play(at,np.sin(2*pi*(51*t+1.11*(1-np.exp(-t*84))))*env(t,.0012,.094),g)
def tap(at,v):
 t,s=noise(.175,1400,9100)
 y=.48*s*np.exp(-t*47)+np.sin(2*pi*t*(1320-840*t))*np.exp(-t*46)
 play(at,y*env(t,.0005,.12),v,0,.25)
def sparkle(at,v):
 for i,n in enumerate([79,86,90,95,98,102]):bell(at+.066*i,n,v*(1-i*.08),np.sin(1.81*i)*.65,.36)
def drums(at,g,feel):
 t,s=noise(.12,5900,11900)
 play(at+.5*feel,s*env(t,.003,.024),g*.19,-.4,.09)
 t,s=noise(.22,1500,8300)
 play(at+feel,s*env(t,.001,.037),g*.36,.04,.15)
 play(at+feel,np.sin(2*pi*189*t)*env(t,.001,.04),g*.26,.14,.15)
 for j in range(4):
  t,s=noise(.12,6500,13200)
  play(at+feel*(.5*j+.02),s*env(t,.001,.022),g*(.045+.054*(j%2)),.46,.1)
def render(guide):
 global out,wet
 d=30 if guide else 20;out=space(d);wet=space(d);b=.625 if guide else .50
 phrases=[(38,[54,57,61,64],[78,81,85,83,81,0,78,76]),(35,[54,57,62,66],[74,78,81,0,85,83,81,0]),(31,[50,54,59,62],[83,86,90,88,86,0,83,81]),(33,[52,55,61,64],[76,81,83,0,85,81,76,0]),(42,[52,57,61,66],[78,0,81,0,85,0,88,90]),(35,[54,57,62,66],[90,86,83,81,78,81,83,0]),(31,[50,54,59,62],[86,83,79,78,74,0,78,81]),(33,[52,55,61,64],[76,0,83,81,85,0,88,0]),(31,[50,54,59,62],[90,88,86,83,81,78,79,81]),(38,[54,57,62,66],[78,81,86,0,0,0,0,0])]
 if guide:phrases=phrases[:4]+phrases[1:3]+phrases[4:]
 for i,(base,ch,notes) in enumerate(phrases):
  at=i*4*b;end=i==len(phrases)-1
  piano(at,base,.114,-.03,1.03)
  pad(at,ch,.015,4*b)
  for j,n in enumerate(ch):piano(at+j*.024,n,.042,(-1)**j*.36,.74)
  for j,n in enumerate(notes):
   if not n:continue
   if guide and j in (1,3,5,7):continue
   btime=at+j*b/2
   bell(btime,n,.048 if guide else .069,.2*np.sin(j*1.1),.49)
   piano(btime,n-12,.047,-.13,.43)
  if not end:
   for j in [0,2]:
    if not guide and i!=4:hit(at+j*b,.16);drums(at+j*b,.094,b)
    if guide:drums(at+j*b,.031,b)
    if j==2:piano(at+2*b,base+7,.067,0,.72)
   for j,k in [(1,2),(1.5,3),(2,1),(3,0),(3.5,1)]:
    piano(at+j*b,ch[k],.042,.37 if k%2 else -.37,.36)
 if not guide:
  for i in [2,3,4,5,6,7,16.95,17.5,18,18.5]:sweep(i,.37,.010);bell(i+.026,90 if i in [2,4,6] else 93,.028,.38,.28)
  sweep(7.93,1.05,.021);sweep(9.99,.81,.023)
  sparkle(10,.078);hit(10,.19)
  for a in [11.5,13,14.5]:tap(a,.051);sweep(a,.46,.017);tap(a+.078,.028)
  sweep(16,.8,.021);sparkle(16,.039)
 else:
  for i in [3,4.65,6.95,8.95,10.55,12.1,15.9,18.95,20.6,23.85,26.15]:tap(i,.105)
  for i in [4.74,16.1,19.06,26.3]:bell(i,86,.06,.14,.28);bell(i+.15,90,.053,.16,.4)
  for i in range(9):tap(12.16+.143*i,.024)
  sparkle(27.3,.036)
 for k in range(2):
  t=time(1.63)
  ir=rng.normal(0,.005,len(t))*np.exp(-t*3.4)*(1-np.exp(-t/.045))
  ir=signal.sosfilt(signal.butter(2,6000,fs=R,output='sos'),ir)
  for a in [.225,.339,.502,.72]:ir[int((a+.008*k)*R)]+=.26*np.exp(-a*2)
  out[:,k]+=signal.fftconvolve(wet[:,1-k],ir,mode='full')[:len(out)]
 out*=np.clip((d-time(d))[:,None]/.94,0,1)
 track=np.tanh(out*2.36)*.93
 print(d,'rms',np.sqrt(np.mean(track**2)),flush=True)
 wavfile.write('tutor.wav' if guide else 'promo.wav',R,(track*32750).astype(np.int16))
for g in (False,True):render(g)
