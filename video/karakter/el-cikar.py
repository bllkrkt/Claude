# "Fists (2025)" (1Matzh, CC BY 4.0) el modelini küçültür: python3 el-cikar.py fists.glb  → el.json + el.jpg
import sys,json,struct,base64,re,subprocess,numpy as np
b=open(sys.argv[1],'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16)
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];c=NC[a['type']];t=np.dtype(CT[a['componentType']]);o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride',0) or t.itemsize*c
    return np.stack([np.frombuffer(B,t,c,o+k*s) for k in range(a['count'])]) if s!=t.itemsize*c else np.frombuffer(B,t,a['count']*c,o).reshape(-1,c)
N=j['nodes'];par=[-1]*len(N)
for i,k in enumerate(N):
    for c in k.get('children',[]):par[c]=i
order=[];st=[i for i in range(len(N)) if par[i]<0]
while st:
    i=st.pop();order.append(i);st+=N[i].get('children',[])
def q2m(q):
    x,y,z,w=q/np.linalg.norm(q);return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def loc(t,r,s):
    m=np.eye(4);m[:3,:3]=q2m(np.array(r,float))*np.array(s,float);m[:3,3]=t;return m
base=[]
for k in N:
    if 'matrix' in k:base.append((None,np.array(k['matrix'],float).reshape(4,4).T))
    else:base.append(([k.get('translation',[0,0,0]),k.get('rotation',[0,0,0,1]),k.get('scale',[1,1,1])],None))
def world(over):
    W=[None]*len(N)
    for i in order:
        trs,m=base[i]
        if i in over:trs=[over[i].get(c,trs[a] if trs else [[0,0,0],[0,0,0,1],[1,1,1]][a]) for a,c in enumerate(['translation','rotation','scale'])];m=None
        L=m if m is not None else loc(*trs);W[i]=L if par[i]<0 else W[par[i]]@L
    return W
mi=next(i for i,k in enumerate(N) if 'mesh' in k and j['meshes'][k['mesh']]['name'].startswith('Arms'));pr=j['meshes'][N[mi]['mesh']]['primitives'][0];A=pr['attributes'];sk=j['skins'][N[mi]['skin']]
P,Nn,UV,J,Wt=[acc(A[k]) for k in('POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0')];idx=acc(pr['indices']).ravel();ib=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float)
us=sorted({int(x) for x in J[Wt>1e-4]});nm=[re.sub(r'_0?\d+$','',N[sk['joints'][u]]['name']) for u in us]
def klip(ad):
    a=next(a for a in j['animations'] if a['name'].split('|')[-1]==ad);ch={}
    for c in a['channels']:
        s=a['samplers'][c['sampler']];ch.setdefault(c['target']['node'],{})[c['target']['path']]=(acc(s['input']).ravel(),acc(s['output']).astype(float))
    T=max(v[0][-1] for d in ch.values() for v in d.values())
    def al(t):
        o={}
        for k,d in ch.items():
            o[k]={}
            for p,(x,y) in d.items():
                i=int(np.clip(np.searchsorted(x,t)-1,0,max(0,len(x)-2)));
                if len(x)<2:o[k][p]=y[0];continue
                u=np.clip((t-x[i])/(x[i+1]-x[i]),0,1);b=y[i+1];b=-b if p=='rotation' and y[i]@b<0 else b;o[k][p]=y[i]*(1-u)+b*u
        return world(o)
    return T,al
KEM=[f'{k}.{s}' for s in'RL' for k in['upper_arm','upper_arm.001','forearm','forearm.001','hand']+[f'palm.0{i}' for i in(1,2,3,4)]+[f'{f}.0{i}' for f in('f_index','f_middle','f_ring','f_pinky','thumb') for i in(1,2,3)]]
def sade(n):
    n=n.replace('DEF-','');m=re.match(r'(.*)\.([LR])\.001$',n);n=f'{m[1]}.001.{m[2]}' if m else n
    return n if n in KEM else 'upper_arm.'+(n[-1] if n[-1] in'LR' else 'R')
jm={u:KEM.index(sade(k)) for u,k in zip(us,nm)};jn={KEM.index(sade(k)):u for u,k in zip(us,nm) if k.startswith('DEF') and sade(k) in KEM and not re.search('spine|shoulder|breast',k)}
C=np.diag([-1.,1,-1,1]);C[:3,3]=[0,-1.53,.02]   # kamera uzayı: -z ileri
def m2q(m):
    K=np.array([[m[0,0]-m[1,1]-m[2,2],0,0,0],[m[0,1]+m[1,0],m[1,1]-m[0,0]-m[2,2],0,0],[m[0,2]+m[2,0],m[1,2]+m[2,1],m[2,2]-m[0,0]-m[1,1],0],[m[2,1]-m[1,2],m[0,2]-m[2,0],m[1,0]-m[0,1],m[0,0]+m[1,1]+m[2,2]]])/3
    w,v=np.linalg.eigh(K);return v[:,-1]
def pq(W):
    o=[]
    for k in range(len(KEM)):
        m=C@W[sk['joints'][jn[k]]];R3=m[:3,:3]/np.linalg.norm(m[:3,:3],axis=0);o.append(np.r_[m[:3,3],m2q(R3)])
    return np.array(o)
W=world({});M=np.stack([W[sk['joints'][u]]@ib[u] for u in range(len(ib))]);S4=np.einsum('nk,nkij->nij',Wt/Wt.sum(1,keepdims=True),M[J]);p=(np.einsum('nij,nj->ni',S4,np.c_[P,np.ones(len(P))])@C.T)[:,:3];nr=np.einsum('nij,nj->ni',S4[:,:3,:3],Nn)@C[:3,:3].T;nr/=np.linalg.norm(nr,axis=1,keepdims=True)
J2=np.vectorize(lambda u:jm.get(int(u),0))(J)
f=lambda a,t:base64.b64encode(np.asarray(a,t).tobytes()).decode()
out=dict(kaynak='Fists (2025) | First Person Animations, 1Matzh, sketchfab.com, CC BY 4.0 (küçültüldü, kol eklendi)',kemik=KEM,ref=f(pq(W),'<f4'),p=f(p,'<f4'),n=f(nr,'<f4'),uv=f(UV,'<f4'),i=f(idx,'<u2'),j=f(J2,'u1'),w=f(Wt/Wt.sum(1,keepdims=True),'<f4'),klip={})
for a in['Idle','Walk','Sprint_Type_1','Sprint_Type_2','Block_Loop','Take_Loop','Take_Start','Inspect','Idle_Fidget']:
    T,al=klip(a);n=max(2,round(T*24));K=np.stack([pq(al(T*k/n)) for k in range(n+1)]);out['klip'][a]=dict(T=float(T),n=n+1,v=f(np.round(K*16000).clip(-32767,32767),'<i2'))
json.dump(out,open('el.json','w'))
for k in range(3):
    v=j['bufferViews'][j['images'][k]['bufferView']];open(f'/tmp/el{k}.png','wb').write(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])
print(j['materials'][0]);
for a,k in(('el.jpg',j['textures'][0]['source']),('el-n.jpg',j['textures'][j['materials'][0].get('normalTexture',{'index':2})['index']]['source'])):subprocess.run(['ffmpeg','-v','error','-y','-i',f'/tmp/el{k}.png','-vf','scale=1024:1024','-q:v','3',a])
