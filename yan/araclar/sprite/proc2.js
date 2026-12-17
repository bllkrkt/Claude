// Kodla kurulan 3B modeller (köy, harita tehlikeleri, eşya simgeleri)
import * as THREE from 'three';
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:0},o));
const MET=(c)=>M(c,{metalness:.55,roughness:.32});
const mesh=(g,m,p=[0,0,0],r=[0,0,0],s)=>{const x=new THREE.Mesh(g,m);x.position.set(...p);x.rotation.set(...r);if(s)x.scale.set(...s);return x};
const grp=(...a)=>{const g=new THREE.Group();a.forEach(x=>g.add(x));return g};
const lathe=(pts,seg=28)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);
const gem=(c,r=.18)=>mesh(new THREE.OctahedronGeometry(r,0),M(c,{roughness:.15,metalness:.1,emissive:c,emissiveIntensity:.35}));
// sivri dikenli, benekli mantar (yay)
function mush(){const cap=lathe([[0,.95],[.5,.92],[.85,.75],[1.0,.5],[.95,.38],[.3,.42],[0,.42]],36);
  const g=grp(mesh(lathe([[0,0],[.3,0],[.26,.2],[.22,.45],[0,.45]],20),M(0xf0e4cc)),mesh(cap,M(0xe8453c,{roughness:.45})));
  for(let i=0;i<9;i++){const a=i/9*Math.PI*2+(i%2)*.3,r=i<3?.25:.62;const d=mesh(new THREE.SphereGeometry(.11,10,8),M(0xffffff,{roughness:.5}),[Math.cos(a)*r*(i<3?.6:1),i<3?.93:.8,Math.sin(a)*r*(i<3?.6:1)],[0,0,0],[1,.45,1]);g.add(d)}return g}
// çöken taş levha (çatlaklı)
function slab(){const g=new THREE.Group();const st=M(0x8a6a58,{roughness:.9}),dk=M(0x4a342a,{roughness:.95});
  const parts=[[-.6,0,.55],[.05,.02,.6],[.62,-.01,.5]];for(const [x,y,w] of parts){const b=mesh(new THREE.BoxGeometry(w,.32,.7,3,1,2),st,[x,y,0],[0,0,(x*7%1-.5)*.05]);
   const pos=b.geometry.attributes.position;for(let i=0;i<pos.count;i++){pos.setY(i,pos.getY(i)+(Math.sin(i*12.9)*.03));pos.setX(i,pos.getX(i)+(Math.cos(i*7.1)*.02))}b.geometry.computeVertexNormals();g.add(b)}
  g.add(mesh(new THREE.BoxGeometry(1.9,.08,.6),dk,[0,-.19,0]));for(let i=0;i<5;i++)g.add(mesh(new THREE.ConeGeometry(.07,.25,5),st,[-.8+i*.4,-.32,0],[Math.PI,0,0]));return g}
// ateş deliği ızgarası
function vent(){const g=new THREE.Group();const ir=MET(0x3a3a44),hot=M(0xff6a1a,{emissive:0xff4a00,emissiveIntensity:1.2});
  g.add(mesh(new THREE.BoxGeometry(1.2,.22,.6),ir,[0,.11,0]));g.add(mesh(new THREE.BoxGeometry(.9,.05,.4),hot,[0,.2,0]));for(let i=0;i<5;i++)g.add(mesh(new THREE.BoxGeometry(.06,.08,.5),ir,[-.36+i*.18,.24,0]));
  for(const x of[-.52,.52])g.add(mesh(new THREE.CylinderGeometry(.06,.06,.06,8),MET(0x8a8a9a),[x,.24,.2],[0,0,0]));return g}
// buz sarkıtı
function ici(){const ic=M(0xbfeaff,{roughness:.1,metalness:.1,transparent:true,opacity:.92,emissive:0x2a6a9a,emissiveIntensity:.25});
  return grp(mesh(new THREE.ConeGeometry(.28,1.5,7),ic,[0,-.75,0],[Math.PI,0,0]),mesh(new THREE.ConeGeometry(.12,.6,6),ic,[.2,-.3,0],[Math.PI,0,.1]),mesh(new THREE.ConeGeometry(.1,.5,6),ic,[-.18,-.25,.05],[Math.PI,0,-.1]),mesh(new THREE.BoxGeometry(.7,.12,.4),M(0xeaf6ff),[0,.05,0]))}
