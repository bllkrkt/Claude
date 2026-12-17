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
  W=w*2;D=d*2
  return [{'f':'Roof_RoundTiles_%dx%d_g'%(W,D),'p':[0,y,0],'col':{'MI_RoundTiles':tint}},{'f':'Roof_Front_Brick%d'%W,'p':[0,y,D/2],'r':0},{'f':'Roof_Front_Brick%d'%W,'p':[0,y,-D/2],'r':PI}]
def pr(n,x,z,r=0,s=1,y=0):return {'d':PR,'f':n,'p':[x,y,z],'r':r,'s':s*1.5}
def pc(n,x,z,y=0,s=1,r=0,a=None):
  q={'proc':n,'p':[x,y,z],'s':s,'r':r}
  if a:q['a']=a
  return q
def house(w,d,floors,kind,upk,tint,ox=0,door=True,winw=True,balc=False):
  P=[];W=w*2;D=d*2
  win='Wall_%s_Window_%s_Round'%(kind,'Wide' if winw else 'Thin')
  fr=[win]*w
  if door:fr[w//2 if w>2 else 0]='Wall_%s_Door_Round'%kind
  P+=walls(w,d,0,kind,fr)
  for i,f in enumerate(fr):
    x=-W/2+1+2*i
    if 'Door' in f:P.append({'f':'Door_1_Round','p':[x-.53,0,D/2+.05]})
    else:P.append({'f':'Window_Wide_Round1' if winw else 'Window_Thin_Round1','p':[x,0,D/2+.05]})
  y=H
  for f in range(1,floors):
    P+=walls(w,d,y,upk,['Wall_%s_Window_Thin_Round'%upk]*w)
    for i in range(w):P.append({'f':'Window_Thin_Round1','p':[-W/2+1+2*i,y,D/2+.05]})
    if balc and f==1:
      for i in range(w):P.append({'f':'Balcony_Simple_Straight','p':[-W/2+1+2*i,y,D/2-.85]})
    y+=H
  if tint:P+=roof(w,d,y,tint)
  for q in P:q['p'][0]+=ox
  return P,y
def flat(w,d,y,ox=0):
  P=[]
  for i in range(w):
    for j in range(d):P.append({'f':'Floor_RedBrick','p':[-w+1+2*i+ox,y+.02,-d+1+2*j]})
  return P
B={}
# DEMİRHANE: ev + yanında açık ocak (ocak, baca, sundurma), örs, silah sehpası
for t in(1,2,3):
  w=2 if t==1 else 3;P,y=house(w,2,1+(t==3),'Plaster' if t==1 else 'UnevenBrick','Plaster','#5a5660',ox=1.2,balc=t==3)
  P+=[{'f':'Prop_Chimney','p':[1.2+w-.8,y,-.6]}]
  fx=1.2-w-1.4
  P+=[pc('forge',fx,1.0,s=1.1+.15*(t>1)),{'f':'Roof_Wooden_2x1','p':[fx,2.55,-.6],'s':1.25},{'f':'Prop_Support','p':[fx-1.1,0,1.0],'r':0},{'f':'Prop_Support','p':[fx+1.1,0,1.0],'r':0}]
  P+=[pr('Anvil_Log',fx+.3,2.0),pr('Anvil',fx+.3,2.0,y=1.0),pr('Barrel',fx-1.6,1.6)]
  if t>1:P+=[pr('WeaponStand',1.2+w+1.1,1.5),pr('Workbench',fx-.2,-1.6)]
  if t==3:P+=[pc('flagp',1.2+w+.6,-1.4,a=[0xff7a2a])]
  B['v_d%d'%t]=P
# SİMYACI: dar uzun kule, köpüren kazan, şişe rafları, asılı tabela, sarmaşık
for t in(1,2,3):
  P,y=house(2,2,2 if t<3 else 3,'Plaster' if t==1 else 'UnevenBrick','Plaster','#3ec85a',winw=False,balc=t==3)
  P+=[pr('Cauldron',2.6,2.1),pc('brew',2.6,2.1,s=1.5),pr('Shelf_Small_Bottles',-2.8,1.6,y=.0),pr('Barrel_Apples',-2.4,.2),pc('sign',2.0,1.9,y=2.9,a=[0x3ec85a])]
  if t>1:P+=[pr('Shelf_Small_Bottles',-2.8,2.4,y=.9),pr('Potion_1',3.4,2.6) if False else pr('Vase_2',3.5,1.0)]
  B['v_a%d'%t]=P
# ANTRENMAN: çadır, kuklalar, hedef tahtası, çit, silah sehpası (2+: baraka)
for t in(1,2,3):
  P=[pc('tent',-.2,-.4,s=1.25+.15*t,a=[0x3a6ad8,0xf0e8d8]),pr('Dummy',2.6,1.6),pc('target',-3.6,1.2,s=1.3),pr('WeaponStand',3.4,-.6,-.5)]
  for x in(-4.4,-2.2,0,2.2,4.4):P.append({'f':'Prop_WoodenFence_Single','p':[x,0,3.0]})
  if t>1:
    h2,y=house(2,1,1,'Plaster','Plaster',None,ox=0)
    P=[q for q in P if q.get('proc')!='tent']+[pc('tent',-2.7,-1.6,s=1.3,a=[0x3a6ad8,0xf0e8d8])]
    hh,y=house(2,2,1,'UnevenBrick' if t==3 else 'Plaster','Plaster','#4a7ae0',ox=2.2,door=True)
    for q in hh:q['p'][2]-=1.4
    P+=hh+[pr('Dummy',1.0,1.8),pr('Shield_Wooden',4.6,1.2,y=.3)]
  if t==3:P+=[pc('flagp',-4.6,-1.2,a=[0x3a6ad8]),pc('flagp',5.2,-1.8,a=[0x3a6ad8])]
  B['v_t%d'%t]=P
# HAZİNE: taş yapı, düz dam + altın kubbe, demir parmaklık, sandıklar, altın yığınları
for t in(1,2,3):
  w=2 if t==1 else 3;P,y=house(w,2,1+(t==3),'UnevenBrick','UnevenBrick',None)
  P+=flat(w,2,y)+[pc('dome',0,0,y=y,s=1.3+.35*(t>1),a=[0xf5c242])]
  for x in range(-w,w+1,2):P.append({'f':'Corner_Exterior_Brick','p':[x if abs(x)<w else x,0,2.15]})
  P+=[{'f':'Prop_MetalFence_Ornament','p':[-w-1.4,0,2.4]},{'f':'Prop_MetalFence_Ornament','p':[w+1.4,0,2.4]},pr('Chest_Wood',w+1.0,1.3,-.3),pr('Coin_Pile',w+.5,2.1,0,5),pr('Coin_Pile_2',-w-.7,1.6,0,5)]
  if t>1:P+=[pr('Chest_Wood',-w-1.0,1.0,.4),pr('Coin_Pile',-w-.3,2.2,0,5)]
  if t==3:P+=[pc('flagp',-w+.3,1.8,y=y,a=[0xf5c242],s=.8),pc('flagp',w-.3,1.8,y=y,a=[0xf5c242],s=.8)]
  B['v_h%d'%t]=P
# TAPINAK: sivri çan kulesi (+ salon), mumluk, mor sancak
for t in(1,2,3):
  if t==1:P=[pc('spire',0,0,s=2.0,a=[0x8a4ad8])];yy=0
  else:
    w=2 if t==2 else 3;P,y=house(w,2,1+(t==3),'UnevenBrick','Plaster','#8a5ae0',ox=-1.0 if t==2 else -1.6,balc=t==3)
    P+=[pc('spire',(w+.5) if t==2 else (w+.8),-.6,s=1.85+.3*(t==3),a=[0x8a4ad8])]
  P+=[pr('CandleStick_Stand',-1.8,2.6),pr('CandleStick_Stand',1.8,2.6),{'d':PR,'f':'Banner_1','p':[0,H+1.7 if t>1 else 1.7*1.5+.4,1.3 if t==1 else 2.25],'r':0,'s':1.2}]
  B['v_m%d'%t]=P
base={'dir':V,'cell':416,'ppm':26,'base':0,'yaw':.42,'pitch':.16,'ow':1.4,'look':[0,0,0],'ax':.5,'ay':.86}
cfg={k:dict(base,parts=v) for k,v in B.items()}
for k in('v_m3','v_a3'):cfg[k]['ay']=.93
json.dump(cfg,open(sys.argv[1],'w'))
