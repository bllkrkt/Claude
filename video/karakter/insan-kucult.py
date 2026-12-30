# Quaternius "Ultimate Modular Men/Women" (CC0) .gltf → yalnız gereken hareketlerle küçük .glb: python3 insan-kucult.py girdi.gltf çıktı.glb
import sys,json,base64,struct
g,o=sys.argv[1:3];j=json.load(open(g));B=[base64.b64decode(b['uri'].split(',')[1]) for b in j['buffers']]
TUT={'Idle','Idle_Neutral','Run','Walk','Wave','HitRecieve','Interact'}
j['animations']=[dict(a,name=a['name'].split('|')[-1]) for a in j['animations'] if a['name'].split('|')[-1] in TUT]
use=[];
def al(i):
    if i not in use:use.append(i)
    return use.index(i)
for m in j['meshes']:
    for p in m['primitives']:
        p['attributes']={k:al(v) for k,v in p['attributes'].items()};p['indices']=al(p['indices'])
for s in j['skins']:s['inverseBindMatrices']=al(s['inverseBindMatrices'])
for a in j['animations']:
    for s in a['samplers']:s['input']=al(s['input']);s['output']=al(s['output'])
out=b'';A=[];V=[];gor={}
for i in use:
    a=dict(j['accessors'][i]);v=a['bufferView']
    if v not in gor:
        w=dict(j['bufferViews'][v]);d=B[w['buffer']][w.get('byteOffset',0):w.get('byteOffset',0)+w['byteLength']];w.update(buffer=0,byteOffset=len(out));out+=d+b'\0'*(-len(d)%4);gor[v]=len(V);V.append(w)
    a['bufferView']=gor[v];A.append(a)
j.update(accessors=A,bufferViews=V,buffers=[{'byteLength':len(out)}]);js=json.dumps(j).encode();js+=b' '*(-len(js)%4)
open(o,'wb').write(struct.pack('<4sIII4s',b'glTF',2,28+len(js)+len(out),len(js),b'JSON')+js+struct.pack('<I4s',len(out),b'BIN\0')+out)