// demir parmaklık kapı parçası (bir karo yüksekliği)
function gate(){const g=new THREE.Group();const ir=MET(0x4a4a5a),gd=MET(0xc8a048);for(let i=0;i<4;i++)g.add(mesh(new THREE.CylinderGeometry(.06,.06,1,8),ir,[-.36+i*.24,.5,0]));
  g.add(mesh(new THREE.BoxGeometry(1,.1,.14),ir,[0,.25,0]));g.add(mesh(new THREE.BoxGeometry(1,.1,.14),ir,[0,.75,0]));for(let i=0;i<4;i++)g.add(mesh(new THREE.SphereGeometry(.05,8,6),gd,[-.36+i*.24,.25,.08]));return g}
// kanca halkası
function hook(){const ir=MET(0x8a7a5a),gd=MET(0xe0b040);return grp(mesh(new THREE.TorusGeometry(.4,.09,12,32),gd),mesh(new THREE.CylinderGeometry(.06,.06,.5,8),ir,[0,.62,0]),mesh(new THREE.BoxGeometry(.4,.12,.25),ir,[0,.9,0]))}
// rün plakası
function plate(){return grp(mesh(new THREE.CylinderGeometry(.62,.7,.16,8),M(0x5a546a,{roughness:.85}),[0,.08,0]),mesh(new THREE.CylinderGeometry(.48,.5,.06,8),M(0x7a7090,{roughness:.6}),[0,.18,0]))}
// taş yazıt (rün sırası panosu)
function stele(){const st=M(0x6a6478,{roughness:.9});const g=grp(mesh(new THREE.BoxGeometry(2.2,1.4,.3,4,4,1),st,[0,.85,0]),mesh(new THREE.BoxGeometry(2.5,.22,.5),M(0x4a4458),[0,.11,0]),mesh(new THREE.BoxGeometry(2.4,.16,.4),M(0x4a4458),[0,1.6,0]));
  const fr=M(0x9a8ab8,{roughness:.5});g.add(mesh(new THREE.BoxGeometry(2,.05,.04),fr,[0,1.45,.17]));g.add(mesh(new THREE.BoxGeometry(2,.05,.04),fr,[0,.25,.17]));return g}
// sokak feneri
function lamp(){const ir=MET(0x2a2a30),gl=M(0xffd27a,{emissive:0xffb040,emissiveIntensity:1.4});
  return grp(mesh(new THREE.CylinderGeometry(.07,.1,2.6,8),ir,[0,1.3,0]),mesh(new THREE.BoxGeometry(.3,.12,.3),ir,[0,2.62,0]),mesh(new THREE.BoxGeometry(.24,.34,.24),gl,[0,2.85,0]),mesh(new THREE.ConeGeometry(.24,.2,4),ir,[0,3.12,0],[0,Math.PI/4,0]),mesh(new THREE.CylinderGeometry(.18,.22,.15,8),ir,[0,.07,0]))}
// kuyu
function well(){const st=M(0x9a9088,{roughness:.9}),wd=M(0x8a5a30),rf=M(0x9a4a2a);const g=new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(.75,.8,.8,16,1,true),st,[0,.4,0]));g.add(mesh(new THREE.TorusGeometry(.75,.09,8,20),M(0xb0a8a0),[0,.8,0],[Math.PI/2,0,0]));g.add(mesh(new THREE.CircleGeometry(.7,16),M(0x2a4a6a),[0,.55,0],[-Math.PI/2,0,0]));
  for(const x of[-.7,.7])g.add(mesh(new THREE.BoxGeometry(.1,1.5,.1),wd,[x,1.4,0]));g.add(mesh(new THREE.CylinderGeometry(.08,.08,1.5,8),wd,[0,1.8,0],[0,0,Math.PI/2]));
  g.add(mesh(new THREE.BoxGeometry(.3,.28,.3),M(0x6a4a2a),[0,1.4,0]));const r1=mesh(new THREE.BoxGeometry(1.9,.06,.9),rf,[0,2.35,.3],[.6,0,0]),r2=mesh(new THREE.BoxGeometry(1.9,.06,.9),rf,[0,2.35,-.3],[-.6,0,0]);g.add(r1,r2);return g}
