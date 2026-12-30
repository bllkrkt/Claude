// "Tavuk" kısa videosu: her kare yalnızca t'ye (saniye) bağlıdır → window.kare(t) çizer.
import * as T from 'three';
import {RoundedBoxGeometry as RB} from 'a/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'a/environments/RoomEnvironment.js';
await document.fonts.load('800 20px J','Aş');await document.fonts.load('600 20px J','Aş');await document.fonts.load('italic 600 20px J','Aş');
const q=new URLSearchParams(location.search),W=+(q.get('w')||1080),H=W*16/9;
const out=document.getElementById('c');out.width=W;out.height=H;const g2=out.getContext('2d');
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H,false);
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const S=new T.Scene();S.background=new T.Color(0x1a1830);S.fog=new T.Fog(0xcbb8a8,14,40);
S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.28;
const cam=new T.PerspectiveCamera(68,W/H,.03,60);S.add(cam);
// ---- yardımcılar
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,
 rnd=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)},PI=Math.PI,
 back=x=>{x=cl(x)-1;return 1+2.7*x*x*x+1.7*x*x};
const mats={};const M=(c,r=.8,m=0,e=0)=>mats[[c,r,m,e]]??=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e?c:0,emissiveIntensity:e});
const G=(p=S,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
const add=(geo,m,p,x,y,z,sh=1)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=!!sh;o.receiveShadow=true;p.add(o);return o};
const box=(p,m,x,y,z,w,h,d,r=.015)=>add(r?new RB(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01)):new T.BoxGeometry(w,h,d),m,p,x,y,z);
const cyl=(p,m,x,y,z,r,h,r2=r,n=28)=>add(new T.CylinderGeometry(r2,r,h,n),m,p,x,y,z);
const sph=(p,m,x,y,z,r,sx=1,sy=1,sz=1)=>{const o=add(new T.SphereGeometry(r,28,20),m,p,x,y,z);o.scale.set(sx,sy,sz);return o};
const cap=(p,m,a,b,r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B),o=add(new T.CapsuleGeometry(r,L,6,14),m,p,0,0,0);
 o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return o};
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.redraw=k=>{if(t.k===k)return;t.k=k;x.clearRect(0,0,w,h);f(x,w,h,k);t.needsUpdate=true};return t};
const tm=(t,o={})=>new T.MeshStandardMaterial({map:t,roughness:.75,...o});
const rep=(t,a,b)=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(a,b);return t};
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
// ---- ev: x -3..3, z -9..3
const wood=rep(tex(512,512,x=>{for(let i=0;i<8;i++)for(let j=0;j<2;j++){const s=rnd(i*3+j);x.fillStyle=`hsl(${24+s*5},${38+s*8}%,${40+s*9}%)`;x.fillRect(i*64,((j+i%2*.5)*256)%512,64,256);x.fillRect(i*64,((j+i%2*.5)*256)%512-512,64,256);
 x.strokeStyle='rgba(40,18,8,.16)';for(let k=0;k<5;k++){x.beginPath();x.moveTo(i*64+8+k*12,0);x.lineTo(i*64+8+k*12+rnd(k+i)*6,512);x.stroke()}
 x.fillStyle='rgba(30,12,5,.5)';x.fillRect(i*64,0,2,512);x.fillRect(i*64,((j+i%2*.5)*256)%512,64,2)}}),5,10);
