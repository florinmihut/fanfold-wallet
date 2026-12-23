import math
P=7.9; lt=15.5; R=3.5; t=1.6; rc=3.18; cardL=85.6
def lift(k,th):
  f=(k+.5)/7; e=P+36.2-(f-.1)*30; cx=e-R-P; cy=lt-R-P; a=math.radians(th)
  return max(P+cx*math.sin(a)+cy*math.cos(a)+R, P+(lt-P)*math.cos(a))-lt
def card_top(x,x0):  # top edge y offset (<=0) of rounded card starting at x0
  dx=x-x0
  if dx<0 or dx>54: return None
  for d in (dx,54-dx):
    if d<rc: return -(rc-math.sqrt(rc*rc-(rc-d)**2))
  return 0.0
def worst(topPlay, lipw0=5.4, lipw1=7.0, x0=t):
  lipY=lt+cardL+topPlay; L=lipY+1.2; res=[]
  for k in range(7):
    w=t+lipw0+lipw1*(k+1)/7
    mn=9; at=None
    th=0.0
    while th<=40:
      a=math.radians(th); ca,sa=math.cos(a),math.sin(a)
      ytop=lt+0.0+cardL+lift(k,th)
      # sample lip bottom edge and its lower corners
      xs=[i*0.05 for i in range(int(w/0.05)+1)]
      for x in xs:
        for y in (lipY,):
          X=P+(x-P)*ca-(y-P)*sa; Y=P+(x-P)*sa+(y-P)*ca
          ct=card_top(X,x0)
          if ct is None: continue
          g=Y-(ytop+ct)
          if g<mn: mn=g; at=(round(th,2),round(X,2))
      th+=0.25
    res.append((k,round(mn,2),at))
  return res
for tp in (1.1,1.6,2.0,2.5):
  print(tp, worst(tp))