// eşya simgeleri: v=çeşit 0..2
const steel=()=>MET(0xc8ccd8),dark=()=>MET(0x5a5a68),gold=()=>MET(0xe0b040),lth=()=>M(0x8a5a30,{roughness:.7}),cloth=c=>M(c,{roughness:.75});
function helm(v){const g=new THREE.Group();const s=v===2?gold():steel();
  if(v===1){g.add(mesh(lathe([[0,1.05],[.35,1],[.6,.8],[.68,.5],[.7,.1],[.75,0],[0,0]]),M(0x7a4a2a,{roughness:.8})));g.add(mesh(new THREE.TorusGeometry(.72,.06,8,30),dark(),[0,.1,0],[Math.PI/2,0,0]));return g}
  g.add(mesh(lathe([[0,1.0],[.4,.95],[.62,.75],[.66,.4],[.64,0],[0,0]]),s));g.add(mesh(new THREE.BoxGeometry(.1,.55,.12),s,[0,.25,.64]));g.add(mesh(new THREE.BoxGeometry(.9,.08,.1),dark(),[0,.45,.6]));
  if(v===2){for(let i=0;i<5;i++){const a=-.9+i*.45;g.add(mesh(new THREE.ConeGeometry(.08,.35,6),gold(),[Math.sin(a)*.55,1.0,Math.cos(a)*.3]))}g.add(gem(0xff3a4a,.12).translateY(.78).translateZ(.62))}
  else g.add(mesh(new THREE.ConeGeometry(.08,.5,8),M(0xd83a3a),[0,1.2,0]));return g}
function armor(v){const g=new THREE.Group();const s=v===0?lth():v===1?steel():gold();
  g.add(mesh(lathe([[0,1.2],[.45,1.2],[.6,1.0],[.62,.6],[.52,.15],[.5,0],[0,0]]),s,[0,0,0],[0,0,0],[1,1,.6]));
  for(const x of[-1,1])g.add(mesh(new THREE.SphereGeometry(.3,16,10,0,Math.PI*2,0,Math.PI/2),v===0?M(0x5a3a1a):dark(),[x*.62,1.08,0],[0,0,x*-.4],[1,.7,1]));
  g.add(mesh(new THREE.BoxGeometry(1.0,.12,.4),v===0?M(0x3a2a1a):dark(),[0,.3,0]));g.add(mesh(new THREE.BoxGeometry(.18,.16,.42),gold(),[0,.3,.02]));
  if(v===2)g.add(gem(0x4ab8ff,.14).translateY(.85).translateZ(.38));if(v===1)for(let i=0;i<3;i++)g.add(mesh(new THREE.BoxGeometry(.9,.03,.42),dark(),[0,.55+i*.15,0]));return g}
function boots(v){const g=new THREE.Group();const s=v===0?lth():v===1?steel():M(0x3a6ad8,{roughness:.5});
  for(const z of[-.3,.3]){const b=grp(mesh(new THREE.CylinderGeometry(.22,.24,.8,14),s,[0,.55,0]),mesh(new THREE.BoxGeometry(.5,.28,.42,2,1,1),s,[.14,.14,0]),mesh(new THREE.BoxGeometry(.55,.06,.46),M(0x2a1a10),[.14,.02,0]),mesh(new THREE.TorusGeometry(.24,.04,6,16),v===2?gold():dark(),[0,.92,0],[Math.PI/2,0,0]));b.position.z=z;b.position.x=z*.4;g.add(b)}
  if(v===2)for(const z of[-.3,.3])g.add(mesh(new THREE.ConeGeometry(.08,.4,4),M(0xffffff),[-.2+z*.4,.75,z+(z>0?.12:-.12)],[0,0,Math.PI/2.5]));return g}
function ring(v){const cs=[0xff3a4a,0x3ad86a,0xb05aff];return grp(mesh(new THREE.TorusGeometry(.5,.12,14,40),v===1?steel():gold(),[0,.5,0]),mesh(new THREE.CylinderGeometry(.2,.16,.14,8),gold(),[0,1.0,0]),gem(cs[v],.2).translateY(1.17))}
function charm(v){const cs=[0x4ab8ff,0xff8a3a,0xd85aff];const g=grp(mesh(new THREE.TorusGeometry(.42,.06,10,30,Math.PI),gold(),[0,.95,0]));
  const sh=v===1?new THREE.CylinderGeometry(.34,.34,.12,6):v===2?new THREE.OctahedronGeometry(.36,0):new THREE.CylinderGeometry(.34,.34,.12,24);
  g.add(mesh(sh,gold(),[0,.4,0],[Math.PI/2,0,0]));g.add(gem(cs[v],.2).translateY(.4).translateZ(.1));return g}