const tile=rep(tex(256,256,x=>{x.fillStyle='#d9e6df';x.fillRect(0,0,256,256);for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#7fb7ae':'#eef4ee';x.fillRect(i*128+3,j*128+3,122,122)}}),10,2);
const wall=M(0xe9cfae,.95),wall2=M(0xdcc3a5,.95),white=M(0xf3efe6,.6),teal=M(0x2f7f83,.55),steel=M(0xc4ccd2,.28,.85),dark=M(0x22242c,.5),gold=M(0xd8a03c,.35,.7);
box(S,tm(wood),0,-.05,-3,6,.1,12,0);box(S,M(0xf4ece0,1),0,2.75,-3,6,.1,12,0).castShadow=false;S.children.at(-1).receiveShadow=false;
box(S,wall,3.05,1.35,-3,.1,2.7,12,0);box(S,wall,0,1.35,3.05,6,2.7,.1,0);
// arka duvar (pencere boşluklu)
box(S,wall,-1.15,1.35,-9.05,3.7,2.7,.1,0);box(S,wall,2.65,1.35,-9.05,.7,2.7,.1,0);box(S,wall,1.5,.65,-9.05,1.6,1.3,.1,0);box(S,wall,1.5,2.5,-9.05,1.6,.4,.1,0);
// sol duvar (kapı boşluklu) kapı z -5.95..-5.05
box(S,wall,-3.05,1.35,-7.48,.1,2.7,3.06,0);box(S,wall,-3.05,1.35,-1.02,.1,2.7,8.06,0);box(S,wall,-3.05,2.4,-5.5,.1,.6,.92,0);
for(const[x,z,w,d]of[[2.98,-3,.03,12],[-2.98,-1.02,.03,8.06],[-2.98,-7.48,.03,3.06]])box(S,white,x,.06,z,w,.12,d,.005);
// gece şehri
const city=tex(512,512,(x,w,h)=>{const s=x.createLinearGradient(0,0,0,h);s.addColorStop(0,'#232a5c');s.addColorStop(.6,'#c4567a');s.addColorStop(1,'#ffb066');x.fillStyle=s;x.fillRect(0,0,w,h);for(let i=0;i<9;i++){const bh=120+rnd(i)*190;x.fillStyle=i%2?'#1d1f3a':'#292a4a';x.fillRect(i*60-10,h-bh,56,bh);for(let a=0;a<4;a++)for(let b=0;b<bh/22-1;b++)if(rnd(i*50+a*9+b)>.5){x.fillStyle='#ffd98a';x.fillRect(i*60-3+a*12,h-bh+10+b*22,7,11)}}});
add(new T.PlaneGeometry(5,4),new T.MeshBasicMaterial({map:city,fog:false}),S,1.5,2.1,-10.6,0);
for(const x of[.72,1.5,2.28])box(S,white,x,1.8,-9,.06,1.05,.1);for(const y of[1.3,2.3])box(S,white,1.5,y,-9,1.62,.07,.14);
// salon
const rug=tex(256,512,(x,w,h)=>{x.fillStyle='#9c2f3a';x.fillRect(0,0,w,h);x.strokeStyle='#f0d9a4';x.lineWidth=10;x.strokeRect(16,16,w-32,h-32);x.fillStyle='#24476b';x.fillRect(44,44,w-88,h-88);x.fillStyle='#f0d9a4';for(let i=0;i<4;i++){x.save();x.translate(w/2,90+i*110);x.rotate(PI/4);x.fillRect(-32,-32,64,64);x.fillStyle='#9c2f3a';x.fillRect(-18,-18,36,36);x.restore();x.fillStyle='#f0d9a4'}});
box(S,tm(rug,{roughness:1}),0,.012,-1.2,2,.025,3.4,.005);
{const s=G(S,-2.45,0,-1.2),m=M(0x3f6f8f,.95),m2=M(0x4c82a6,.95);box(s,m,0,.25,0,.95,.35,2.2,.08);box(s,m,-.35,.65,0,.28,.7,2.2,.12);box(s,m,0,.45,1.1,.95,.5,.22,.1);box(s,m,0,.45,-1.1,.95,.5,.22,.1);box(s,m2,.1,.5,.5,.72,.2,.95,.08);box(s,m2,.1,.5,-.5,.72,.2,.95,.08);const y=box(s,M(0xe8a53a,.95),-.1,.75,.7,.15,.42,.42,.07);y.rotation.z=.35}
{const s=G(S,2.65,0,-1.2);box(s,M(0x6b4227),0,.25,0,.5,.45,1.9,.02);box(s,dark,-.02,1.05,0,.06,.85,1.45,.02);add(new T.PlaneGeometry(1.38,.78),new T.MeshBasicMaterial({map:tex(256,144,x=>{const s=x.createLinearGradient(0,0,0,144);s.addColorStop(0,'#3aa0e8');s.addColorStop(1,'#58c46a');x.fillStyle=s;x.fillRect(0,0,256,144);x.fillStyle='#fff';x.font='800 30px J';x.fillText('DURAKLATILDI',16,80)})}),s,-.055,1.05,0,0).rotation.y=-PI/2}
{const s=G(S,2.5,0,-3.1);cyl(s,M(0xb5583a),0,.2,0,.17,.4,.22);for(let i=0;i<11;i++){const a=i*2.4,h=.7+rnd(i)*.7;cap(s,M(0x3b7a45,.7),[0,.4,0],[Math.cos(a)*.22,h,Math.sin(a)*.22],.012);const l=sph(s,M(i%2?0x3f8c4c:0x2f7040,.6),Math.cos(a)*.27,h+.05,Math.sin(a)*.27,.13,1,.25,.6);l.rotation.set(.4,-a,.5)}}
for(const[z,c,w]of[[-2.6,'#e07a4a',.5],[.3,'#4a9aa0',.7]]){box(S,M(0x5a3822),-2.97,1.75,z,.04,.6,w,.01);add(new T.PlaneGeometry(w-.08,.52),tm(tex(128,128,x=>{x.fillStyle='#f7ead2';x.fillRect(0,0,128,128);x.fillStyle=c;x.beginPath();x.arc(64,52,28,0,7);x.fill();x.fillStyle='#38506a';x.beginPath();x.moveTo(0,128);x.lineTo(45,70);x.lineTo(78,104);x.lineTo(100,80);x.lineTo(128,128);x.fill()})),S,-2.945,1.75,z,0).rotation.y=PI/2}
// mutfak
box(S,tm(tile),0,1.36,-8.985,6,.62,.03,0);
const cab=(x,w)=>{box(S,teal,x,.45,-8.7,w-.015,.86,.58);box(S,M(0x3a9297,.5),x,.47,-8.4,w-.06,.72,.03);box(S,gold,x,.72,-8.37,w*.4,.02,.03,.008)};
for(const x of[.9,1.5,2.1,2.7])cab(x,.6);for(const x of[-.9,-1.5,-2.1,-2.7])cab(x,.6);
const top=M(0xeadfce,.35);box(S,top,1.8,.9,-8.68,2.4,.05,.66);box(S,top,-1.8,.9,-8.68,2.4,.05,.66);
for(const x of[-.9,-1.5,-2.1,-2.7]){box(S,teal,x,2.1,-8.82,.585,.75,.34);box(S,M(0x3a9297,.5),x,2.1,-8.64,.53,.67,.03);box(S,gold,x,1.85,-8.61,.18,.02,.03,.008)}
{const s=G(S,-1.3,.93,-8.65);box(s,dark,0,.01,0,.6,.03,.5);cyl(s,steel,0,.1,0,.13,.15,.1);cyl(s,steel,0,.24,0,.08,.13,.065);sph(s,dark,0,.33,0,.02);cap(s,steel,[.1,.1,0],[.2,.19,0],.016);cap(s,dark,[-.08,.2,0],[-.17,.27,0],.014)}
{const s=G(S,-2.4,.93,-8.65);for(let i=0;i<5;i++)cyl(s,M([0xd9534a,0xe8a53a,0x5aa36a,0x4a7fb5,0xf3efe6][i],.5),-.25+i*.12,.08,0,.045,.16)}
// yemek masası
{const s=G(S,-1.75,0,-7.2)}
// buzdolabı
const fr=G(S,0,0,-8.62);const fm=M(0xe6ebee,.35,.15);
box(fr,fm,-.37,.95,0,.03,1.9,.66);box(fr,fm,.37,.95,0,.03,1.9,.66);box(fr,fm,0,1.885,0,.77,.03,.66);box(fr,fm,0,1.24,0,.74,.05,.66);box(fr,fm,0,.95,-.32,.74,1.9,.03);
box(fr,fm,0,.62,.02,.74,1.2,.62);
const ice=M(0x9fd0ee,.6,0,.08);box(fr,ice,0,1.86,0,.7,.04,.6);box(fr,ice,-.345,1.56,0,.03,.6,.6);box(fr,ice,.345,1.56,0,.03,.6,.6);box(fr,ice,0,1.56,-.29,.7,.6,.03);box(fr,ice,0,1.275,0,.7,.02,.6);
for(let i=0;i<16;i++)sph(fr,ice,(rnd(i)-.5)*.66,i%2?1.29:1.84,(rnd(i+40)-.5)*.5,.05,1.2,.5,1);
box(fr,M(0x9fc26a),-.24,1.38,-.05,.16,.18,.2);box(fr,M(0xd98a3a),.25,1.36,-.08,.15,.14,.2);
const lowD=G(fr,.385,.61,.36);box(lowD,fm,-.385,0,0,.76,1.2,.06,.02);box(lowD,steel,-.7,.25,.05,.025,.5,.03);
const frD=G(fr,.385,1.565,.36);box(frD,fm,-.385,0,0,.76,.64,.06,.02);box(frD,steel,-.7,-.02,.055,.025,.42,.03);
for(const[x,y,c]of[[-.3,.1,0xe84a4a],[-.42,-.08,0xf0c040],[-.2,-.14,0x4aa0e0]])box(frD,M(c,.5),x,y,.038,.07,.07,.02,.01);
box(lowD,tm(tex(128,160,x=>{x.fillStyle='#fff6c8';x.fillRect(0,0,128,160);x.fillStyle='#c0392b';x.font='800 21px J';x.fillText('TAVUĞU',14,45);x.fillText('ÇIKAR!!',14,76);x.fillText('- Annen',14,130)})),-.33,.38,.036,.17,.21,.006,0);
// mikrodalga
const mw=G(S,2.2,.93,-8.66),mwm=M(0x2b2e38,.35,.3);
box(mw,mwm,0,.02,0,.62,.03,.42);box(mw,mwm,0,.37,0,.62,.03,.42);box(mw,mwm,-.3,.2,0,.03,.36,.42);box(mw,mwm,.23,.2,0,.17,.36,.42);box(mw,mwm,0,.2,-.2,.62,.36,.02);
const mwIn=new T.MeshStandardMaterial({color:0xffd9a0,emissive:0xffa030,emissiveIntensity:0});box(mw,mwIn,-.07,.2,-.185,.44,.32,.01,0);box(mw,mwIn,-.07,.04,0,.44,.008,.36,0);box(mw,mwIn,-.28,.2,0,.008,.32,.36,0);box(mw,mwIn,.14,.2,0,.008,.32,.36,0);
cyl(mw,new T.MeshStandardMaterial({color:0xcfe6ee,transparent:true,opacity:.5}),-.07,.055,0,.15,.01);
const mwD=G(mw,-.31,.2,.22);const fw=M(0x3a3e4a,.35,.3);for(const[x,y,w,h]of[[.235,.155,.47,.05],[.235,-.155,.47,.05],[.02,0,.04,.36],[.45,0,.04,.36]])box(mwD,fw,x,y,0,w,h,.025);
add(new T.PlaneGeometry(.4,.27),new T.MeshStandardMaterial({color:0x553311,transparent:true,opacity:.18,roughness:.1}),mwD,.235,0,.005,0);box(mwD,steel,.45,0,.03,.018,.28,.02);
const mwT=tex(128,64,(x,w,h,k)=>{x.fillStyle='#041';x.fillRect(0,0,w,h);x.fillStyle='#5f8';x.font='800 40px J';x.textAlign='center';x.fillText(k||'',64,47)});
add(new T.PlaneGeometry(.12,.06),new T.MeshBasicMaterial({map:mwT}),mw,.23,.31,.212,0);for(let i=0;i<9;i++)box(mw,M(i==8?0xe84a3a:0x8a90a0,.5),.19+i%3*.04,.22-(i/3|0)*.045,.212,.03,.03,.01,.004);
// tabelalar
const sign=(x,y,z,ry,w,label)=>{const g=G(S,x,y,z);g.rotation.y=ry;box(g,dark,0,0,-.02,w+.06,w*.5+.06,.05,.02);
 const t=tex(512,256,(c,a,b,k)=>{const s=c.createRadialGradient(256,128,20,256,128,300);s.addColorStop(0,'#c01222');s.addColorStop(1,'#6b0512');c.fillStyle=s;c.fillRect(0,0,a,b);c.fillStyle='#fff';c.textAlign='center';c.shadowColor='#ff8080';c.shadowBlur=14;c.font='700 62px J';c.fillText(label,256,88);c.font='800 120px J';c.fillText(k||'',256,208)});
 const m=add(new T.PlaneGeometry(w,w*.5),new T.MeshBasicMaterial({map:t,toneMapped:false}),g,0,0,.008,0);g.t=t;return g};
const sF=sign(0,2.27,-8.6,0,.74,'ANNE'),sD=sign(-2.96,2.36,-5.5,PI/2,.72,'ANNE'),sL=sign(2.95,2.2,-5.5,-PI/2,1,'ÇAMAŞIR'),sC=sign(1.5,1.44,-8.93,0,.42,'ANNE');
// giriş kapısı + koridor
for(const z of[-5.98,-5.02])box(S,white,-3,1.05,z,.16,2.1,.07);box(S,white,-3,2.1,-5.5,.16,.07,1.03);
const door=G(S,-3.02,0,-5.95);{const m=M(0x7a4526,.55);box(door,m,0,1.03,.44,.05,2.06,.88);for(const y of[.55,1.5])box(door,M(0x8d5330,.55),.025,y,.44,.02,.75,.62)}
const knob=G(door,.05,1.02,.8);cyl(knob,gold,0,0,0,.028,.03).rotation.z=PI/2;cap(knob,gold,[.035,0,0],[.035,0,-.12],.012);cyl(door,gold,.035,1.14,.8,.02,.02).rotation.z=PI/2;
{const m=M(0xbfd0c4,.95);box(S,m,-5.2,1.35,-5.5,.1,2.7,4,0);box(S,M(0x9a9a98),-4.1,-.05,-5.5,2.2,.1,4,0);box(S,m,-4.1,2.75,-5.5,2.2,.1,4,0);box(S,m,-4.1,1.35,-7.4,2.2,2.7,.1,0);box(S,m,-4.1,1.35,-3.6,2.2,2.7,.1,0)}
box(S,M(0x8a6a4a,1),-2.55,.012,-5.5,.5,.02,.8,.005);
// çamaşır makinesi ve dağı
{const s=G(S,2.65,0,-6.45);box(s,white,0,.44,0,.6,.86,.6,.03);const r=add(new T.TorusGeometry(.2,.035,12,36),steel,s,-.31,.42,0);r.rotation.y=PI/2;const d=sph(s,M(0x34506a,.1,.2),-.29,.42,0,.18,.25,1,1);box(s,dark,-.302,.78,.1,.01,.07,.25,.004);cyl(s,steel,-.31,.78,-.18,.035,.03).rotation.z=PI/2;cyl(s,M(0x4a7fe0,.4),.05,.98,-.1,.08,.22);cyl(s,M(0xffffff,.4),.05,1.11,-.1,.04,.05)}
const laundry=G(S,2.25,0,-5.35),lc=[0xd9534a,0xe8a53a,0x5aa36a,0x4a7fb5,0xf3efe6,0x8a5aa8,0xf0a8b8,0x35506e,0xffffff];
for(let i=0;i<170;i++){const h=Math.pow(rnd(i),1.5)*1.65,r=(1-h/1.8)*.72*Math.sqrt(rnd(i+300)),a=rnd(i+600)*6.283;const o=sph(laundry,M(lc[i%9],1),Math.cos(a)*r*.85,h*.95+.06,Math.sin(a)*r*1.15,.17,1+rnd(i+9)*.5,.38+rnd(i+5)*.3,.75+rnd(i+7)*.5);o.rotation.set(rnd(i+1)*1.2-.6,rnd(i+2)*6,rnd(i+3)*1.2-.6)}
const sock=(p,c,x,y,z,r)=>{const g=G(p,x,y,z);cap(g,M(c,1),[0,.16,0],[0,.02,0],.04);cap(g,M(c,1),[0,0,0],[-.09,-.03,0],.04);cyl(g,M(0xffffff,1),0,.19,0,.045,.04);g.rotation.z=r;return g};
for(let i=0;i<9;i++)sock(laundry,lc[(i*4+1)%9],-.5+rnd(i)*.35,.25+i*.15,(rnd(i+20)-.5)*(1.3-i*.12),rnd(i+8)*3).rotation.y=rnd(i)*3;
const slide=sock(laundry,0xe84a6a,-.1,1.75,0,.3);
// ---- tavuk
const chicken=(p,k)=>{const c={cig:0xf0a58c,yanik:0x33241e,nar:0xc4722a}[k],m=M(c,k=='nar'?.3:.6),g=G(p);sph(g,m,0,0,0,.12,1.1,.8,1.3);sph(g,m,0,.025,-.06,.095,1.1,.85,1);
 for(const s of[-1,1]){const l=sph(g,m,s*.085,.02,.1,.062,.95,.95,1.35);l.rotation.y=s*.25;cap(g,m,[s*.075,.03,.15],[s*.05,.05,.235],.02);sph(g,M(k=='yanik'?0x3a2b25:0xf6e6d0),s*.045,.055,.25,.026);const w=sph(g,m,s*.135,.01,-.05,.05,.55,.7,1.4);w.rotation.y=-s*.4}return g};
const iceM=new T.MeshPhysicalMaterial({color:0x6cc0f5,transparent:true,opacity:.4,roughness:.12,emissive:0x4aa8e8,emissiveIntensity:.1,depthWrite:false});
const frozen=()=>{const g=G(S);const c=chicken(g,'cig');const i=box(g,iceM,0,.01,.03,.36,.25,.48,.035);i.castShadow=false;for(let k=0;k<14;k++){const o=sph(g,M(0xf2fbff,.7,0,.15),(rnd(k)-.5)*.32,(k%2?.13:-.1),(rnd(k+30)-.5)*.42+.03,.02,1.5,.45,1.3)}return g};
const fz=frozen(),mwC=chicken(mw,'cig');mwC.scale.setScalar(.72);
const burnt=chicken(S,'yanik');
const crack=G(S,-1.25,0,-5.5);{const sp=(r0,m,y,o)=>{const s=new T.Shape();for(let i=0;i<22;i++){const a=i/22*6.283,r=r0*(i%2?1:.68+rnd(i+o)*.2);s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const c=add(new T.ShapeGeometry(s),m,crack,0,y,0,0);c.rotation.x=PI/2};sp(.5,M(0xa8947c,1),2.697,3);sp(.36,M(0x4a342a,1),2.694,9)}burnt.scale.setScalar(1.35);
// ---- eller
const skin=M(0xe6a883,.65),nail=M(0xf3c4aa,.4),slv=M(0xe8b23a,.95),slv2=M(0xc9942a,.95);
const hand=(p,side)=>{const g=G(p),f=[];const pm=box(g,skin,0,0,-.05,.084,.034,.1,.016);
 for(let i=0;i<4;i++){const x=(-.031+i*.0205)*side,l=[.036,.041,.038,.029][i],r=.0102-(i==3?.0015:0),a=G(g,x,.002,-.097);cap(a,skin,[0,0,0],[0,0,-l],r);const b=G(a,0,0,-l);cap(b,skin,[0,0,0],[0,0,-l*.72],r*.96);const c=G(b,0,0,-l*.72);cap(c,skin,[0,0,0],[0,0,-l*.5],r*.9);sph(c,nail,0,r*.55,-l*.5,r*.72,.9,.55,1.1);f.push([a,b,c])}
 const t=G(g,-.036*side,-.006,-.03);t.rotation.y=side*.75;cap(t,skin,[0,0,0],[0,0,-.042],.0135);const t2=G(t,0,0,-.042);cap(t2,skin,[0,0,0],[0,0,-.03],.0118);sph(t2,nail,0,.007,-.032,.008,.9,.5,1.1);
 cap(g,skin,[0,0,.0],[0,0,.06],.026);cyl(g,slv2,0,0,.075,.042,.035,.042).rotation.x=PI/2;const s=add(new T.CylinderGeometry(.041,.062,.4,20),slv,g,0,0,.285);s.rotation.x=-PI/2;
 g.curl=(a,th=.3,ix=a)=>{f.forEach((q,i)=>{const v=i==0?ix:a;q[0].rotation.x=-v*1.35;q[1].rotation.x=-v*1.6;q[2].rotation.x=-v*1.1});t2.rotation.y=-side*th*.9;t.rotation.x=-th*.5};g.curl(.2);
 g.set=(x,y,z,rx,ry,rz)=>{g.visible=true;g.position.set(x,y,z);g.rotation.set(rx,ry,rz)};return g};
const hR=hand(cam,1),hL=hand(cam,-1);
// telefon
const ph=G(cam);box(ph,dark,0,0,0,.082,.168,.01,.008);
const phT=tex(328,672,(x,w,h,k='|')=>{const[s,n]=k.split('|');const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3a2a6a');g.addColorStop(1,'#a03a6a');x.fillStyle=g;x.fillRect(0,0,w,h);x.textAlign='center';x.fillStyle='#ffd0a0';x.beginPath();x.arc(w/2,230,78,0,7);x.fill();x.fillStyle='#5a3422';x.beginPath();x.arc(w/2,205,80,PI,0);x.fill();x.beginPath();x.arc(w/2,125,32,0,7);x.fill();x.fillStyle='#2a1a1a';for(const s of[-26,26]){x.beginPath();x.arc(w/2+s,232,7,0,7);x.fill()}x.strokeStyle='#b0453a';x.lineWidth=6;x.beginPath();x.arc(w/2,250,24,.3,PI-.3);x.stroke();
 x.fillStyle='#fff';x.font='800 58px J';x.fillText('ANNEM',w/2,390);x.font='500 30px J';x.fillText(s,w/2,435);x.fillStyle='#e8404a';x.beginPath();x.arc(n?w/2:88,570,44,0,7);x.fill();if(!n){x.fillStyle='#3ac46a';x.beginPath();x.arc(w-88,570,44,0,7);x.fill()}x.fillStyle='#fff';for(const cx of n?[w/2]:[88,w-88]){x.beginPath();x.roundRect(cx-22,563,44,13,6);x.fill()}});
add(new T.PlaneGeometry(.075,.158),new T.MeshBasicMaterial({map:phT,toneMapped:false}),ph,0,0,.0056,0);
// fön + termometre
const dry=G(cam);{const m=M(0xe0487a,.35);cap(dry,m,[0,0,.03],[0,0,-.06],.042);cyl(dry,dark,0,0,-.13,.036,.07,.03).rotation.x=-PI/2;cap(dry,m,[0,-.03,.02],[0,-.15,.05],.018)}
const thm=G(cam);box(thm,M(0xf0b030,.5),0,0,0,.1,.19,.022,.014);box(thm,dark,0,0,.004,.088,.176,.02,.01);
const thT=tex(256,512,(x,w,h,k)=>{x.fillStyle='#10141c';x.fillRect(0,0,w,h);x.textAlign='center';x.fillStyle='#ffd84a';x.font='800 42px J';x.fillText('BUZ ÖLÇER',w/2,64);x.fillStyle='#cfeaff';rr(x,18,95,w-36,215,16);x.fill();x.fillStyle='#103a5c';x.font='800 104px J';x.fillText(k,w/2-4,220);x.font='800 38px J';x.fillText('TAŞ GİBİ',w/2,284);for(let i=0;i<8;i++){x.fillStyle=i<7?'#4ab4ff':'#333';x.fillRect(22+i*27,345,21,110)}});
add(new T.PlaneGeometry(.084,.168),new T.MeshBasicMaterial({map:thT,toneMapped:false}),thm,0,0,.0155,0);
// ---- anne
const mom=G(S);mom.rotation.y=PI/2;const mb=G(mom);const coat=M(0x8c2f45,.85),hs=M(0xe8b08c,.6),hair=M(0x4a2a1c,.75);
{const pts=[[.0,.42],[.25,.42],[.235,.6],[.2,.85],[.185,1.0],[.2,1.15],[.205,1.28],[.16,1.38],[.07,1.43],[0,1.44]].map(a=>new T.Vector2(...a));const o=add(new T.LatheGeometry(pts,36),coat,mb,0,0,0);o.scale.z=.72;coat.side=T.DoubleSide}
for(const s of[-1,1]){cap(mb,M(0x2c2a36,.8),[s*.09,.46,0],[s*.09,.12,0],.05);const sh=sph(mb,dark,s*.09,.05,.05,.065,.85,.7,1.7)}
box(mb,M(0x6d2234,.8),0,1.0,0,.385,.045,.285,.02);box(mb,gold,0,1.0,.143,.06,.05,.012);for(const y of[.72,.86,1.13,1.25])sph(mb,gold,0,y,y>1.2?.142:.15,.012);
const scarf=add(new T.TorusGeometry(.085,.035,12,28),M(0xf0c060,.95),mb,0,1.4,0);scarf.rotation.x=PI/2;cap(mb,M(0xf0c060,.95),[.06,1.37,.1],[.09,1.18,.16],.028);
cyl(mb,hs,0,1.44,0,.05,.12);const hd=G(mb,0,1.6,0);
sph(hd,hs,0,0,0,.125,.92,1.1,.95);sph(hd,hs,0,-.075,.02,.085,.95,.75,.95);const hr=sph(hd,hair,0,.035,-.022,.137,.98,1.02,.95);
{const f=sph(hd,hair,-.045,.105,.075,.07,1.35,.5,.65);f.rotation.z=.45;const f2=sph(hd,hair,.065,.1,.07,.055,1.2,.5,.65);f2.rotation.z=-.6}
sph(hd,hair,0,.16,-.06,.062);for(const s of[-1,1]){sph(hd,hs,s*.116,-.01,.0,.026,.5,1,.8);sph(hd,gold,s*.122,-.045,.0,.01)}
sph(hd,hs,0,-.02,.122,.019,.85,1.15,1);
const eyes=[],brow=[],lid=[];for(const s of[-1,1]){const e=G(hd,s*.043,.012,.103);sph(e,M(0xffffff,.3),0,0,0,.021,1.05,.95,.55);const p=G(e);sph(p,M(0x3a2416,.3),0,0,.0105,.0105,1,1,.4);sph(p,M(0xffffff,.2,0,.6),.004,.004,.0145,.0025);eyes.push(p);const l=sph(e,hs,0,.0,.001,.0225,1.05,.95,.62);lid.push(l);const b=G(hd,s*.044,.052,.116);cap(b,hair,[-.02,0,0],[.02,.0,0],.0055);brow.push(b);}
const mouth=G(hd,0,-.072,.103);const mo=sph(mouth,M(0x5a1a1c,.6),0,0,0,.024,1.1,.5,.4),lip=cap(mouth,M(0xc0453f,.5),[-.022,.0,.004],[.022,.0,.004],.006),lip2=cap(mouth,M(0xc0453f,.5),[-.016,0,.004],[.016,0,.004],.0065);
const arm=(s)=>{const a=G(mb,s*.2,1.3,0);sph(a,coat,0,0,0,.066);cap(a,coat,[0,0,0],[0,-.25,0],.053);const b=G(a,0,-.27,0);cap(b,coat,[0,0,0],[0,-.2,0],.046);const h=G(b,0,-.27,0);sph(h,hs,0,0,0,.04,.7,1.15,1);for(let i=0;i<4;i++)cap(h,hs,[0,-.03,-.024+i*.016],[-s*.012,-.075,-.022+i*.015],.0095);cap(h,hs,[0,0,.03],[-s*.01,-.04,.05],.011);return{a,b,h}};
const aR=arm(-1),aL=arm(1);
const bag=G(aL.h,0,-.08,0);{const m=new T.MeshStandardMaterial({color:0xf4f6fa,transparent:true,opacity:.93,roughness:.4});const o=sph(bag,m,0,-.3,0,.17,.85,1.15,.75);for(const z of[-.04,.04])cap(bag,m,[0,0,0],[0,-.13,z*2],.008);sph(bag,M(0x5aa36a),.03,-.13,.03,.05);cap(bag,M(0xd8a868,.9),[-.03,-.2,0],[-.09,.02,-.02],.03);cap(bag,M(0x4a9a4a,.9),[.05,-.2,-.05],[.1,-.02,-.06],.018)}
const pk=G(S);{const m=tm(tex(256,256,x=>{x.fillStyle='#f2dcae';x.fillRect(0,0,256,256);x.fillStyle='#c0392b';x.fillRect(0,60,256,110);x.fillStyle='#fff';x.textAlign='center';x.font='800 56px J';x.fillText('ÇITIR',128,112);x.font='800 44px J';x.fillText('PİLİÇ',128,158)}));box(pk,m,0,-.02,0,.3,.19,.2,.01);const c=chicken(pk,'nar');c.position.set(0,.13,0);c.rotation.set(0,PI/2,0);for(const s of[-1,1])sph(pk,M(0x5aa36a),s*.12,.09,.06,.05,1,.4,1)}
const eh=[sph(pk,hs,-.13,-.1,.09,.04,1.1,.8,.8),sph(pk,hs,.13,-.1,.09,.04,1.1,.8,.8)];
// ---- ışık
const hemi=new T.HemisphereLight(0xfff0dc,0x6a5560,1.15);S.add(hemi);
const lamp=(x,y,z,i,c=0xffdcae,sh=1,d=9)=>{const l=new T.PointLight(c,i,d,1.6);l.position.set(x,y,z);l.castShadow=!!sh;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.002;l.shadow.normalBias=.02;l.shadow.radius=5;S.add(l);return l};
const L1=lamp(.4,2.35,-1.6,9),L2=lamp(.35,2.4,-7,10),L3=lamp(-3.95,2.45,-5.3,0,0xfff2d8),Lf=lamp(0,1.6,-8.3,0,0x9fdcff,0,3),Lb=lamp(2.1,1.2,-8,0,0xff8a30,0,8);
for(const[x,z]of[[.4,-1.6],[.35,-7]]){cyl(S,dark,x,2.62,z,.006,.18).castShadow=false;const o=add(new T.ConeGeometry(.22,.2,28,1,true),new T.MeshStandardMaterial({color:0xf0b24a,side:2,emissive:0xf0a040,emissiveIntensity:.5}),S,x,2.47,z,0);const b=sph(S,new T.MeshBasicMaterial({color:0xfff2c8}),x,2.42,z,.05);b.castShadow=false}
// ---- parçacık
const puffT=tex(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.5,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
const pool=[];for(let i=0;i<90;i++){const s=new T.Sprite(new T.SpriteMaterial({map:puffT,transparent:true,depthWrite:false}));S.add(s);pool.push(s)}let pn=0;
const puff=(x,y,z,s,c,o,add)=>{if(pn>=90||o<=.003)return;const p=pool[pn++];p.visible=true;p.position.set(x,y,z);p.scale.set(s,s,1);p.material.color.set(c);p.material.opacity=o;p.material.blending=add?T.AdditiveBlending:T.NormalBlending};
const chips=[];for(let i=0;i<40;i++)chips.push(box(S,M([0xe4f6ff,0x2b2e38,0x8a5a3a][i<18?0:i%2+1],.4),0,0,0,.03,.022,.026,.003));
const bolt=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xbfe8ff,toneMapped:false}));bolt.frustumCulled=false;S.add(bolt);
// ---- konuşma / yazı
const cap2=[[.2,1.15,'Annen eve gelmeden|10 dakikan var.',1],[1.2,3.0,'“Kuzum, on dakikaya|evdeyim.”'],[3.0,5.35,'“Tavuğu buzluktan|çıkardın, değil mi?”'],[5.4,6.95,'“Çıkardım anne, çıkardım!”'],[7.15,8.35,'Çıkarmadı.',2],[8.4,9.4,'“HANGİ tavuk?!”'],[12.9,14.4,'Buzlukta. İki aydır.',2],[16.35,17.8,'“Bu TAŞ gibi!”'],[18.45,20.3,'“Hadi be tavuğum, çözül!”'],[21.1,22.3,'“Mikrodalga!”'],[22.45,23.75,'Kötü fikir.',2],[25.85,27,'“Bence oldu.”'],[27.2,28.7,'Anahtar sesi.',2],[30.8,32,'“Tavuk nerede?”'],[32.6,34.6,'“Tavuk... iyi.”'],[34.6,35.65,'“Selamı var.”'],[36.9,39.3,'“Unutursun diye|hazır aldım zaten.”'],[39.5,40.9,'“Oh be...”'],[41,42.8,'“Çamaşırları astın,|değil mi?”'],[43.25,45,'“ÇAMAŞIR MI?!”']];
const talk=t=>{for(const[a,b]of[[30.88,31.8],[37.1,39.1],[41.15,42.65]])if(t>a&&t<b)return .25+.75*Math.abs(Math.sin(t*17)*Math.cos(t*7.3));return 0};
const clock=s=>{s=Math.max(0,s);return(s/60|0)+':'+String(Math.floor(s%60)).padStart(2,'0')};
const V=(x,y,z)=>new T.Vector3(x,y,z);
const look=(p,l,roll=0,fov=68)=>{cam.position.set(...p);cam.up.set(0,1,0);cam.lookAt(...l);cam.rotateZ(roll);if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}};
const breathe=(t,k=1)=>{cam.position.x+=Math.sin(t*1.7)*.008*k;cam.position.y+=Math.sin(t*2.3)*.009*k;cam.rotateX(Math.sin(t*1.9+1)*.006*k);cam.rotateY(Math.sin(t*1.3)*.007*k)};
const shake=(t,k)=>{cam.rotateX((Math.sin(t*61)+Math.sin(t*97))*.011*k);cam.rotateY((Math.sin(t*71)+Math.sin(t*89))*.011*k);cam.rotateZ(Math.sin(t*53)*.012*k)};
const toCam=(o,x,y,z)=>{cam.updateMatrixWorld();o.position.set(x,y,z).applyMatrix4(cam.matrixWorld);o.quaternion.copy(cam.quaternion)};
function sahne(t){
 pn=0;pool.forEach(p=>p.visible=false);chips.forEach(c=>c.visible=false);bolt.visible=false;
 for(const o of[hR,hL,ph,dry,thm,fz,mwC,burnt,crack,pk,mom])o.visible=false;bag.visible=true;
 frD.rotation.y=0;door.rotation.y=0;knob.rotation.x=0;mwD.visible=true;mwD.rotation.set(0,0,0);mwD.position.set(-.31,.2,.22);mw.position.set(2.2,.93,-8.66);mw.rotation.set(0,0,0);
 mwIn.emissiveIntensity=0;mwIn.color.set(0xffd9a0);Lf.intensity=Lb.intensity=L3.intensity=0;L1.intensity=9;L2.intensity=10;hemi.intensity=1.15;mwT.redraw('12:00');sC.visible=t>15.8;slide.position.set(-.4,1.3,.15);
 L1.castShadow=t<12.6;L2.castShadow=t>=7;L3.castShadow=t>=27&&t<42.9;
 const at=[[0,600],[7,581],[12.6,540],[18,252],[21,170],[27,3.99-(27)]];let c=t<7?600-t*2:t<12.6?581-(t-7)*2:t<18?530-(t-12.6)*3:t<21?252-(t-18)*3:t<27?121-(t-21)*4:Math.max(0,3.9-(t-27)*2);
 const cs=clock(c);sF.t.redraw(cs);sD.t.redraw(cs);sC.t.redraw(cs);sL.t.redraw(clock(599.9-Math.max(0,t-43.2)));
 if(t<7.1){ // telefon
  L2.intensity=1.5;hemi.intensity=.95;const dn=sm(6.75,7.1,t),n=Math.min(1,t/.3);look([-.1,1.25,1.6],[-.05,mix(.95,1.2,dn),-2],0,62);breathe(t);
  if(t>5.3&&t<6.9)shake(t*.35,.35);
  ph.visible=true;const vib=t<1.05?Math.sin(t*120)*.0025:0;ph.position.set(.0+vib,-.045-dn*.4+Math.sin(t*2)*.003,-.3);ph.rotation.set(-.12,.06,-.04+Math.sin(t*1.4)*.015);phT.redraw(t<1.05?'arıyor...|':'0:0'+Math.floor(t-1)+'|1');
  hR.set(.03+vib,-.175-dn*.4+Math.sin(t*2)*.003,-.328,PI/2-.1,0,PI);hR.rotateY(-.3);hR.curl(.06,1.3);
 }else if(t<12.6){ // fark ediş + koşu
  const r=cl((t-9.6)/3),d=sm(0,1,r)*.35+r*.65,run=sm(9.6,9.9,t);L1.intensity=mix(4,8,run);L2.intensity=mix(4,10,run);hemi.intensity=mix(.6,1.1,run);
  const z=mix(1.6,-7.2,d),f=t*PI*3.1,b=run*(1-sm(12.3,12.6,t));
  look([-.1+d*.1+Math.sin(f/2)*.05*b,mix(1.25,1.55,run)+Math.abs(Math.sin(f/2))*.07*b,z],[0,mix(1.45,1.5,run),-8.7],Math.sin(f/2)*.035*b,mix(62,mix(26,76,run),t<9.6?sm(7.5,9.2,t):1)-(run>.5?sm(11.8,12.6,t)*12:0));breathe(t,.6);
  if(run>0){const s=Math.sin(f/2);hR.set(.125,-.2+s*.07,-.44-s*.08,.75+s*.3,.3,-1.1);hR.curl(.95,.8);hL.set(-.125,-.2-s*.07,-.44+s*.08,.75-s*.3,-.3,1.1);hL.curl(.95,.8)}
 }else if(t<15.8){ // buzluk
  const o=back((t-12.95)/.45),g=sm(14.0,14.5,t),pull=sm(14.5,15.3,t);
  look([-.03,1.56,mix(-7.25,-7.42,sm(13.2,14.4,t))],[0,1.58,-8.7],0,64);breathe(t);if(t>12.95&&t<13.3)shake(t,.6);
  frD.rotation.y=o*1.9;Lf.intensity=1.1*cl(o);Lf.position.set(0,1.7,-8.2);
  fz.visible=true;if(pull<=0){fz.position.set(0,1.42,-8.6);fz.rotation.set(0,0,0)}else{const a=V(0,1.42,-8.6);toCam(fz,0,-.12,-.78);fz.position.lerpVectors(a,fz.position.clone(),pull);fz.quaternion.slerp(new T.Quaternion(),1-pull);fz.rotateX(.35*pull)}
  if(t<13.4){const k=sm(12.6,12.9,t),l=sm(13.05,13.4,t);hL.set(mix(-.3,-.17,k)-l*.25,mix(-.35,-.05,k)-l*.3,mix(-.3,-.62,k),.35,-.15,.9);hL.curl(.75,.6)}
  else{const e=g*(1-pull);for(const[h,s]of[[hR,1],[hL,-1]]){h.set(s*mix(.3,.21,g),mix(-.45,-.14,g)-.03*pull,mix(-.3,-.72,g)+pull*.02,.3,s*.45,s*-1.15);h.curl(.35,.2)}}
  for(let i=0;i<34;i++){const a=((t-13)*.55+rnd(i))%1;if(t>13+rnd(i)*.4)puff((rnd(i+7)-.5)*.75,1.5-a*.75+rnd(i+3)*.25,-8.35+a*.7,.25+a*.45,0xe4f5ff,.3*Math.sin(a*PI)*sm(13,13.4,t))}
 }else if(t<21){ // tezgâh
  const f=t<18;look(f?[1.42,1.62,-7.85]:[1.42,1.5,-7.8],f?[1.45,.96,-8.62]:[1.45,1.07,-8.65],f?.03:-.04,f?66:62);breathe(t,1.3);
  fz.visible=true;const y=t<16?mix(1.5,1.06,Math.pow(cl((t-15.8)/.2),2)):1.06;fz.position.set(1.45,y,-8.62);fz.rotation.set(0,.5,0);
  if(t>16&&t<16.35)shake(t,(16.35-t)*3);
  for(let i=0;i<18;i++){const a=t-16;if(a>0&&a<1.2&&f){const p=chips[i],A=rnd(i)*6.3,v=.4+rnd(i+9)*.9;p.visible=true;p.position.set(1.45+Math.cos(A)*v*a,Math.max(.94,1+(1.2+rnd(i+4))*a-4.9*a*a),-8.62+Math.sin(A)*v*a*.6);p.rotation.set(a*9*rnd(i),a*7,i)}}
  if(f){if(t<16.4){for(const[h,s]of[[hR,1],[hL,-1]]){const u=sm(16.1,16.4,t);h.set(s*(.2+u*.15),-.09-(y<1.3?.03:0)-u*.35,-.62,.15,s*.4,s*-1.1);h.curl(.35,.2)}}
   else{const k=Math.max(0,Math.sin((t-16.65)*PI*3.4))*(t>16.65&&t<17.8?1:0),u=sm(16.4,16.65,t);hR.set(.13,mix(-.4,.02,u)-k*.055,mix(-.3,-.5,u)-k*.07,-.35,.25,.2);hR.curl(.95,.8)}}
  else{const w=Math.sin(t*5)*.03;dry.visible=true;dry.position.set(.12+w,.0,-.42);dry.rotation.set(-.42,.55,0);hR.set(.15+w,-.165,-.36,1.15,.3,.2);hR.curl(.85,.7);
   thm.visible=true;const u=back((t-18.7)/.5);thm.position.set(-.085,mix(-.6,.03,u),-.45);thm.rotation.set(-.12,.18,.07);thT.redraw(t<19.9?'-18°':'-17°');hL.set(-.11,mix(-.72,-.105,u),-.475,PI/2-.1,0,PI);hL.rotateY(.3);hL.curl(.06,1.3);
   cam.updateMatrixWorld();const a=V(.1+w,.04,-.48).applyMatrix4(cam.matrixWorld),b=V(1.45,1.12,-8.6);for(let i=0;i<26;i++){const k=(t*2.6+rnd(i))%1,p=a.clone().lerp(b,k);puff(p.x+(rnd(i+5)-.5)*.16*k,p.y+(rnd(i+8)-.5)*.14*k,p.z,.04+k*.13,0xffd9b0,.2*(1-k*.7))}
   shake(t*.5,.18)}
 }else if(t<23.85){ // mikrodalga
  const k=sm(22.2,23.8,t);look([2.12,1.3,mix(-7.78,-8.02,sm(21.6,23.8,t))],[2.16,1.12,-8.66],Math.sin(t*3)*.02,mix(60,54,k));breathe(t);shake(t,k*.9);
  mwC.visible=true;mwC.position.set(-.07,.14,0);mwC.rotation.y=t*2.2;const cls=sm(21.35,21.65,t);mwD.rotation.y=-(1-cls)*1.9;
  const fl=.7+.3*Math.sin(t*47)*k;mwIn.emissiveIntensity=cls*mix(.5,2.4,k)*fl;Lb.position.set(2.13,1.13,-8.35);Lb.intensity=cls*(1+4*k*fl);Lb.color.set(0xffa040);mwT.redraw(t<21.7?'':clock(3-(t-21.7)));
  mw.position.x+=Math.sin(t*90)*.006*k;mw.rotation.z=Math.sin(t*77)*.018*k;
  if(t<21.75){const u=1-sm(21.45,21.75,t);hL.set(-.13-(1-cls)*.12,-.1-(1-u)*.35,-.5,.2,-.3,.7);hL.curl(.4)}
  if(t>21.5&&t<22.2){const u=sm(21.5,21.7,t)*(1-sm(21.95,22.2,t));hR.set(.16,mix(-.4,-.13,u),mix(-.3,-.5,u),.3,.0,0);hR.curl(.95,.8,.05)}
  if(t>22.3){const v=[];for(let b=0;b<5;b++){const s=Math.floor(t*22)*7+b*31;let p=V(2.13+(rnd(s)-.5)*.1,1.08,-8.6);for(let i=0;i<6;i++){const n=p.clone().add(V((rnd(s+i*3)-.5)*.13,(rnd(s+i*5+1)-.45)*.11,(rnd(s+i)-.3)*.05));v.push(p.x,p.y,p.z,n.x,n.y,n.z);p=n}}bolt.geometry.dispose();bolt.geometry=new T.BufferGeometry();bolt.geometry.setAttribute('position',new T.Float32BufferAttribute(v,3));bolt.visible=rnd(Math.floor(t*15))<.35+k*.6;puff(2.13,1.12,-8.5,.5,0x9fd8ff,.35*k*fl,1)}
 }else if(t<27){ // patlama, yerde
  const a=t-23.85;crack.visible=burnt.visible=true;burnt.position.set(-1.25,2.66,-5.5);burnt.rotation.set(1.45+Math.sin(t*5)*.05,0,Math.sin(t*3)*.06);
  const f=sm(.25,.6,a),u=sm(.95,1.5,a);
  if(a<.45){look([2.0-a*1.2,1.35-a*.4,-7.9+a*2.6],[2.16,1.15+a*.6,-8.66],a*1.2,66);mwD.position.set(-.31+a*.6,.2+a*1,.22+a*1.6);mwD.rotation.set(a*9,a*7,a*4)}
  else{mwD.visible=false;look([mix(-.35,-.55,u),.6,-6.4],[mix(-.5,-1.25,u),mix(1.6,2.7,u),-5.5-.02],mix(.5,.06,u),66);breathe(t,1.4)}
  shake(t,cl(1-a)*2.4);Lb.position.set(1.9,1.5,-8);Lb.color.set(0xff7a28);Lb.intensity=60*Math.exp(-a*3.5);if(a>.45){Lb.position.set(-.7,1.6,-6);Lb.color.set(0xffc890);Lb.intensity=2.2}L2.intensity=10*(rnd(Math.floor(t*14))>.25||a>1.4?1:.3);
  if(a<.45){for(let i=0;i<34;i++){const A=rnd(i)*6.3,v=1.2+rnd(i+20)*2.2,k=1-Math.exp(-a*4);puff(2.15+Math.cos(A)*v*k*.4,1.15+Math.sin(A)*v*k*.4,-8.4+rnd(i+40)*k*.8,.3+k*.9,[0xffe08a,0xff8a2a,0xe8401a,0x4a3a36][i%4],.95*cl(1.3-a*1.6),i%4<2)}
   for(let i=18;i<40;i++){const p=chips[i],A=rnd(i)*6.3;p.visible=true;p.position.set(2.15+Math.cos(A)*a*2.4,1.15+Math.sin(A)*a*2+a,-8.4+a*2.2*rnd(i+2));p.rotation.set(a*20,a*15,i)}}
  else for(let i=0;i<34;i++){const k=rnd(i)+a*.06;puff(-.9+(rnd(i+9)-.5)*2.4+Math.sin(a*.6+i)*.1,1.2+k*1.3,-5.6+(rnd(i+3)-.5)*1.8,.7+rnd(i)*.7,i%2?0x5a5250:0x8a807a,.34*cl(1.5-a*.38))}
  if(a>.45)for(let i=18;i<40;i++){const p=chips[i],b=a-.45-rnd(i)*.8;if(b>0){p.visible=true;p.position.set(-1.25+(rnd(i+5)-.5)*.7,2.65-2.5*b*b,-5.6+(rnd(i+7)-.5)*.7);p.rotation.set(b*9,b*6,i)}}
 }else if(t<42.85){ // kapı + anne
  crack.visible=true;const op=back((t-28.75)/1.1),st=sm(29.7,30.5,t),pu=sm(30.5,31,t)*(1-sm(32.2,32.6,t)),z2=sm(36.2,36.8,t),z3=sm(41,41.4,t);
  const base=t<28.7?[mix(-1.5,-1.75,sm(27,28.7,t)),1.4,-5.42]:[mix(-.95,-.8,st)-pu*.35-z2*.2-z3*.28,1.52,-5.48];
  look(base,t<28.7?[-3,mix(1.25,1.65,sm(27.6,28.4,t)),-5.42]:[-2.6,mix(1.42,1.45,st)+pu*.08+z3*.08-(t>35.5?0:0),-5.5],0,t<28.7?68:62);breathe(t,1.2);
  knob.rotation.x=t<28.7?-.5*sm(28.1,28.3,t)+(t>27.3&&t<28?Math.sin(t*50)*.06:0):0;door.rotation.y=(t<28.75?0:op*1.75);
  L3.intensity=16*cl(op*(t>28.75))+2;L2.intensity=mix(4,9,st);hemi.intensity=mix(.5,1.05,st);
  for(let i=0;i<16;i++)puff(-1.6+(rnd(i)-.5)*2,1.9+rnd(i+4)*.8,-5.5+(rnd(i+2)-.5)*2.4+Math.sin(t*.3+i)*.1,.8,0x8a807a,.13*cl(1.6-(t-27)*.07));
  mom.visible=t>28.6;const wk=st*(1-st)*4,sp=Math.sin(t*9);mom.position.set(mix(-3.75,-2.3,st),Math.abs(sp)*.02*wk,-5.5);mb.rotation.set(0,0,sp*.03*wk);
  const tk=talk(t),q=sm(30.6,30.9,t)*(1-z2),jump=t>35.72&&t<36.2?Math.sin((t-35.72)/.48*PI):0,lift=sm(37.2,37.8,t);
  mom.position.y+=jump*.06;hd.rotation.set(tk*.05-pu*.05+(t>35.6&&t<37?.35*sm(35.6,35.8,t)*(1-sm(36.5,37,t)):0),Math.sin(t*1.1)*.05,q*.13+z3*-.12+Math.sin(t*1.7)*.015);
  const bl=(t%2.7)<.12?1:0,wide=jump;lid.forEach((l,i)=>{const c=bl?1:mix(.24,.5,q)-wide*.2;l.position.y=mix(.034,.0015,c);l.position.z=.0035});eyes.forEach(p=>p.position.set(0,-.001-(t>35.6&&t<36.9?.007:0),0));
  brow[0].rotation.z=.12-q*.25-z3*.1;brow[0].position.y=.05-q*.006+jump*.015;brow[1].rotation.z=-.12+q*.05;brow[1].position.y=.05+q*.016+z3*.016+jump*.015;
  mo.scale.y=.12+tk*.75+jump*.8;lip.position.y=.005+tk*.007+jump*.01;lip2.position.y=-.004-tk*.013-jump*.014;
  aL.a.rotation.set(-.15+sp*.2*wk,0,.14);aL.b.rotation.set(-.25,0,0);aR.a.rotation.set(-sp*.3*wk,0,-.12);aR.b.rotation.set(-.2,0,0);
  if(q>0){aR.a.rotation.set(-.1*q,0,-.12-q*.55);aR.b.rotation.set(-.2,0,q*1.55)}
  if(lift>0){pk.visible=true;pk.position.set(mom.position.x+.36,mix(.75,1.13,back(lift)),-5.5);pk.rotation.set(0,PI/2,Math.sin(t*2)*.03);bag.visible=false;for(const[a,s]of[[aR,-1],[aL,1]]){a.a.rotation.set(-.75*lift,s*.0,s*.12);a.b.rotation.set(-1.0*lift,0,-s*.35*lift)}for(let i=0;i<8;i++){const k=(t*.5+i/8)%1;puff(pk.position.x+(rnd(i)-.5)*.1,1.32+k*.35,-5.5+(rnd(i+4)-.5)*.2,.08+k*.14,0xffffff,.22*Math.sin(k*PI)*lift)}}
  const fa=t-35.5;burnt.visible=true;if(fa<0){burnt.position.set(-1.25,2.66,-5.5);burnt.rotation.set(1.45,0,Math.sin(t*3)*.05)}else{const y=2.66-4.9*fa*fa;const bn=fa>.72?Math.max(0,Math.sin((fa-.72)*9))*.12*Math.exp(-(fa-.72)*5):0;burnt.position.set(-1.6-cl(fa/.72)*.1,Math.max(.14,y)+bn,-5.5);burnt.rotation.set(mix(1.45,.1,cl(fa/.72)),fa<.72?0:.5,0);cam.rotateX(-.6*sm(35.7,36,t)*(1-sm(36.3,36.8,t)));if(fa>.72&&fa<1)shake(t,.7);
   for(let i=0;i<16;i++){const b=fa-.72;if(b>0&&b<1.4){const A=i/16*6.3;puff(-1.7+Math.cos(A)*b*.6,.12+b*.12,-5.5+Math.sin(A)*b*.6,.2+b*.35,0x4a4340,.4*(1-b/1.4))}}}
  if(t>32.4&&t<35.6){const u=sm(32.4,32.8,t)*(1-sm(35.3,35.6,t)),w=Math.sin(t*6)*.012;for(const[h,s]of[[hR,1],[hL,-1]]){h.set(s*.135,mix(-.5,-.15,u)+w,-.5,.7,s*-.45,s*2.7);h.curl(.12,.1)}}
 }else{ // çamaşır
  const w=back((t-42.85)/.4),z=sm(43.3,45,t);const yaw=mix(-PI/2,PI/2,sm(42.85,43.2,t));const p=[mix(-1.28,.35,sm(42.95,43.4,t))+z*.45,1.5,-5.48];
  look(p,[p[0]+Math.sin(yaw)*3,mix(1.45,1.35,z),p[2]-Math.cos(yaw)*3],Math.sin(cl((t-42.85)/.4)*PI)*.12,mix(66,58,z));breathe(t);shake(t,.35*z);L2.intensity=11;
  mom.visible=true;mom.position.set(-2.3,0,-5.5);const f=cl((t-43.6)/.9);slide.position.set(-.4-f*.4,1.3-f*f*1.1,.15+f*.1);slide.rotation.z=.3+f*4;
 }
}
const yazi=t=>{for(const[a,b,s,it]of cap2)if(t>=a&&t<b){const k=back((t-a)/.18),o=cl((b-t)/.08);const L=s.split('|');g2.save();g2.globalAlpha=cl((t-a)/.07)*o;g2.translate(W/2,H*(it==1?.2:.715));g2.scale(.85+.15*k,.85+.15*k);let fs=W*(it?.062:.068);g2.textAlign='center';g2.lineJoin='round';g2.font=`${it?'italic 600':'800'} ${fs}px J`;const mw=Math.max(...L.map(l=>g2.measureText(l).width));if(mw>W*.86){fs*=W*.86/mw;g2.font=`${it?'italic 600':'800'} ${fs}px J`}
 L.forEach((l,i)=>{const y=(i-(L.length-1)/2)*fs*1.22;g2.shadowColor='rgba(0,0,0,.6)';g2.shadowBlur=fs*.3;g2.strokeStyle='rgba(15,8,12,.9)';g2.lineWidth=fs*.17;g2.strokeText(l,0,y);g2.shadowBlur=0;g2.fillStyle=it?'#ffe9b8':'#fff';g2.fillText(l,0,y)});g2.restore()}};
window.kare=t=>{
 const mb=(t>42.85&&t<43.25)?6:1;for(let i=0;i<mb;i++){sahne(t+i/mb/40);R.render(S,cam);g2.globalAlpha=1/(i+1);g2.drawImage(R.domElement,0,0,W,H)}g2.globalAlpha=1;
 const v=g2.createRadialGradient(W/2,H/2,H*.28,W/2,H/2,H*.62);v.addColorStop(0,'rgba(10,4,16,0)');v.addColorStop(1,'rgba(10,4,16,.5)');g2.fillStyle=v;g2.fillRect(0,0,W,H);
 const f=t>=23.8&&t<24.15?1-(t-23.8)/.35:0;if(f>0){g2.fillStyle=`rgba(255,244,214,${f})`;g2.fillRect(0,0,W,H)}
 if(t>=44.95){g2.fillStyle='#000';g2.fillRect(0,0,W,H)}else yazi(t);
 return out.toDataURL('image/jpeg',.94)};
for(const x of[phT,thT,mwT,sF.t,sD.t,sC.t,sL.t]){x.k=null}
window.hazir=1;
