// Kısa videoların ortak parçaları: çizici, şekil yardımcıları, eller, insan, duman, altyazı.
import * as T from 'three';
import {RoundedBoxGeometry as RB} from 'a/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'a/environments/RoomEnvironment.js';
export {T};
const q=new URLSearchParams(location.search);export const W=+(q.get('w')||1080),H=Math.round(W*16/9);
const out=document.getElementById('c');out.width=W;out.height=H;export const g2=out.getContext('2d');
export const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;
export const S=new T.Scene();S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
export const cam=new T.PerspectiveCamera(80,W/H,.03,400);S.add(cam);
export const PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,rnd=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)},back=x=>{x=cl(x)-1;return 1+2.7*x*x*x+1.7*x*x},V=(x,y,z)=>new T.Vector3(x,y,z);
const mats={};export const M=(c,r=.8,m=0,e=0)=>mats[[c,r,m,e]]??=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e?c:0,emissiveIntensity:e});
export const G=(p=S,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
export const add=(geo,m,p,x=0,y=0,z=0,sh=1)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=!!sh;o.receiveShadow=true;p.add(o);return o};
export const box=(p,m,x,y,z,w,h,d,r=0)=>add(r?new RB(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01)):new T.BoxGeometry(w,h,d),m,p,x,y,z);
export const cyl=(p,m,x,y,z,r,h,r2=r,n=24)=>add(new T.CylinderGeometry(r2,r,h,n),m,p,x,y,z);
export const sph=(p,m,x,y,z,r,sx=1,sy=1,sz=1,n=20)=>{const o=add(new T.SphereGeometry(r,n,n*.7|0),m,p,x,y,z);o.scale.set(sx,sy,sz);return o};
export const bar=(p,m,a,b,r,n=14)=>{const A=V(...a),B=V(...b),o=cyl(p,m,0,0,0,r,A.distanceTo(B),r,n);o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(V(0,1,0),B.sub(A).normalize());return o};
export const cap=(p,m,a,b,r)=>{const A=V(...a),B=V(...b),o=add(new T.CapsuleGeometry(r,A.distanceTo(B),6,14),m,p);o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(V(0,1,0),B.sub(A).normalize());return o};
export const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.redraw=k=>{if(t.k===k)return;t.k=k;x.clearRect(0,0,w,h);f(x,w,h,k);t.needsUpdate=true};return t};
export const tm=(t,o={})=>new T.MeshStandardMaterial({map:t,roughness:.75,...o}),bm=(t,o={})=>new T.MeshBasicMaterial({map:t,toneMapped:false,...o});
export const rep=(t,a,b)=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(a,b);return t};
export const clock=s=>{s=Math.max(0,s);return(s/60|0)+':'+String(Math.floor(s%60)).padStart(2,'0')};
// yazılı tabela: sayaç (kırmızı) ya da düz yön levhası
export const sayac=(p,x,y,z,ry,w,label)=>{const g=G(p,x,y,z);g.rotation.y=ry;box(g,M(0x15161c,.5),0,0,-.03,w+.08,w*.5+.08,.06,.02);const t=tex(512,256,(c,a,b,k)=>{const[l,s]=(k||label+'|').split('|');const r=c.createRadialGradient(256,128,20,256,128,300);r.addColorStop(0,'#c41020');r.addColorStop(1,'#5e0410');c.fillStyle=r;c.fillRect(0,0,a,b);c.fillStyle='#fff';c.textAlign='center';c.shadowColor='#ff9090';c.shadowBlur=12;c.font='700 58px J';c.fillText(l,256,88,470);c.font='800 122px J';c.fillText(s,256,208)});add(new T.PlaneGeometry(w,w*.5),bm(t),g,0,0,.006,0);g.t=t;g.l=label;return g};
export const levha=(p,x,y,z,ry,w,h,s,bg='#1d7a4c',fg='#fff')=>{const g=G(p,x,y,z);g.rotation.y=ry;box(g,M(0xf2f2ee,.6),0,0,-.02,w+.05,h+.05,.04,.01);add(new T.PlaneGeometry(w,h),bm(tex(Math.round(256*w/h),256,(c,a,b)=>{c.fillStyle=bg;c.fillRect(0,0,a,b);c.fillStyle=fg;c.textAlign='center';c.font='800 150px J';c.fillText(s,a/2,182,a*.92)}),{color:0xdddddd}),g,0,0,.004,0);return g};
// eller
export const elYap=(p,side,skin,kol)=>{const nail=M(0xeab59a,.4),g=G(p),f=[];box(g,skin,0,0,-.05,.084,.034,.1,.016);
 for(let i=0;i<4;i++){const x=(-.031+i*.0205)*side,l=[.036,.041,.038,.029][i],r=.0104-(i==3?.0015:0),a=G(g,x,.002,-.097);cap(a,skin,[0,0,0],[0,0,-l],r);const b=G(a,0,0,-l);cap(b,skin,[0,0,0],[0,0,-l*.72],r*.96);const c=G(b,0,0,-l*.72);cap(c,skin,[0,0,0],[0,0,-l*.5],r*.9);sph(c,nail,0,r*.55,-l*.5,r*.72,.9,.55,1.1);f.push([a,b,c])}
 const t=G(g,-.036*side,-.006,-.03);t.rotation.y=side*.75;cap(t,skin,[0,0,0],[0,0,-.042],.0135);const t2=G(t,0,0,-.042);cap(t2,skin,[0,0,0],[0,0,-.03],.0118);
 cap(g,skin,[0,0,0],[0,0,.06],.026);cyl(g,M(0xd9dde2,.9),0,0,.075,.043,.035).rotation.x=PI/2;const s=add(new T.CylinderGeometry(.042,.064,.4,20),kol,g,0,0,.285);s.rotation.x=-PI/2;
 g.curl=(a,th=.3,ix=a)=>{f.forEach((q,i)=>{const v=i?a:ix;q[0].rotation.x=-v*1.35;q[1].rotation.x=-v*1.6;q[2].rotation.x=-v*1.1});t2.rotation.y=-side*th*.9;t.rotation.x=-th*.5};g.curl(.2);
 g.set=(x,y,z,rx,ry,rz)=>{g.visible=true;g.position.set(x,y,z);g.rotation.set(rx,ry,rz)};return g};