// menü: dişli (ayarlar), hediye kutusu
function gear2(){const sh=new THREE.Shape();const N=8;for(let i=0;i<N*4;i++){const a=i/(N*4)*Math.PI*2,r=(i%4<2)?1.25:1;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
  const h=new THREE.Path();h.absarc(0,0,.42,0,Math.PI*2,true);sh.holes.push(h);const g=new THREE.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2});g.center();
  return grp(mesh(g,MET(0xb8bcc8)))}
function gift(){const g=grp(mesh(new THREE.BoxGeometry(1.2,.9,1.2),M(0xd83a4a,{roughness:.5}),[0,.45,0]),mesh(new THREE.BoxGeometry(1.32,.25,1.32),M(0xe8505e,{roughness:.5}),[0,1.0,0]));
  const rb=M(0xf5c242,{roughness:.35,metalness:.3});g.add(mesh(new THREE.BoxGeometry(.2,1.16,1.34),rb,[0,.58,0]),mesh(new THREE.BoxGeometry(1.34,1.16,.2),rb,[0,.58,0]));
  for(const s of[-1,1])g.add(mesh(new THREE.TorusGeometry(.22,.07,8,20),rb,[s*.2,1.25,0],[0,0,s*.6],[1,.7,1]));return g}
function trophy(){const gd=gold();return grp(mesh(lathe([[0,1.5],[.55,1.5],[.5,1.1],[.3,.85],[.08,.7],[.08,.35],[.35,.2],[.4,0],[0,0]]),gd),mesh(new THREE.TorusGeometry(.2,.05,8,16,Math.PI),gd,[.55,1.2,0],[0,0,-Math.PI/2]),mesh(new THREE.TorusGeometry(.2,.05,8,16,Math.PI),gd,[-.55,1.2,0],[0,0,Math.PI/2]))}
function sword(){const s=steel();return grp(mesh(new THREE.BoxGeometry(.16,1.6,.05),s,[0,1.25,0]),mesh(new THREE.ConeGeometry(.113,.22,4),s,[0,2.16,0],[0,Math.PI/4,0],[1,1,.32]),mesh(new THREE.BoxGeometry(.7,.1,.14),gold(),[0,.45,0]),mesh(new THREE.CylinderGeometry(.06,.06,.4,8),M(0x5a3018),[0,.22,0]),mesh(new THREE.SphereGeometry(.09,10,8),gold(),[0,0,0]))}
function crossed(){const a=sword(),b=sword();a.rotation.z=-.72;b.rotation.z=.72;a.position.set(-1.05,-.1,-.1);b.position.set(1.05,-.1,-.15);const sh=grp(mesh(new THREE.CylinderGeometry(.75,.75,.15,6),M(0x3a5aa8,{roughness:.5}),[0,0,0],[Math.PI/2,0,Math.PI/6]),mesh(new THREE.TorusGeometry(.75,.07,6,6),gold(),[0,0,.08],[0,0,Math.PI/6]),gem(0xf5c242,.2).translateZ(.12));sh.position.y=1.15;sh.position.z=.25;sh.scale.setScalar(.72);return grp(a,b,sh)}
function hourglass(){const gd=gold(),gl=M(0xbfe6ff,{transparent:true,opacity:.55,roughness:.1}),sd=M(0xf0c060,{roughness:.8});
  return grp(mesh(new THREE.CylinderGeometry(.6,.6,.12,16),gd,[0,0,0]),mesh(new THREE.CylinderGeometry(.6,.6,.12,16),gd,[0,1.6,0]),mesh(lathe([[.45,.06],[.4,.4],[.08,.8],[.4,1.2],[.45,1.54]]),gl),mesh(new THREE.ConeGeometry(.33,.35,16),sd,[0,.24,0]),
   ...[-1,1].map(s=>mesh(new THREE.CylinderGeometry(.05,.05,1.5,8),M(0x6a4020),[s*.52,.8,0])))}
function arrow(){const g=new THREE.Group();g.add(mesh(new THREE.CylinderGeometry(.035,.035,1.6,8),M(0x9a6a3a),[0,0,0],[0,0,Math.PI/2]));
  g.add(mesh(new THREE.ConeGeometry(.09,.28,4),MET(0xd8dce8),[.92,0,0],[0,0,-Math.PI/2]));
  for(const a of[0,2.1,4.2]){const f=mesh(new THREE.BoxGeometry(.34,.16,.01),M(0xe8e4d8),[-.66,Math.cos(a)*.08,Math.sin(a)*.08],[a,0,0]);g.add(f)}
  g.add(mesh(new THREE.CylinderGeometry(.05,.05,.06,8),M(0xc83a3a),[-.45,0,0],[0,0,Math.PI/2]));return g}
