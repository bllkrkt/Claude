# Görünüm denemeleri (v33): assets KOPYASININ içinde çalıştır; window.__stil = 1 çizgi film, 2 karanlık destan, 3 oyuncak figür
p='sahne3d.js';s=open(p,encoding='utf8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]);s=s.replace(a,b)
r("const PI=Math.PI;","const PI=Math.PI;const ST=window.__stil||0;")
r("function mat(c,o){return new T.MeshStandardMaterial(Object.assign({color:c,roughness:.75,metalness:0,envMapIntensity:.5},o||{}))}",
"""function mat(c,o){const m=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.75,metalness:0,envMapIntensity:.5},o||{}));if(ST){m.onBeforeCompile=sh=>stl(sh);m.customProgramCacheKey=()=>'st'+ST}return m}
const STF={1:'float dl=max(dot(diffuseColor.rgb,vec3(.333)),.03);float l=dot(outgoingLight-totalEmissiveRadiance,vec3(.333))/dl;float bd=mix(.42,.8,smoothstep(.40,.46,l));bd=mix(bd,1.12,smoothstep(.72,.78,l));vec3 sc=mix(vec3(.72,.74,1.05),vec3(1.0),smoothstep(.40,.78,l));outgoingLight=diffuseColor.rgb*sc*bd+totalEmissiveRadiance*.8;float g=dot(outgoingLight,vec3(.3,.6,.1));outgoingLight=max(vec3(0.),mix(vec3(g),outgoingLight,1.22));',
2:'float g=dot(outgoingLight,vec3(.3,.6,.1));outgoingLight=mix(vec3(g)*vec3(.92,.96,1.12),outgoingLight,.78);outgoingLight=pow(max(outgoingLight,vec3(0.)),vec3(1.12))*1.02;',
3:'vec3 vq=normalize(vViewPosition);float fr=pow(1.-saturate(dot(vq,normal)),3.);float up=saturate(normal.y*.5+.5);outgoingLight=mix(outgoingLight,diffuseColor.rgb*(.62+.5*up),.45)+fr*vec3(.35,.4,.5)*.6;float g=dot(outgoingLight,vec3(.3,.6,.1));outgoingLight=max(vec3(0.),mix(vec3(g),outgoingLight,1.35));'};
function stl(sh){sh.fragmentShader=sh.fragmentShader.replace('#include <output_fragment>','{'+STF[ST]+'}\\n#include <output_fragment>')}
const OLM={};function olMat(w){const k=w.toFixed(4);if(!OLM[k]){const m=new T.MeshBasicMaterial({color:ST===1?0x14101c:0x2a2238,side:T.BackSide});m.userData.keep=1;m.userData.fx=1;m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\ntransformed+=normalize(normal)*'+w.toFixed(5)+';')};m.customProgramCacheKey=()=>'ol'+k;OLM[k]=m}return OLM[k]}
function outl(o,w){const L=[];o.traverse(n=>{if(n.isMesh&&!n.isInstancedMesh&&n.material&&!n.material.transparent&&n.material.isMeshStandardMaterial&&n.material.side===T.FrontSide)L.push(n)});for(const n of L){const sc=Math.max(n.scale.x,n.scale.y,n.scale.z)||1,q=new T.Mesh(n.geometry,olMat(w/sc));n.add(q)}return o}""")
r("function rimCompile(sh){","function rimCompile(sh){if(ST)stl(sh);")
r("rimKey=()=>'rim'","rimKey=()=>'rim'+ST")
r("function prep(o){bake(o);","function prep(o){bake(o);if(ST===1||ST===3)setTimeout(()=>{try{outl(o,ST===1?.022:.011)}catch(e){}},0);")
r("env=buildEnv(z);","env=buildEnv(z);if(ST===1)outl(env,.035);")
r("if(o.hs2)hd.scale.setScalar(o.hs2);","hd.scale.setScalar((o.hs2||1)*(ST===3?1.55:ST===1?1.22:1));if(ST===3)hd.position.y+=.1;")
r("S(M(sph(ar*1.12,7,5),gl,0,-.6*a,.01,A),.95,1.1,.85);","S(M(sph(ar*(ST===3?1.75:1.12),9,7),gl,0,-.6*a,.01,A),.95,1.1,.85);")
r("ren.toneMappingExposure=1.22;","ren.toneMappingExposure=[1.22,1,.92,.95][ST];if(ST===1||ST===3)ren.toneMapping=T.LinearToneMapping;")
r("const d=ZD[z];env=","const d=ZD[z];if(ST===2&&!d.dk){d.dk=1;const q=(c,t,k)=>new T.Color(c).multiplyScalar(k).lerp(new T.Color(t),.35).getHex();d.top=q(d.top,0x0a0c1c,.22);d.bot=q(d.bot,0xb0401a,.5);d.fog=q(d.fog,0x2a1a22,.28);d.gnd=q(d.gnd,0x1a1814,.45);d.g2=q(d.g2,0x1a1814,.45);d.plat=q(d.plat,0x2a2420,.55);d.sun=0xffa860;d.si=.9;d.hi=.38;d.hs=0x4a5a8a;d.hg=0x1a1210;d.rim=0xff9a50;d.fn=8;d.ff=26}env=")
open(p,'w',encoding='utf8').write(s)
