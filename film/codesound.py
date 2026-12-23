from pathlib import Path
p=Path('jingle.py').read_text(encoding='utf-8')
p=p.replace('else 20;','else 28;').replace('if guide:phrases=', 'if not guide:phrases=phrases[:8]+[phrases[2],phrases[3],phrases[4],phrases[5]]+phrases[8:]\n if guide:phrases=')
p=p.replace('i!=4','i!=9').replace('promo.wav','code.wav').replace('for g in (False,True):render(g)','render(False)')
a=p.index('  for i in [2,3,4,5,6')
b=p.index(' else:\n  for i in [3,4.65',a)
p=p[:a]+'''
  def key(a,g):
   tm,s=noise(.055,700,4100)
   f=rng.uniform(590,840)
   y=.78*s*np.exp(-tm*190)+np.sin(2*pi*tm*f)*np.exp(-tm*172)+.24*np.sin(2*pi*tm*2*f)*np.exp(-tm*230)
   play(a,y*env(tm,.00038,.028),g,rng.uniform(-.59,-.14),.22)
  for t0,t1 in [(.06,2.89),(5.05,5.86),(13.8,14.75),(17.56,19.64),(20.66,22.92),(24.62,26.12)]:
   cur=t0
   while cur<t1:
    key(cur,rng.uniform(.026,.052))
    cur+=rng.uniform(.048,.136)
   key(t1+.12,.073)
  for j,i in enumerate([5,6.25,7.5,8.75,10,11.25,12.5,13.75]):
   sweep(i,.52,.012)
   bell(i+.064,[85,83,81,78,86,83,79,85][j],.036,.56,.34)
  for i in range(6):
   tap(13.75+i*.625,.031)
  sparkle(.26,.035)
  sweep(17.5,.74,.018)
  sweep(20.39,.81,.023)
  sparkle(20.51,.078);hit(20.51,.19)
  for a in [21.18,21.90,22.62]:
   tap(a,.047);sweep(a,.41,.011);tap(a+.071,.027)
  sweep(24.48,.66,.022);sparkle(24.57,.041)
''' +p[b:]
exec(p)