function gemz(){const c=M(0x4ae8ff,{roughness:.12,metalness:.15,emissive:0x1a8aaa,emissiveIntensity:.45});const g=grp(mesh(new THREE.OctahedronGeometry(.6,0),c,[0,.7,0],[0,.4,0],[.8,1.25,.8]));
  g.add(mesh(new THREE.OctahedronGeometry(.32,0),c,[.5,.35,.1],[0,.2,.3],[.8,1.2,.8]),mesh(new THREE.OctahedronGeometry(.28,0),c,[-.45,.3,.1],[0,.6,-.3],[.8,1.2,.8]));return g}
function coin1(){const gd=M(0xf5c242,{metalness:.5,roughness:.3,emissive:0x6a4a00,emissiveIntensity:.3});return grp(mesh(new THREE.CylinderGeometry(.6,.6,.14,32),gd,[0,.6,0],[Math.PI/2,0,0]),mesh(new THREE.TorusGeometry(.5,.05,8,32),M(0xffe27a,{metalness:.5,roughness:.25}),[0,.6,.08]),mesh(new THREE.BoxGeometry(.18,.42,.04),M(0xffe27a),[0,.6,.09]))}
function lock(){const gd=M(0xe0b040,{metalness:.5,roughness:.3});return grp(mesh(new THREE.BoxGeometry(.9,.75,.3),gd,[0,.38,0]),mesh(new THREE.TorusGeometry(.3,.08,10,24,Math.PI),MET(0xc8ccd8),[0,.75,0]),mesh(new THREE.CylinderGeometry(.08,.08,.05,12),M(0x2a1a10),[0,.45,.16],[Math.PI/2,0,0]),mesh(new THREE.BoxGeometry(.06,.2,.05),M(0x2a1a10),[0,.32,.16]))}
// köy yapıları
function forge(){const br=M(0x7a4a3a,{roughness:.9}),dk=M(0x3a2a26,{roughness:.9}),fire=M(0xff7a2a,{emissive:0xff5a10,emissiveIntensity:2});const g=new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(1.8,1.3,1.4),br,[0,.65,0]),mesh(new THREE.BoxGeometry(1.95,.18,1.55),dk,[0,1.38,0]),mesh(new THREE.BoxGeometry(.9,.6,.1),fire,[0,.6,.71]),mesh(new THREE.BoxGeometry(1.1,.08,.2),dk,[0,.95,.72]));
  g.add(mesh(new THREE.CylinderGeometry(.35,.5,2.6,8),br,[0,2.7,-.2]),mesh(new THREE.CylinderGeometry(.42,.42,.2,8),dk,[0,4.05,-.2]));
  for(let i=0;i<4;i++)g.add(mesh(new THREE.BoxGeometry(.2,.12,.12),fire,[-.3+i*.2,.35,.7]));return g}
function tent(c1,c2){c1=c1||0x3a6ad8;c2=c2||0xf0e8d8;const g=new THREE.Group();const N=12;for(let i=0;i<N;i++){const sh=new THREE.ConeGeometry(1.6,2.2,N,1,true,i/N*Math.PI*2,Math.PI*2/N);g.add(mesh(sh,M(i%2?c1:c2,{side:THREE.DoubleSide,roughness:.8}),[0,1.1,0]))}
  g.add(mesh(new THREE.CylinderGeometry(.04,.04,.9,6),M(0x6a4a2a),[0,2.6,0]),mesh(new THREE.PlaneGeometry(.5,.3),M(c1,{side:THREE.DoubleSide}),[.25,2.9,0]),mesh(new THREE.PlaneGeometry(.7,1.2),M(0x2a1a10),[0,.6,1.33],[-.55,0,0]));return g}
