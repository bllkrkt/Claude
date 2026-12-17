import json,math,sys
exec(open('gen.py').read().split('cfg={}')[0])
P=[]
def tower(cx,floors,w=2,d=2,tint='#4a3a5a'):
  out=[]
  for f in range(floors):
    fr=['Wall_UnevenBrick_Window_Thin_Round']*w if f>0 else ['Wall_UnevenBrick_Straight']*w
    for q in walls(w,d,f*H,'UnevenBrick',fr):q['p'][0]+=cx;out.append(q)
    if f>0:
      for i in range(w):out.append({'f':'Window_Thin_Round1','p':[cx-w+1+2*i,f*H,d+.05]})
  for q in roof(w,d,floors*H,tint):q['p'][0]+=cx;out.append(q)
  return out
P+=tower(0,3,3,2)+tower(-5,4)+tower(5,4)
P.append({'f':'Wall_UnevenBrick_Door_Round','p':[0,0,2.0],'r':0})
P.append({'f':'Door_1_Round','p':[-.53,0,2.1]})
cfg={'v_castle':{'dir':V,'parts':P,'cell':512,'ppm':26,'base':0,'yaw':.25,'pitch':.12,'ow':1.4,'look':[0,0,0],'ax':.5,'ay':.92}}
json.dump(cfg,open(sys.argv[1],'w'))