// insan (1,78 m, yüzü +z): poz(faz, koşu 0-1)
export const insan=(p,{ust=0x2c4a7a,alt=0x23262f,ten=0xdca27c,sac=0x33231a,baret,yelek,kadin}={})=>{const g=G(p),b=G(g),u=M(ust,.85),a=M(alt,.85),t=M(ten,.65),o={g,b};
 const pel=G(b,0,.93,0);cap(pel,a,[-.06,0,0],[.06,0,0],.115);const tr=G(pel,0,.08,0);const pr=[[0,-.04],[.145,-.04],[.15,.1],[.175,.28],[.18,.4],[.13,.49],[.055,.53],[0,.535]].map(v=>new T.Vector2(...v));const go=add(new T.LatheGeometry(pr,28),u,tr);go.scale.z=.66;
 if(yelek){const y=M(0xff6a1c,.75),r=M(0xf2f2ea,.5,0,.15);for(const s of[-1,1]){box(tr,y,s*.088,.24,.09,.15,.4,.12,.05);cap(tr,y,[s*.085,.44,.06],[s*.085,.44,-.08],.045);box(tr,r,s*.088,.33,.152,.13,.035,.01)}box(tr,y,0,.24,-.1,.31,.4,.1,.05);box(tr,M(0x23262f),0,.14,.0,.365,.035,.31,.01)}
 cyl(tr,t,0,.55,0,.047,.12);const h=G(tr,0,.69,0);sph(h,t,0,0,0,.108,.9,1.13,.96);sph(h,t,0,-.065,.018,.072,.95,.75,.95);sph(h,t,0,-.012,.105,.016,.85,1.2,1);for(const s of[-1,1]){sph(h,t,s*.098,-.005,0,.022,.5,1,.8);sph(h,M(0xffffff,.3),s*.036,.014,.088,.0165,1.05,.95,.6);sph(h,M(0x1c120c,.3),s*.036,.014,.0975,.0085,1,1,.5);const k=cap(h,M(sac,.8),[s*.02,.046,.098],[s*.054,.042,.09],.0052)}
 const ag=sph(h,M(0x5a1a1c,.6),0,-.058,.086,.018,1.2,.35,.4);const sc=M(sac,.85);const hs=sph(h,sc,0,.03,-.02,.116,.95,1.08,.95);if(kadin){cap(h,sc,[-.06,.0,-.07],[-.07,-.18,-.05],.05);cap(h,sc,[.06,.0,-.07],[.07,-.18,-.05],.05)}
 if(baret){const k=M(baret,.4);const d=add(new T.SphereGeometry(.13,24,12,0,PI*2,0,PI/2),k,h,0,.045,-.005);cyl(h,k,0,.047,.02,.145,.012)}
 const uz=(px,py,l1,l2,r1,r2,m,m2,s)=>{const A=G(tr,px,py,0);cap(A,m,[0,0,0],[0,-l1,0],r1);const B=G(A,0,-l1,0);cap(B,m,[0,0,0],[0,-l2,0],r2);const C=G(B,0,-l2,0);return[A,B,C]};
 o.kol=[-1,1].map(s=>{const k=uz(s*.2,.43,.25,.21,.05,.041,u);sph(k[2],t,0,-.06,0,.04,.7,1.3,1);cap(k[2],t,[0,-.05,.025],[0,-.09,.045],.011);return k});
 o.bac=[-1,1].map(s=>{const A=G(pel,s*.082,-.03,0);cap(A,a,[0,0,0],[0,-.38,0],.075);const B=G(A,0,-.4,0);cap(B,a,[0,0,0],[0,-.36,0],.055);const C=G(B,0,-.42,0);box(C,M(0x15151a,.6),0,-.025,.05,.095,.09,.26,.04);return[A,B,C]});
 o.bas=h;o.gov=tr;o.agiz=ag;
 o.poz=(f,k=1)=>{const s=Math.sin(f),c=Math.cos(f);b.position.y=Math.abs(c)*.06*k;tr.rotation.set(.16*k,s*.12*k,0);h.rotation.set(-.1*k,-s*.1*k,0);[[0,1],[1,-1]].forEach(([i,z])=>{const p=s*z;o.bac[i][0].rotation.x=-p*.95*k;o.bac[i][1].rotation.x=(.25+.95*cl(-Math.cos(f)*z*.7+.4))*k;o.bac[i][2].rotation.x=.1*k;o.kol[i][0].rotation.set(p*.9*k,0,(i?1:-1)*.1);o.kol[i][1].rotation.set(-1.45*k-.12,0,0)});return o};o.poz(0,0);
 o.yer=(x,y,z,ry=0)=>{g.visible=true;g.position.set(x,y,z);g.rotation.y=ry;return o};return o};
