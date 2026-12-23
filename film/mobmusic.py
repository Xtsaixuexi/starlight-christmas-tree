from pathlib import Path
p=Path('jingle.py').read_text(encoding='utf-8')
fx=Path('prismscore.py').read_text().split('wet=space(d)')[1].split('for j,(bass')[0]
p=p.replace('def render(guide):',fx+'\ndef render(guide):').replace('else 20;','else 25;').replace('else .50','else .625').replace('i!=4','i!=0')
p=p[:p.index('  for i in [2,3,4,5,6')] + """
  for a,g in [(0,.15),(1.08,.18),(2.03,.17),(3.39,.14),(14.19,.135),(19.32,.15)]:boom(a,g);sweep(a,.52,.013)
  for a,pan in [(.17,.52),(.97,-.53),(2.09,.48),(3.2,-.27),(13.4,-.33),(14.18,.4)]:air(a,.92,.019,pan)
  for a,v in [(2.5,-.74),(2.62,.72),(2.88,-.56),(3.04,.49)]:fire(a,v)
  sparkle(.0,.036);sparkle(3.27,.037)
  for i,n in enumerate([86,83,90,85,83,81,79,83]):
   at=5+1.25*i
   sweep(at+.23,.54,.019)
   bell(at,n,.044,.31*(-1)**i,.47)
  for j in range(6):tap(13.75+j*.625,.032)
  sweep(17.5,.84,.018);sweep(19.24,.66,.024)
  sparkle(19.36,.071)
  for a in [19.91,20.49,21.07]:tap(a,.057);sweep(a,.41,.014)
  sweep(22.46,.59,.021);sparkle(22.55,.041)
""" +p[p.index(' else:\n  for i in [3,4.65'):]
p=p.replace('for g in (False,True):render(g)','render(False)').replace("'promo.wav'","'mobile.wav'")
exec(p)