function target(){const g=new THREE.Group();const cs=[0xf0e8d8,0xd83a3a,0xf0e8d8,0xd83a3a,0xf5c242];cs.forEach((c,i)=>g.add(mesh(new THREE.CylinderGeometry(.6-i*.12,.6-i*.12,.08,24),M(c,{roughness:.8}),[0,1.2,.05+i*.012],[Math.PI/2,0,0])));
  g.add(mesh(new THREE.BoxGeometry(.08,1.3,.08),M(0x6a4a2a),[-.3,.6,-.15],[.2,0,.1]),mesh(new THREE.BoxGeometry(.08,1.3,.08),M(0x6a4a2a),[.3,.6,-.15],[.2,0,-.1]),mesh(new THREE.BoxGeometry(.08,1.2,.08),M(0x6a4a2a),[0,.55,-.45],[-.4,0,0]));
  for(const [x,y] of[[.1,1.3],[-.2,1.1]])g.add(mesh(new THREE.CylinderGeometry(.015,.015,.6,5),M(0x8a5a2a),[x,y,.3],[Math.PI/2,0,0]));return g}
function dome(c){const gd=M(c||0xf5c242,{metalness:.55,roughness:.28});return grp(mesh(new THREE.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2),gd,[0,.3,0]),mesh(new THREE.CylinderGeometry(1.05,1.05,.3,24),M(0xe8dcc8,{roughness:.7}),[0,.15,0]),mesh(new THREE.CylinderGeometry(.05,.05,.6,6),gd,[0,1.55,0]),mesh(new THREE.SphereGeometry(.14,12,8),gd,[0,1.9,0]))}
function spire(c){const r=M(c||0x7a4ab8,{roughness:.55});const st=M(0x9a8a7a,{roughness:.9}),st2=M(0x6a5a50,{roughness:.9});const g=grp(mesh(new THREE.BoxGeometry(1.6,1.8,1.6),st,[0,.9,0]),mesh(new THREE.BoxGeometry(1.75,.14,1.75),st2,[0,1.85,0]),mesh(new THREE.BoxGeometry(1.75,.2,1.75),st2,[0,.1,0]),mesh(new THREE.ConeGeometry(1.3,2.6,4),r,[0,3.1,0],[0,Math.PI/4,0]));
  for(const x of[-.45,.45])g.add(mesh(new THREE.BoxGeometry(.4,.9,.05),M(0x2a1a3a),[x,1.1,.81]));g.add(mesh(new THREE.TorusGeometry(.3,.07,6,16),MET(0xc8a048),[0,1.25,.83]));
  g.add(mesh(lathe([[0,.0],[.22,0],[.3,-.35],[.38,-.5],[0,-.5]]),MET(0xd8a840),[0,1.45,0]));g.add(mesh(new THREE.CylinderGeometry(.04,.04,.8,6),MET(0xf5c242),[0,4.7,0]),mesh(new THREE.BoxGeometry(.4,.06,.06),MET(0xf5c242),[0,4.85,0]));return g}
function brew(){return grp(mesh(new THREE.CylinderGeometry(.48,.48,.04,20),M(0x6aff6a,{emissive:0x3aff4a,emissiveIntensity:1.4}),[0,.82,0]))}
function flagp(c){return grp(mesh(new THREE.CylinderGeometry(.05,.06,3.6,8),M(0x5a4a3a),[0,1.8,0]),mesh(new THREE.BoxGeometry(1.1,.62,.03),M(c||0xd83a3a,{roughness:.7}),[.57,3.2,0]),mesh(new THREE.SphereGeometry(.09,8,6),MET(0xf5c242),[0,3.65,0]))}
function sign(c,sym){const wd=M(0x8a5a30),b=M(c||0x3a6ad8);const g=grp(mesh(new THREE.BoxGeometry(.06,.06,1.0),M(0x3a2a20),[0,0,.5]),mesh(new THREE.BoxGeometry(.04,.5,.04),M(0x3a2a20),[0,-.25,.9]),mesh(new THREE.BoxGeometry(.06,.7,.8),b,[0,-.85,.6]),mesh(new THREE.BoxGeometry(.07,.08,.84),wd,[0,-.48,.6]));return g}
export const PROC2={arrow,forge,tent,target,dome,spire,brew,flagp,sign,gemz,coin1,lock,mush,slab,vent,ici,gate,hook,plate,stele,lamp,well,gear2,gift,trophy,crossed,hourglass,
 helm0:()=>helm(0),helm1:()=>helm(1),helm2:()=>helm(2),armor0:()=>armor(0),armor1:()=>armor(1),armor2:()=>armor(2),boots0:()=>boots(0),boots1:()=>boots(1),boots2:()=>boots(2),
 ring0:()=>ring(0),ring1:()=>ring(1),ring2:()=>ring(2),charm0:()=>charm(0),charm1:()=>charm(1),charm2:()=>charm(2)};
