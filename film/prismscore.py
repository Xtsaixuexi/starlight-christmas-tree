from pathlib import Path
exec(Path("jingle.py").read_text(encoding='utf-8').split("def render(guide):")[0])
d=9
out=space(d);wet=space(d)
def boom(at,level):
 t=time(1.55)
 y=np.sin(2*pi*(46.25*t+1.96*(1-np.exp(-t*32))+2.65*(1-np.exp(-t*5))))*env(t,.002,.32)
 play(at,y,level,0,.38)
 t,s=noise(1.51,49,162)
 play(at,s*env(t,.012,.39),level*.32,0,.5)
 t,s=noise(.7,300,5800)
 play(at,s*env(t,.003,.08),level*.23,0,.52)
def air(at,d,v,pan):
 t,s=noise(d,170,1740)
 y=s*np.sin(pi*t/d)**3
 play(at-d*.54,y,v,pan,.35)
def fire(at,pan):
 t,s=noise(.88,121,614)
 play(at,s*env(t,.002,.114),.052,pan,.43)
 t,s=noise(.98,2100,10800)
 play(at,s*env(t,.001,.126),.013,pan,.61)
 for i in range(37):
  t,s=noise(.033,3200,9500)
  play(at+rng.uniform(.05,.79),s*env(t,.0001,.006),rng.uniform(.003,.018),pan,.19)
for j,(bass,chord,notes) in enumerate([
 (43,[50,54,59,62],[83,86,90,93]),
 (40,[52,55,59,62],[95,90,86,83]),
 (35,[47,54,57,62],[78,81,85,86]),
 (38,[50,54,57,61],[90,86,85,81]),
 (45,[52,57,59,64],[76,81,83,85])]):
 at=j*1.25
 pad(at,chord,.013,1.28)
 piano(at,bass,.086,0,.84)
 for i,n in enumerate(chord):
  piano(at+.054*i,n,.034,.48*(-1)**i,.67)
 for i,n in enumerate(notes):
  bell(at+.3125*i,n,.058 if i else .088,.42*np.sin(i*1.42+j),.53)
  if i%2==0:piano(at+.3125*i,n-12,.044,0,.62)
for at,amp in [(0,.147),(1.784,.193),(3.39,.186),(5.65,.155)]:
 boom(at,amp)
 sweep(at-.027,.73,.024)
for at,pan in [(.28,-.46),(.94,.47),(1.67,.13),(2.48,-.55),(3.34,.42),(4.12,-.27),(5.43,.15)]:
 air(at,1.13,.022,pan)
for at,pan in [(3.32,-.78),(3.49,.69),(3.84,-.79),(3.96,.8),(4.07,-.39),(4.16,.37)]:
 fire(at*1.25,pan)
for at,notes,dt in [(.06,[74,78,81,83,86,90,93],.056),(1.77,[71,74,79,83,86,91,95,98],.067),(3.36,[90,86,83,81,78,74,71],.05),(4.14,[69,71,74,78,81,83,86,88,90,93,95,97],.118),(5.63,[81,86,90,93],.074)]:
 for i,n in enumerate(notes):
  bell(at+i*dt,n,.032,np.sin(1.21*i)*.85,.42)
sweep(5.63,1.47,.019)
for k in range(2):
 t=time(2.25)
 ir=rng.normal(0,.005,len(t))*np.exp(-t*2.61)*(1-np.exp(-t/.04))
 ir=signal.sosfilt(signal.butter(2,6700,fs=R,output='sos'),ir)
 for a in [.15625,.3125,.625,.938]:ir[int((a+.009*k)*R)]+=.26*np.exp(-a*1.9)
 out[:,k]+=signal.fftconvolve(wet[:,1-k],ir,mode='full')[:len(out)]
out*=np.clip((8.-time(d))[:,None]/1.92,0,1)
out*=np.clip(time(d)[:,None]/.012,0,1)
sr,src=wavfile.read('code.wav')
assert sr==R and len(src)==R*28
cut=round(R*6.25)
mix=space(34.25)
mix[cut:]=src/32768.
track=np.tanh(out*2.48)*.915
rms=lambda x: np.sqrt(np.mean(x*x))
track*=min(1.14,.928/np.max(abs(track)),1.03*rms(mix[cut:cut+4*R])/rms(track[:cut]))
mix[:len(track)]+=track
print('rms',rms(mix[:cut]),rms(mix[cut:]),'peak',np.max(abs(mix)),flush=True)
wavfile.write('prism.wav',R,(np.clip(mix,-.982,.982)*32760).astype(np.int16))