// duman / su / kıvılcım
const puffT=tex(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.5,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
const pool=[];for(let i=0;i<340;i++){const s=new T.Sprite(new T.SpriteMaterial({map:puffT,transparent:true,depthWrite:false}));S.add(s);pool.push(s)}let pn=0;
export const puffSil=()=>{pn=0;for(const p of pool)p.visible=false};
export const puff=(x,y,z,s,c,o,ad)=>{if(pn>=340||o<=.004)return;const p=pool[pn++];p.visible=true;p.position.set(x,y,z);p.scale.set(s,s,1);p.material.color.set(c);p.material.opacity=o;p.material.blending=ad?T.AdditiveBlending:T.NormalBlending};
// altyazı: [baş, son, metin, 0 konuşma | 1 anlatıcı üstte | 2 anlatıcı altta | 3 anlatıcı küçük üstte]
export const yazi=(L,t)=>{for(const[a,b,s,k]of L)if(t>=a&&t<b){const o=sm(a,a+.18,t)*(1-sm(b-.18,b,t));let fs=W*(k==1?.078:k?.068:.07);const F=()=>`${k>1?'italic ':''}600 ${fs}px E`,l=s.split('|');g2.save();g2.globalAlpha=o;g2.font=F();const m=Math.max(...l.map(x=>g2.measureText(x).width));if(m>W*.86){fs*=W*.86/m;g2.font=F()}g2.textAlign='center';g2.fillStyle='#fff';const y0=H*(k%2?.15:.72);
 for(let r=0;r<3;r++){g2.shadowColor='rgba(0,0,0,.85)';g2.shadowBlur=fs*(r?.12:.5);l.forEach((x,i)=>g2.fillText(x,W/2,y0+(i-(l.length-1)/2)*fs*1.18))}g2.restore()}};
export const vinyet=(k=.6)=>{const v=g2.createRadialGradient(W/2,H/2,H*.24,W/2,H/2,H*.6);v.addColorStop(0,'rgba(4,4,10,0)');v.addColorStop(1,`rgba(4,4,10,${k})`);g2.fillStyle=v;g2.fillRect(0,0,W,H)};
export const kaplama=(c,o)=>{if(o>0){g2.globalAlpha=cl(o);g2.fillStyle=c;g2.fillRect(0,0,W,H);g2.globalAlpha=1}};
export const cikti=()=>out.toDataURL('image/jpeg',.94);
// anahtar noktalı akıcı yol: [[t, x,y,z, bakışx,y,z], …]
export const yol=K=>t=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(K.length-1,i+2)],h=c[0]-b[0],u=cl((t-b[0])/h),r=[];for(let j=1;j<b.length;j++){const m1=i==0?(c[j]-b[j])/h:(c[j]-a[j])/(c[0]-a[0]),m2=i>=K.length-2?0:(d[j]-b[j])/(d[0]-b[0]),u2=u*u,u3=u2*u;r.push((2*u3-3*u2+1)*b[j]+(u3-2*u2+u)*h*m1+(-2*u3+3*u2)*c[j]+(u3-u2)*h*m2)}return r};
// kaçış videoları için: koşan eller, sarsıntı, fışkıran su/duman, tek zamanlı kamera
export const karo=(a,b,n,m)=>tm(rep(tex(256,256,x=>{for(let i=0;i<4;i++){x.fillStyle=(i%2^(i>>1))?a:b;x.fillRect(i%2*128,(i>>1)*128,128,128)}x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=3;x.strokeRect(0,0,128,128);x.strokeRect(128,128,128,128)}),n,m),{roughness:.45});
export const sac=(c,n,m)=>tm(rep(tex(256,256,x=>{x.fillStyle=c;x.fillRect(0,0,256,256);x.strokeStyle='rgba(0,0,0,.28)';x.lineWidth=4;x.strokeRect(0,0,256,256);x.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<8;i++)for(const e of[10,246]){x.beginPath();x.arc(16+i*32,e,3.5,0,7);x.arc(e,16+i*32,3.5,0,7);x.fill()}}),n,m),{roughness:.65,metalness:.15});
export const titre=(t,k)=>{if(k<=0)return;cam.rotateX((Math.sin(t*61)+Math.sin(t*97))*.012*k);cam.rotateY((Math.sin(t*71)+Math.sin(t*89))*.012*k);cam.rotateZ(Math.sin(t*53)*.014*k)};
export const kosEl=(hR,hL,f)=>{const s=Math.sin(f);hR.set(.13,-.215+s*.065,-.43-s*.08,.75+s*.3,.3,-1.1);hR.curl(.95,.8);hL.set(-.13,-.215-s*.065,-.43+s*.08,.75-s*.3,-.3,1.1);hL.curl(.95,.8)};
export const fiskir=(a,yon,t,n,L,s,c,o,tohum=0,dus=.32,ad)=>{for(let i=0;i<n;i++){const u=(t*1.7+rnd(i+tohum))%1,p=a.clone().addScaledVector(yon,u*L);p.y-=u*u*L*dus;puff(p.x+(rnd(i+7)-.5)*u*s*1.6,p.y+(rnd(i+3)-.5)*u*s*1.6,p.z+(rnd(i+5)-.5)*u*s*1.6,s*(.35+u*1.3),c,o*(1-u*.75),ad)}};
export const hizF=(Y,t)=>{const a=Y(t-.05),b=Y(t+.05);return Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*10};
// yollar: [[bitiş sn, yol, grup]…]; son: koşunun bittiği an
export const kamera=(sira,son)=>{const sec=t=>sira.find(s=>t<s[0])||sira.at(-1),faz=[0];for(let i=1;i<=6100;i++){const t=i/100,v=hizF(sec(t)[1],t);faz[i]=faz[i-1]+(t<son?Math.min(8,2.2+v*1.5)*(v>.8?1:.2)*.0125:0)}
 const kam=(t,roll=0,fov=80)=>{const[,Y,g]=sec(t),a=Y(t),v=hizF(Y,t),k=cl(v/3.5)*(t<son?1:0),f=faz[Math.round(t*100)];g.updateMatrixWorld(true);const P=(x,y,z)=>g.localToWorld(V(x,y,z));cam.position.copy(P(a[0]+Math.sin(f)*.045*k,a[1]+Math.abs(Math.sin(f))*.075*k-.03*k,a[2]));cam.up.set(0,1,0);cam.lookAt(P(a[3],a[4],a[5]));cam.rotateZ(roll+Math.sin(f)*.022*k);cam.rotateX(Math.sin(t*1.9)*.006);cam.rotateY(Math.sin(t*1.3)*.008);if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}return{v,k,f}};kam.f=t=>{const u=cl(t,0,60)*100,i=Math.min(6099,Math.floor(u));return mix(faz[i],faz[i+1],u-i)};kam.v=t=>hizF(sec(t)[1],t);return kam};
