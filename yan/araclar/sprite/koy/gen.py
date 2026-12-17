import json,math,sys
V='dl/vil/glTF/';PR='dl/props/Exports/glTF/'
PI=math.pi;H=3.12
def walls(w,d,y,kind,front=None):
  out=[];W=w*2;D=d*2
  for i in range(w):
    x=-W/2+1+2*i
    out.append({'f':front[i] if front else 'Wall_%s_Straight'%kind,'p':[x,y,D/2],'r':0})
    out.append({'f':'Wall_%s_Straight'%kind,'p':[x,y,-D/2],'r':PI})
  for j in range(d):
    z=-D/2+1+2*j
    out.append({'f':'Wall_%s_Straight'%kind,'p':[W/2,y,z],'r':PI/2})
    out.append({'f':'Wall_%s_Straight'%kind,'p':[-W/2,y,z],'r':-PI/2})
  return out
def roof(w,d,y,tint):
  W=w*2;D=d*2;n='Roof_RoundTiles_%dx%d_g'%(W,D)
  return [{'f':n,'p':[0,y,0],'col':{'MI_RoundTiles':tint}},{'f':'Roof_Front_Brick%d'%W,'p':[0,y,D/2],'r':0},{'f':'Roof_Front_Brick%d'%W,'p':[0,y,-D/2],'r':PI}]
def pr(n,x,z,r=0,s=None,y=0,col=None):
  q={'d':PR,'f':n,'p':[x,y,z],'r':r,'s':(s or 1)*1.5}
  if col:q['col']=col
  return q
ROOF={'d':'#7a7680','a':'#5ec46a','t':'#5a8ae8','h':'#e8b030','m':'#9a64e0'}
def house(k,t):
  # t: 1 ahşap, 2 taş, 3 görkemli
  tint=ROOF[k];P=[]
  if t==1: w,d,kind=2,2,'Plaster'
  else: w,d,kind=3,2,'UnevenBrick'
  if k=='m' and t==1: w=2
  door='Wall_%s_Door_Round'%kind;win='Wall_%s_Window_Wide_Round'%kind;thin='Wall_%s_Window_Thin_Round'%kind
  fr=[door,win] if w==2 else [win,door,win]
  P+=walls(w,d,0,kind,fr)
  W=w*2;D=d*2
  dx=-W/2+1+2*fr.index(door)
  P.append({'f':'Door_1_Round','p':[dx-.53,0,D/2+.05]})
  for i,f in enumerate(fr):
    if f==win:P.append({'f':'Window_Wide_Round1','p':[-W/2+1+2*i,0,D/2+.05]})
  y=H
  floors=1+(t==3)+(k=='m')
  for f in range(1,floors):
    up='Plaster' if t<3 or k!='m' else 'UnevenBrick'
    upk='Plaster'
    P+=walls(w,d,y,upk,['Wall_Plaster_Window_Thin_Round']*w)
    for i in range(w):P.append({'f':'Window_Thin_Round1','p':[-W/2+1+2*i,y,D/2+.05]})
    if t==3 and f==1:
      for i in range(w):P.append({'f':'Balcony_Simple_Straight','p':[-W/2+1+2*i,y,D/2-.85]})
    y+=H
  P+=roof(w,d,y,tint)
  if k=='d':P+=[{'f':'Prop_Chimney','p':[W/2-.8,y,-.6]},pr('Anvil_Log',W/2+1.2,D/2+.9),pr('Anvil',W/2+1.2,D/2+.9,y=1.0),pr('Barrel',-W/2-.8,D/2+.6)]+([pr('Workbench',W/2+1.3,-.3,PI/2)] if t>1 else [])
  if k=='a':P+=[pr('Cauldron',W/2+1.1,D/2+.9),pr('Shelf_Small_Bottles',-W/2-.7,D/2+.3,0,None,.6)]+([pr('Barrel_Apples',W/2+1.1,-.2)] if t>1 else [])
  if k=='t':P+=[pr('Dummy',W/2+1.3,D/2+.6),pr('WeaponStand',-W/2-1,D/2+.3)]+([pr('Dummy',W/2+2.4,D/2-.4)] if t>1 else [])
  if k=='h':P+=[pr('Chest_Wood',W/2+1.2,D/2+.8,-.3),pr('Coin_Pile',W/2+.6,D/2+1.6,0,5),pr('Coin_Pile_2',-W/2-.6,D/2+1.2,0,5)]+([pr('Chest_Wood',-W/2-1.1,D/2+.2,.4)] if t>1 else [])
  if k=='m':P+=[pr('CandleStick_Stand',W/2+.9,D/2+.8),pr('CandleStick_Stand',-W/2-.9,D/2+.8),pr('Banner_1',dx,D/2+.25,0,None,H+1.7)]
  if t==3:P+=[pr('Banner_1',-W/2+.4,D/2+.25,0,.8,H+H*.5+1.4),pr('Banner_1',W/2-.4,D/2+.25,0,.8,H+H*.5+1.4)] if k!='m' else []
  return P
def build0():
  P=[]
  for x in(-1,1):
    for z in(-1,1):P.append({'f':'Floor_RedBrick','p':[x,0,z]})
  P+=[{'f':'Wall_Plaster_Straight','p':[-1,0,-2],'r':PI},{'f':'Wall_Plaster_Straight','p':[-2,0,-1],'r':-PI/2},{'f':'Prop_Support','p':[1.9,0,-1.9],'r':PI}]
  P+=[{'f':'Prop_Support','p':[-1.9,0,1.9],'r':0},{'f':'Prop_Support','p':[1.9,0,-1.9],'r':-PI/2},{'f':'Stairs_Exterior_Straight','p':[1,0,1],'r':PI/2},{'f':'Wall_Arch','p':[1,0,-2],'r':0}]
  P+=[pr('Crate_Wooden',2.9,1.6,.3),pr('Crate_Wooden',2.8,.2,-.2),pr('Crate_Wooden',2.85,.9,.1,.8,1.5),pr('Barrel',-2.9,1.9),pr('Bench',-.2,2.7)]
  return P
cfg={}
base={'dir':V,'cell':416,'ppm':26,'base':0,'yaw':.42,'pitch':.16,'ow':1.4,'look':[0,0,0],'ax':.5,'ay':.86}
for k in 'datahm'[:0]:pass
for k in ['d','a','t','h','m']:
  for t in (1,2,3):cfg['v_%s%d'%(k,t)]=dict(base,parts=house(k,t))
cfg['v_0']=dict(base,parts=build0())
json.dump(cfg,open(sys.argv[1],'w'))
