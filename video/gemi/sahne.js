// "Gemi batmadan 10 dakikan var" — tek kesintisiz kaçış, 60 sn. Her kare yalnız t'ye bağlı.
import {T,W,H,g2,R,S,cam,PI,cl,sm,mix,rnd,back,V,M,G,add,box,cyl,sph,bar,cap,tex,tm,bm,rep,clock,sayac,levha,elYap,insan,puffSil,puff,yazi,vinyet,kaplama,cikti,yol} from '../ortak.js';
S.environmentIntensity=.22;R.toneMappingExposure=1.05;
const duv=M(0xd8d3c4,.9),duv2=M(0x3e6b62,.8),beton=M(0xb9b4a6,.9),koyu=M(0x23262d,.6),celik=M(0x9aa3a8,.4,.6),pas=M(0x6b4a3a,.8,.3),sari=M(0xe8b420,.6),kirm=M(0xb4202c,.45,.2),yesil=M(0x2f8a68,.4,.2),beyaz=M(0xeeeeea,.6),mavi=M(0x7f9fae,.55,.15),lam=new T.MeshBasicMaterial({color:0xfff6e0}),lam2=lam.clone();
// yazı tipli karo zemin
const karo=(a,b,n,m)=>tm(rep(tex(256,256,x=>{for(let i=0;i<4;i++){x.fillStyle=(i%2^(i>>1))?a:b;x.fillRect(i%2*128,(i>>1)*128,128,128)}x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=3;x.strokeRect(0,0,128,128);x.strokeRect(128,128,128,128)}),n,m),{roughness:.45});
const sac=(c,n,m)=>tm(rep(tex(256,256,x=>{x.fillStyle=c;x.fillRect(0,0,256,256);x.strokeStyle='rgba(0,0,0,.28)';x.lineWidth=4;x.strokeRect(0,0,256,256);x.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<8;i++)for(const e of[10,246]){x.beginPath();x.arc(16+i*32,e,3.5,0,7);x.arc(e,16+i*32,3.5,0,7);x.fill()}for(let i=0;i<30;i++){x.fillStyle=`rgba(${i%2?'90,50,30':'255,255,255'},.035)`;x.fillRect(rnd(i)*256,rnd(i+40)*256,rnd(i+9)*70,rnd(i+3)*60)}}),n,m),{roughness:.65,metalness:.15});
const cizgi=(p,x,z,w,d)=>{const o=box(p,sari,x,.006,z,w,.008,d);o.castShadow=false};
// kapılı ara duvar (kapı x=kx, 1,3×2,2)
const ara=(p,z,x0,x1,h,m,kx=0,cer=sari)=>{const k=.65,kh=2.2;box(p,m,(x0+kx-k)/2,h/2,z,kx-k-x0,h,.2);box(p,m,(x1+kx+k)/2,h/2,z,x1-kx-k,h,.2);box(p,m,kx,(h+kh)/2,z,2*k,h-kh,.2);for(const s of[-1,1])box(p,cer,kx+s*(k+.04),kh/2,z,.1,kh+.1,.28);box(p,cer,kx,kh+.05,z,2*k+.18,.1,.28)};
const isik=(p,x,y,z,w=1.2,d=.18,m=lam)=>{box(p,koyu,x,y+.03,z,w+.06,.05,d+.06).castShadow=false;box(p,m,x,y,z,w,.03,d).castShadow=false};
const boru=(p,m,x,y,z0,z1,r,fl=3)=>{bar(p,m,[x,y,z0],[x,y,z1],r,20);const n=Math.max(1,Math.round(Math.abs(z1-z0)/fl));for(let i=0;i<=n;i++)bar(p,m,[x,y,mix(z0,z1,i/n)-.05],[x,y,mix(z0,z1,i/n)+.05],r*1.35,20)};
// ================= İÇ (makine dairesi → pompa odası → yelek odası → koridor → merdiven)
const IC=G();
// makine dairesi x -5..5, z -4..11
const sacD=sac('#cfc6b2',5,2),sacZ=sac('#8d948f',5,8);
box(IC,sacZ,0,-.1,3.5,10,.2,15);box(IC,M(0x55585a),0,5.1,3.5,10,.2,15);box(IC,sacD,5.1,2.5,3.5,.2,5,15);box(IC,sacD,0,2.5,11.1,10,5,.2);
box(IC,sacD,-5.1,2.5,7.6,.2,5,7);box(IC,sacD,-5.1,2.5,-1.4,.2,5,5.2);box(IC,sacD,-5.1,4.35,2.65,.2,1.5,2.9);box(IC,sacD,-5.1,.2,2.65,.2,.4,2.9);ara(IC,-4,-5,5,5,sacD);
for(const x of[-4.98,4.98])box(IC,duv2,x,.6,x<0?-1.4:3.5,.03,1.2,x<0?5.2:15);box(IC,duv2,-4.98,.6,7.6,.03,1.2,7);
cizgi(IC,-1.5,3.5,.09,14.6);cizgi(IC,1.5,3.5,.09,14.6);
for(let i=0;i<5;i++)box(IC,M(0x8a8478),0,4.8,-2+i*3,10,.3,.25);
for(const x of[-2.6,2.6])for(const z of[-1.5,3,7.5])isik(IC,x,4.55,z,.3,1.6);
const makine=(x,z)=>{const g=G(IC,x,0,z);box(g,koyu,0,.2,0,1.9,.4,4.4);box(g,yesil,0,.95,0,1.45,1.2,4,.08);box(g,M(0x25705a,.4,.2),0,1.7,0,1,.4,3.8,.08);for(let i=0;i<5;i++){const zz=-1.5+i*.75;cyl(g,celik,0,2,zz,.22,.35);cyl(g,kirm,0,2.2,zz,.13,.1);for(const s of[-1,1]){cyl(g,celik,s*.74,.95,zz,.16,.08).rotation.z=PI/2;bar(g,celik,[s*.35,2,zz],[s*.7,1.5,zz],.05)}}bar(g,celik,[.1,2.5,-1.9],[.1,2.5,1.9],.17);bar(g,celik,[.1,2.5,-1.7],[.1,5,-1.7],.17);return g};
makine(-3.1,-1.2);makine(3.2,5);makine(-3.1,8);
{const g=G(IC,3.4,0,-1.3);cyl(g,kirm,0,1.6,0,.95,2.6);sph(g,kirm,0,2.9,0,.95,1,.4,1);for(const y of[.6,1.6,2.6])add(new T.TorusGeometry(.96,.04,8,32),celik,g,0,y,0).rotation.x=PI/2;cyl(g,beyaz,-.72,1.7,.68,.16,.05).rotation.set(PI/2,0,.8)}
for(const[m,y,x]of[[yesil,3.9,-4.4],[kirm,4.25,-4],[celik,4.2,4.3],[mavi,3.8,4.6]])boru(IC,m,x,y,-3.8,x<0?1:10.8,.11);
for(const z of[-3.7,.9,1.1,9.8])for(const x of[-1.9,1.9]){bar(IC,sari,[x,0,z],[x,1,z],.025)}for(const x of[-1.9,1.9])for(const y of[.55,1])for(const[a,b]of[[-3.7,.9]])bar(IC,sari,[x,y,a],[x,y,b],.022);
const sA=sayac(IC,2.1,2.75,-3.86,0,1.5,'BATIŞ');levha(IC,-1.7,2.6,-3.86,0,1.3,.36,'ÇIKIŞ →');
// yırtılan gövde
const delik=G(IC,-5.05,1.75,2.65);const kapali=box(delik,sacD,-.05,0,0,.2,2.7,2.9);const plaka=[];for(let i=0;i<12;i++){const a=i/12*2*PI,p=G(delik,0,Math.sin(a)*1.25,Math.cos(a)*1.3);p.rotation.x=-a+PI/2;const s=new T.Shape();s.moveTo(-.42,0);s.lineTo(.42,0);s.lineTo((rnd(i)-.5)*.3,.55+rnd(i+4)*.5);const m=add(new T.ExtrudeGeometry(s,{depth:.04,bevelEnabled:false}),M(0xa79f8d,.5,.4),p);m.rotation.y=PI/2;m.rotation.order='YXZ';plaka.push(m)}
const kaya=G(IC,-7,1.6,2.65);{const m=new T.MeshStandardMaterial({color:0xa9d6e6,roughness:.25,flatShading:true,emissive:0x3a7a94,emissiveIntensity:.25});const c=new T.ConeGeometry(1.35,3.6,9,4);const p=c.attributes.position;for(let i=0;i<p.count;i++){const k=1+(rnd(Math.round(p.getX(i)*50)+Math.round(p.getZ(i)*70)+i%10)-.5)*.35;p.setXYZ(i,p.getX(i)*k,p.getY(i),p.getZ(i)*k)}c.computeVertexNormals();const o=add(c,m,kaya);o.rotation.z=-PI/2}
const dusen=G(IC,0,4.6,-.2);{bar(dusen,mavi,[-1.9,0,0],[1.9,0,0],.16,20);for(const x of[-1.9,0,1.9])bar(dusen,mavi,[x-.06,0,0],[x+.06,0,0],.22,20)}
// pompa odası x -4..4, z -12..-4
box(IC,karo('#7c8894','#8c98a4',4,4),0,-.1,-8,8,.2,8);box(IC,M(0x2c3138),0,3.1,-8,8,.2,8);box(IC,duv,-4.1,1.5,-8,.2,3,8);box(IC,duv,4.1,1.5,-8,.2,3,8);ara(IC,-12,-4,4,3,duv);
for(const z of[-6,-8.6,-11])for(const x of[-2,1.6])isik(IC,x,2.95,z,1.4,.2);
const ekr=tex(512,256,(x,w,h,k=0)=>{x.fillStyle='#0a0d14';x.fillRect(0,0,w,h);x.fillStyle='#ffce3a';x.font='800 40px J';x.textAlign='center';x.fillText('SU BASINCI',w/2,48);for(let i=0;i<11;i++){const v=40+Math.abs(Math.sin(i*1.7+k*.9))*110+k%3*8;x.fillStyle=v>105?'#ff4a2a':v>75?'#ff9a2a':'#ffd84a';x.fillRect(28+i*42,h-14-v,32,v)}});
{const g=G(IC,2.9,0,-8.4);box(g,M(0x59636c,.6),.3,.45,0,1.2,.9,4.2,.04);const t=box(g,M(0x6d7882,.5),.2,1,0,.95,.1,4.2,.03);t.rotation.z=.32;for(let i=0;i<14;i++)for(let j=0;j<4;j++){const c=[0xff4030,0xffc030,0xf4f4f0,0x30c070,0x20242c][Math.floor(rnd(i*5+j)*5)],k=cyl(g,M(c,.4,0,rnd(i+j*9)>.5?.7:0),-.12+j*.2,1.0+(j*.2-.32)*.33+.05,-1.9+i*.29,.035,.04);k.rotation.z=.32}
 box(g,koyu,1.1,2.1,-.4,.08,1,2.1,.02);add(new T.PlaneGeometry(2,.92),bm(ekr),g,1.05,2.1,-.4,0).rotation.y=-PI/2;box(g,koyu,-.1,1.12,-1.35,.2,.14,.2)}
const kol=G(IC,2.75,1.2,-9.75);bar(kol,celik,[0,0,0],[0,.38,0],.02);sph(kol,kirm,0,.42,0,.055);
{const g=G(IC,-1.6,0,-9.4);cyl(g,koyu,0,.03,0,.28,.05);cyl(g,celik,0,.27,0,.03,.45);box(g,koyu,0,.52,0,.45,.08,.45,.03);box(g,koyu,-.2,.85,0,.06,.5,.42,.03);g.rotation.y=.6}
for(let i=0;i<4;i++){box(IC,M([0x5d7d8a,0x6f8f9c][i%2],.5,.2),-3.6,1.1,-5.3-i*1.3,.7,2.2,1.2,.03);box(IC,koyu,-3.24,1.6,-5.3-i*1.3,.02,.3,.7);for(let j=0;j<3;j++)cyl(IC,M([0x30ff80,0xff4030,0xffc030][j],.4,0,1.2),-3.23,1.1,-5.5-i*1.3+j*.2,.03,.03).rotation.z=PI/2}
const sB=sayac(IC,1.75,2.2,-11.86,0,1.25,'BATIŞ');
// yelek odası x -3.5..3.5, z -20..-12
box(IC,karo('#c4d2d6','#a9bcc2',3,4),0,-.1,-16,7,.2,8);box(IC,M(0x4b5054),0,3.1,-16,7,.2,8);box(IC,duv,-3.6,1.5,-16,.2,3,8);box(IC,duv,3.6,1.5,-16,.2,3,8);ara(IC,-20,-3.5,3.5,3,duv);
for(const z of[-13.6,-16,-18.4])isik(IC,0,2.95,z,1.6,.2);
const yelek=(p,x,y,z,ry)=>{const g=G(p,x,y,z);g.rotation.y=ry;const o=M(0xff6a1c,.75),r=M(0xf6f6ee,.4,0,.25);for(const s of[-1,1]){box(g,o,s*.115,0,.05,.2,.56,.13,.055);box(g,r,s*.115,.1,.118,.17,.045,.01);box(g,r,s*.115,-.12,.118,.17,.045,.01);cap(g,o,[s*.1,.26,.03],[s*.09,.32,-.05],.045)}box(g,o,0,.02,-.07,.4,.54,.08,.04);box(g,koyu,0,-.02,.06,.44,.045,.14,.01);bar(g,celik,[0,.34,0],[0,.5,0],.008);return g};
for(let i=0;i<6;i++){const z=-13.1-i*.98,g=G(IC,3.12,0,z),ac=i>1&&i<5;box(g,mavi,0,1.05,.47,.78,2.1,.03);box(g,mavi,0,1.05,-.47,.78,2.1,.03);box(g,mavi,.37,1.05,0,.03,2.1,.94);box(g,mavi,0,2.09,0,.78,.03,.94);box(g,mavi,0,.04,0,.78,.08,.94);const d=G(g,-.39,1.05,.47);d.rotation.y=ac?[-1.9,-1.5,-2.1][i-2]:0;box(d,M(0x8fafbe,.5,.15),0,0,-.47,.03,2.02,.92,.01);for(let k=0;k<4;k++)box(d,koyu,-.018,.65-k*.06,-.47,.01,.02,.4);if(ac){bar(g,celik,[0,1.95,-.4],[0,1.95,.4],.012);if(i==3)yelek(g,-.02,1.42,0,-PI/2)}}
levha(IC,2.68,2.42,-16,-PI/2,2.7,.42,'CAN YELEKLERİ','#f07a1a');
{const g=G(IC,-3.1,0,-16);box(g,M(0x9a6a40),0,.45,0,.42,.06,5,.02);for(const z of[-2,0,2])box(g,koyu,0,.22,z,.34,.44,.06)}
{const s=add(new T.TorusGeometry(.34,.09,14,32),M(0xf06020,.6),IC,-3.42,1.8,-14.4);s.rotation.y=PI/2;for(let i=0;i<4;i++){const a=i*PI/2;box(IC,beyaz,-3.4,1.8+Math.sin(a)*.34,-14.4+Math.cos(a)*.34,.2,.14,.14,.03)}}
const sC=sayac(IC,-1.9,2.1,-19.86,0,1.2,'BATIŞ');
// koridor x -1.3..1.3, z -50..-20, h 2.5
const kd=sac('#d9d2c0',12,1);box(IC,sac('#9a9a92',1,12),0,-.3,-35,3.8,.6,30);for(const s of[-1,1]){box(IC,kd,s*1.6,1.25,-35,.6,2.5,30);box(IC,duv2,s*1.29,.5,-35,.02,1,30)}
box(IC,M(0x8b8a84),0,2.6,-34.1,3.8,.2,28.2);
for(let i=0;i<9;i++)box(IC,M(0x77766f),0,2.42,-21.5-i*3.2,2.6,.12,.18);
boru(IC,yesil,1.0,1.95,-20.2,-48,.15,2.6);boru(IC,kirm,1.12,2.28,-20.2,-48,.07,2.6);boru(IC,celik,-1.12,2.25,-20.2,-48,.06,3);boru(IC,mavi,-1.15,2.05,-20.2,-48,.045,3);bar(IC,koyu,[-.9,2.33,-20.2],[-.9,2.33,-48],.03);
const kl=[];for(let i=0;i<6;i++)isik(IC,0,2.33,-22.5-i*4.6,.26,1.1,lam2);
const kapi=(z,s)=>{const x=s*1.27,g=G(IC,x,0,z);box(g,koyu,s*.02,1.05,0,.03,2.06,.92);for(const k of[-1,1])box(g,celik,0,1.05,k*.48,.08,2.12,.07);box(g,celik,0,2.12,0,.08,.08,1.02);const d=G(g,-s*.01,0,.44);box(d,M(0x8b3b34,.55),0,1.04,-.44,.05,2.02,.86,.01);cyl(d,koyu,-s*.02,1.6,-.44,.14,.03).rotation.z=PI/2;cyl(d,M(0x9fd0e0,.1),-s*.03,1.6,-.44,.11,.03).rotation.z=PI/2;sph(d,celik,-s*.06,1,-.78,.035);return d};
let patK;for(let i=0;i<5;i++)for(const s of[-1,1]){const d=kapi(-23.6-i*3.9-(s>0?1.6:0),s);if(i==3&&s<0)patK=d}// z=-35.3
const kablo=G(IC,-.55,2.45,-41);const kt=[];for(let i=0;i<9;i++)kt.push(cap(kablo,koyu,[0,0,0],[0,-.15,0],.03));
const surgu=G(IC,0,0,-44.5);const srgK=box(surgu,sac('#7e8a86',1.2,1),0,1.25,0,2.6,2.5,.16);for(let i=0;i<8;i++){const m=box(surgu,i%2?sari:koyu,-1.14+i*.325,.09,.085,.325,.18,.01);m.castShadow=false}for(const s of[-1,1])box(IC,sari,s*1.24,1.25,-44.5,.12,2.5,.4);
levha(IC,-.84,1.95,-49.88,0,.8,.24,'GÜVERTE ↑');
box(IC,kd,0,4,-50.1,3.8,8,.2);for(const s of[-1,1])box(IC,kd,s*1.1,5.2,-49.1,.2,5.4,2);box(IC,kd,0,5.2,-48.1,2.4,5.4,.2);
for(const s of[-1,1])bar(IC,sari,[s*.28,.1,-49.75],[s*.28,7,-49.75],.028);for(let i=0;i<22;i++)bar(IC,sari,[-.28,.35+i*.3,-49.75],[.28,.35+i*.3,-49.75],.02);
const su=add(new T.PlaneGeometry(3.7,29.6,26,150),new T.MeshStandardMaterial({color:0x1c5b57,roughness:.12,metalness:.1,transparent:true,opacity:.88}),S,0,0,-34.95,0);su.geometry.rotateX(-PI/2);const su0=su.geometry.attributes.position.array.slice();
const su1=add(new T.PlaneGeometry(9.9,14.8,40,50),su.material,S,0,0,3.5,0);su1.geometry.rotateX(-PI/2);const su10=su1.geometry.attributes.position.array.slice();
const dalga=(m,b,t,k)=>{const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=b[i*3],z=b[i*3+2];p.setY(i,k*(Math.sin(x*2.3+t*4)+Math.sin(z*1.7-t*5+x)*1.2+Math.sin(z*3.9+t*7)*.5))}p.needsUpdate=true;m.geometry.computeVertexNormals()};
// ================= BALO SALONU
const BL=G(S,0,60,0);{const p=BL;const hali=tm(rep(tex(256,256,x=>{x.fillStyle='#7a1f2c';x.fillRect(0,0,256,256);x.strokeStyle='#c89a4a';x.lineWidth=5;x.beginPath();x.moveTo(128,20);x.lineTo(236,128);x.lineTo(128,236);x.lineTo(20,128);x.closePath();x.stroke();x.fillStyle='#c89a4a';x.beginPath();x.arc(128,128,22,0,7);x.fill();for(const a of[0,256])for(const b of[0,256]){x.beginPath();x.arc(a,b,30,0,7);x.fill()}}),10,17),{roughness:.95});
box(p,hali,0,-.1,-10,14,.2,24);box(p,M(0xefe4cc),0,5.6,-10,14,.2,24);const w=M(0xe9d6ae,.8),gl=M(0xc9973f,.35,.6);
for(const s of[-1,1]){box(p,w,s*7.1,2.75,-10,.2,5.5,24);box(p,M(0x6a3f26,.6),s*6.96,.55,-10,.06,1.1,24);for(let i=0;i<6;i++){const z=-i*4;cyl(p,beyaz,s*6.6,2.75,z,.26,5.5);cyl(p,gl,s*6.6,5.3,z,.36,.3);cyl(p,gl,s*6.6,.2,z,.36,.4);box(p,M(0x16234a,.2,.1),s*6.97,2.9,z-2,.04,2.4,1.7);box(p,gl,s*6.95,2.9,z-2,.05,2.55,.07);box(p,gl,s*6.95,2.9,z-2,.05,.07,1.7);cap(p,M(0xa02838,.9),[s*6.8,4.2,z-1],[s*6.8,1.2,z-1],.13)}}
ara(p,2,-7,7,5.5,w,0,gl);ara(p,-22,-7,7,5.5,w,3.5,gl);box(p,gl,0,5.3,-10,13.9,.08,.4)}
levha(BL,3.5,2.62,-21.8,0,1.7,.42,'GÜVERTE');const sD=sayac(BL,-.4,3.1,-21.85,0,2,'BATIŞ');
const masa=(x,z,d)=>{const g=G(BL,x,0,z);const o=M(0xf6f2ea,.9);cyl(g,o,0,.38,0,.72,.76,.62,28);cyl(g,o,0,.77,0,.68,.03);if(d)g.rotation.set(d,0,d*.6),g.position.y=.35;else{cyl(g,M(0xc9973f,.3,.7),0,.9,0,.04,.24);sph(g,M(0xffd890,.5,0,1.5),0,1.05,0,.03,1,1.6,1)}return g};
masa(-4.2,-6);masa(4.6,-13.5);masa(-4.6,-14);masa(-4.8,-.6,1.2);masa(4.9,-.2,1.35);masa(4.6,-6.8);
const san=(x,y,z,a,b,c)=>{const g=G(BL,x,y,z);g.rotation.set(a,b,c);const m=M(0xc9973f,.4,.5),k=M(0x8c2434,.9);box(g,k,0,.45,0,.42,.07,.42,.03);box(g,k,0,.85,-.2,.38,.45,.05,.02);for(const x of[-.18,.18])for(const z of[-.18,.18])bar(g,m,[x,0,z],[x,z<0?1.1:.45,z],.018);return g};
for(let i=0;i<16;i++)san((i%2?1:-1)*(2.6+rnd(i)*3.4),.15+rnd(i+3)*.5,1.2-rnd(i+7)*2.6,rnd(i+1)*3,rnd(i+2)*6,rnd(i+4)*3);for(const[x,z,b]of[[-3.3,-6.4,2],[-4.8,-7.1,.4],[3.6,-13.4,1.5],[-3.7,-14.3,4.6],[4.9,-7.8,.2]])san(x,0,z,0,b,0);
const piy=G(BL);{const m=M(0x0c0c10,.12,.2);const s=new T.Shape();s.moveTo(-.75,.9);s.lineTo(.75,.9);s.lineTo(.75,0);s.bezierCurveTo(.75,-.7,.15,-.5,.05,-1.05);s.bezierCurveTo(-.1,-1.5,-.75,-1.45,-.75,-.9);s.closePath();const e=add(new T.ExtrudeGeometry(s,{depth:.34,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2}),m,piy,0,1.02,0);e.rotation.x=PI/2;const kp=add(new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false}),m,piy,-.75,1.04,0);kp.rotation.set(PI/2,-.62,0,'ZYX');kp.geometry.translate(.75,0,0);box(piy,m,0,.72,1.02,1.5,.12,.34,.02);for(let i=0;i<22;i++)box(piy,beyaz,-.68+i*.065,.795,1.05,.058,.03,.24);for(let i=0;i<15;i++)box(piy,koyu,-.65+i*.093,.82,.99,.03,.04,.14);for(const[x,z]of[[-.62,.75],[.62,.75],[-.35,-1]]){cyl(piy,m,x,.35,z,.07,.7,.05);sph(piy,M(0xc9973f,.3,.7),x,.05,z,.05)}}
const kay=[];for(let i=0;i<8;i++)kay.push(i%3?san(0,0,0,0,0,0):masa(0,0));for(const z of[-3,-7,-13,-17])for(const x of[-3.2,3.2]){box(BL,M(0xc9973f,.35,.6),x,5.46,z,1.5,.06,1.5);box(BL,lam,x,5.43,z,1.2,.05,1.2).castShadow=false}
const avz=G(BL,0,5.5,-10);{const gl=M(0xd8a848,.25,.7),cr=new T.MeshStandardMaterial({color:0xfff4d8,roughness:.05,transparent:true,opacity:.8,emissive:0xffd890,emissiveIntensity:.7});bar(avz,gl,[0,0,0],[0,-1.3,0],.025);for(const[r,y,n]of[[1.05,-1.35,14],[.65,-1.75,10],[.3,-2.05,6]]){add(new T.TorusGeometry(r,.035,8,36),gl,avz,0,y,0).rotation.x=PI/2;for(let i=0;i<n;i++){const a=i/n*2*PI;const o=add(new T.OctahedronGeometry(.075),cr,avz,Math.cos(a)*r,y-.15,Math.sin(a)*r);o.scale.y=1.7;if(r>.9){cyl(avz,beyaz,Math.cos(a)*r,y+.1,Math.sin(a)*r,.025,.14);sph(avz,M(0xffd890,.5,0,2),Math.cos(a)*r,y+.21,Math.sin(a)*r,.03,1,1.6,1,10)}}}bar(avz,gl,[-1.05,-1.35,0],[1.05,-1.35,0],.02);bar(avz,gl,[0,-1.35,-1.05],[0,-1.35,1.05],.02);cyl(avz,gl,0,-1.7,0,.1,.8,.05)}
// ================= DIŞARISI
const gok=add(new T.SphereGeometry(330,40,24),new T.MeshBasicMaterial({side:T.BackSide,fog:false,toneMapped:false,map:tex(1024,512,x=>{const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#070a1c');g.addColorStop(.34,'#1d1838');g.addColorStop(.49,'#6a2c4c');g.addColorStop(.52,'#1a1428');x.fillStyle=g;x.fillRect(0,0,1024,512);x.fillStyle='#fff';for(let i=0;i<420;i++){x.globalAlpha=rnd(i+9)*.8;const s=rnd(i+5)*1.6+.4;x.fillRect(rnd(i)*1024,rnd(i+50)*215,s,s)}})}),S,0,0,0,0);
const ay=sph(S,new T.MeshBasicMaterial({color:0xfff2d8,fog:false}),120,95,-240,11);ay.castShadow=false;
const deniz=add(new T.PlaneGeometry(460,460,150,150),new T.MeshStandardMaterial({color:0x14384a,roughness:.3,metalness:.25}),S,0,0,0,0);deniz.geometry.rotateX(-PI/2);{const p=deniz.geometry.attributes.position;for(let i=0;i<p.count;i++){for(const k of['X','Z']){const v=p['get'+k](i)/230;p['set'+k](i,Math.sign(v)*Math.pow(Math.abs(v),2.1)*230)}}}const dz0=deniz.geometry.attributes.position.array.slice();
const dY=(x,z,t)=>.22*Math.sin(x*.5+t*1.3)+.18*Math.sin(z*.62-t*1.1+x*.2)+.1*Math.sin(x*1.4+z*1.1+t*2.1);
const DK=G(S,0,120,0);{const p=DK,ah=tm(rep(tex(256,256,x=>{for(let i=0;i<8;i++){x.fillStyle=`hsl(28,${30+rnd(i)*10}%,${40+rnd(i+3)*10}%)`;x.fillRect(i*32,0,32,256);x.fillStyle='rgba(20,10,5,.6)';x.fillRect(i*32,0,2.5,256);x.fillRect(i*32,rnd(i+8)*256,32,2.5)}}),4,10),{roughness:.6});
box(p,ah,1,-.1,-20,5,.2,48);box(p,beyaz,1,-.9,-20,5.1,1.4,48);box(p,beyaz,1,-5,-20,5.05,7,48);
box(p,beyaz,-2,1.7,-20,1,3.4,48);box(p,M(0xd4d8dc,.6),-1.2,3.45,-20,2.6,.14,48);box(p,beyaz,-4,5,-22,3,3,40);box(p,beyaz,-5,8,-24,3,3,30);
const cam1=M(0xffdf98,.4,0,1.1);for(let i=0;i<14;i++){box(p,koyu,-1.49,1.75,1-i*2.7,.03,.95,1.35,.01);box(p,rnd(i)>.25?cam1:M(0x1b2434,.2),-1.475,1.75,1-i*2.7,.03,.8,1.2)}for(let i=0;i<16;i++){box(p,rnd(i+4)>.3?cam1:koyu,-2.49,5.2,-4-i*2.4,.03,.8,1.1);if(i<11)box(p,rnd(i+7)>.3?cam1:koyu,-3.49,8.2,-11-i*2.4,.03,.8,1.1)}
for(let i=0;i<9;i++){const z=1-i*4.8;bar(p,beyaz,[.05,3.4,z],[-1.4,2.7,z],.04);isik(p,-.6,3.35,z-1.5,.25,.9)}
for(let i=0;i<24;i++){const z=3-i*2;if(z<-17.6&&z>-22.4)continue;bar(p,beyaz,[3.45,0,z],[3.45,1.1,z],.028)}for(const y of[.35,.72,1.1])for(const[a,b]of[[3,-17],[-23,-44]])bar(p,y>1?M(0x8a5a34,.5):beyaz,[3.45,y,a],[3.45,y,b],y>1?.045:.018);
for(const z of[-17.6,-22.4]){bar(p,sari,[3.2,0,z],[3.2,3.4,z],.1);bar(p,sari,[3.2,3.4,z],[5.1,3.9,z],.09)}
for(let i=0;i<5;i++)box(p,M(0x7c8a96,.6),-.95,.3,-3-i*6.5,.8,.6,1.6,.04)}
levha(DK,-1.46,2.75,-17,PI/2,1.9,.45,'FİLİKA 1');const sE=sayac(DK,-1.42,2.6,-9.5,PI/2,1.3,'BATIŞ');
const baca=G(DK,-6.2,5,-29);{const k=M(0xd8402c,.5);cyl(baca,k,0,5,0,1.9,10,1.7,36);cyl(baca,koyu,0,9.2,0,1.74,1.7,1.71,36);cyl(baca,beyaz,0,7.6,0,1.8,.8,1.78,36);cyl(baca,M(0x050505),0,10.02,0,1.5,.06)}
const halat=[bar(DK,koyu,[0,0,0],[0,1,0],.025),bar(DK,koyu,[0,0,0],[0,1,0],.025)];
// filika (uzunluk x, genişlik z)
const filika=p=>{const g=G(p),tu=M(0xf2682a,.55),ic=M(0xd9c7a4,.8);const n=14;const pr=(u)=>Math.pow(Math.sin(PI*(.06+.88*u)),.55);for(const s of[-1,1])for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,xa=-3+6*a,xb=-3+6*b,wa=1.25*pr(a),wb=1.25*pr(b);const v=[];const Q=(x,w,y,k)=>[x,y,s*w*k];const A=Q(xa,wa,.72,1),B=Q(xb,wb,.72,1),C=Q(xa,wa,-.25,.55),D=Q(xb,wb,-.25,.55);v.push(...A,...C,...B,...B,...C,...D);const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(v,3));ge.computeVertexNormals();const m=tu.clone();m.side=T.DoubleSide;add(ge,m,g);cap(g,beyaz,A,B,.05)}
 box(g,ic,0,.02,0,5.2,.05,1.45);for(const x of[-1.75,-.05,1.7])box(g,M(0x9a6a40,.7),x,.4,0,.34,.06,2.25,.02);for(const z of[-1.0,1.0])box(g,M(0x9a6a40,.7),0,.4,z*.93,4.4,.06,.34,.02);return g};
const f1=filika(DK);const f1y=[];for(let i=0;i<7;i++){const p=insan(f1,{ust:[0x2c4a7a,0x6a3a5a,0x3a6a4a,0x7a5a3a][i%4],kadin:i%3==1,yelek:1,sac:[0x33231a,0x7a4a22,0x181410][i%3],ten:[0xdca27c,0xc68a62,0xeab890][i%3]});p.yer(-2.1+i*.68,-.42,i%2?.55:-.5,-PI/2+(rnd(i)-.5)*.8);p.bas.rotation.x=-.5;f1y.push(p)}
// ================= FİLİKADA
const FB=filika(S);const yolcu=[];[[2.1,-.62,-1.5,0],[1.75,.72,-2.1,1],[.75,.95,-2.75,2],[-.45,1.0,2.9,3],[2.55,.12,-1.57,4],[-1.35,.95,2.4,5]].forEach(([x,z,r,i])=>{const p=insan(FB,{ust:[0x2c4a7a,0x7a3a5a,0x3a6a4a,0x8a6a3a,0x444a5a,0x9a4a3a][i],kadin:i==1||i==3,yelek:1,sac:[0x33231a,0x7a4a22,0x181410,0x5a2a18,0x8a8a88,0x221812][i],ten:[0xdca27c,0xeab890,0xb87a54,0xeab890,0xdca27c,0xc68a62][i]});p.yer(x,-.44,z,r);p.bac.forEach(b=>{b[0].rotation.x=-1.45;b[1].rotation.x=1.4});p.kol.forEach((k,j)=>{k[0].rotation.set(-.5,0,(j?-1:1)*.25);k[1].rotation.x=-1.05});yolcu.push(p)});
{const g=G(FB,-2.55,0,-.1);box(g,koyu,0,.7,0,.08,1.4,.08);box(g,koyu,.02,1.35,0,.06,.6,1.05,.02)}const sF=sayac(FB,-2.46,1.36,-.1,PI/2,.98,'GEMİ');
const delikF=cyl(FB,koyu,.42,.05,-.42,.045,.02);const suF=add(new T.CircleGeometry(1,28),new T.MeshStandardMaterial({color:0x2c7c84,roughness:.08,transparent:true,opacity:.8}),FB,.42,.056,-.3,0);suF.rotation.x=-PI/2;
// uzaktaki gemi
const GM=G(S,0,0,-78);const pen=new T.MeshBasicMaterial({color:0xffd98a}),gmk=G(GM);{const h=M(0x1b2540,.6),k=M(0xa8202a,.6);const s=new T.Shape();s.moveTo(-34,3.4);s.lineTo(36,3.4);s.lineTo(30,-4);s.lineTo(-31,-4);s.closePath();const e=add(new T.ExtrudeGeometry(s,{depth:9,bevelEnabled:true,bevelSize:.6,bevelThickness:1.2,bevelSegments:2}),h,gmk,0,0,-4.5);const e2=add(new T.ExtrudeGeometry(new T.Shape([[-31,-4],[30,-4],[28,-7],[-29,-7]].map(a=>new T.Vector2(...a))),{depth:8,bevelEnabled:true,bevelSize:.5,bevelThickness:1}),k,gmk,0,0,-4);[[50,3,0,8.6],[44,3,-1,7.6],[36,2.8,-2,6.6],[24,2.6,-1,5.4]].forEach(([w,hh,x,d],i)=>{const y=4.9+i*2.95;box(gmk,beyaz,x,y,0,w,hh,d);for(let j=0;j<w/1.7-1;j++)if(rnd(i*70+j)>.22)box(gmk,pen,x-w/2+1.3+j*1.7,y+.1,d/2+.02,.85,.8,.06)});for(let j=0;j<34;j++)if(rnd(j+300)>.3)cyl(gmk,pen,-29+j*1.75,.8,5.72,.32,.05).rotation.x=PI/2;for(const x of[-10,1,12]){const f=cyl(gmk,M(0xd8402c,.5),x,18.6,0,1.7,6.5,1.5);f.rotation.z=.12;const f2=cyl(gmk,koyu,x-.4,21.6,0,1.56,1.3,1.52);f2.rotation.z=.12}bar(gmk,beyaz,[25,3,0],[25,15,0],.18);for(const x of[-13,-8,8,16])box(gmk,M(0xf2682a),x,6.6,4.9,3.4,1,1,.3)}
const enk=[];for(let i=0;i<26;i++)enk.push(box(S,M(i%2?0x2a2f3a:0xc8ccd0,.6),0,0,0,.6+rnd(i)*1.5,.4+rnd(i+3)*.7,.3+rnd(i+5)));
// insanlar
const mk=insan(IC,{ust:0xe8762a,alt:0x2a3350,baret:0xf4f4ee}),op=insan(IC,{ust:0xe9ecef,alt:0x232733,ten:0xc68a62,sac:0x9a9a98}),kc=insan(IC,{ust:0x3a6a4a,yelek:1,sac:0x181410}),k1=insan(DK,{ust:0x7a3a5a,yelek:1,kadin:1,sac:0x7a4a22}),k2=insan(DK,{ust:0x444a5a,yelek:1}),k3=insan(DK,{ust:0x3a6a4a,alt:0x55483a,yelek:1,sac:0x181410,ten:0xc68a62});
// eller + ölçer
const kolM=M(0x27406a,.9),ten=M(0xe0a47e,.6),hR=elYap(cam,1,ten,kolM),hL=elYap(cam,-1,ten,kolM),olc=G(cam);box(olc,sari,0,0,0,.1,.19,.024,.016);box(olc,koyu,0,0,.005,.088,.176,.022,.01);
const oT=tex(256,512,(x,w,h,k='0|1')=>{const[a,r]=k.split('|');x.fillStyle='#0c0f16';x.fillRect(0,0,w,h);x.textAlign='center';x.fillStyle='#ffd84a';x.font='800 40px J';x.fillText('SU SEVİYESİ',w/2,62,220);x.fillStyle=+r?'#b01020':'#cfeee0';x.beginPath();x.roundRect(16,90,w-32,224,16);x.fill();x.fillStyle=+r?'#fff':'#0c3a36';x.font='800 116px J';x.fillText(a,w/2,212);x.font='800 40px J';x.fillText('cm',w/2,254);x.font='800 27px J';x.fillText('YÜKSELİYOR',w/2,296);for(let i=0;i<8;i++){x.fillStyle=i<Math.min(8,2+(+a)/9)?(i<4?'#4ad070':i<6?'#ffc030':'#ff4030'):'#2a2e38';x.fillRect(22+i*27,346,21,112)}});add(new T.PlaneGeometry(.084,.168),bm(oT),olc,0,0,.0165,0);
// ================= IŞIK
const hemi=new T.HemisphereLight(0xffffff,0x6a6a72,1);S.add(hemi);
const nok=(sh,d=14)=>{const l=new T.PointLight(0xfff0d8,0,d,1.5);l.castShadow=sh;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.003;l.shadow.normalBias=.03;l.shadow.radius=4;S.add(l);return l};
const LA=nok(true,20),LB=nok(true,16),LK=nok(false,18),LE=nok(false,30);LK.color.set(0xff2a1a);
const fen=new T.SpotLight(0xfff2dc,0,30,.42,.45,1.1);fen.castShadow=true;fen.shadow.mapSize.set(1024,1024);fen.shadow.bias=-.002;cam.add(fen);cam.add(fen.target);fen.position.set(.06,-.05,-.75);fen.target.position.set(0,-.04,-5);
const gun=new T.DirectionalLight(0xa8b8ff,0);gun.position.set(30,40,-20);S.add(gun);S.add(gun.target);
// ================= YOLLAR
const yI=yol([[0,.6,1.62,8.6,-.4,1.6,0],[1.3,.45,1.62,7.1,-1.6,1.55,0],[1.85,.9,1.58,6.9,-4.6,1.6,2.6],[2.8,1.35,1.6,6.5,-4.6,1.7,2.4],[3.35,1.2,1.62,5.3,-.4,1.7,-4],[4.3,.5,1.3,1.4,0,1.9,-4],[5.3,.1,1.62,-3.2,.2,1.6,-11],[6.2,-.1,1.62,-5.5,2.1,1.5,-9.6],[7.5,-.35,1.62,-7.3,2.0,1.5,-9.7],[8.3,-.2,1.62,-9.1,.3,1.7,-15],[9.6,0,1.62,-12.7,1.2,1.6,-16],[10.5,.1,1.6,-14.4,2.9,1.5,-16.05],[11.7,.3,1.6,-15.2,2.9,1.5,-16.05],[12.5,0,1.62,-17.2,-.2,1.6,-23],[13.8,0,1.62,-20.8,0,1.5,-30],[15.2,0,1.6,-23.4,0,1.45,-34],[16.6,0,1.6,-24.8,.1,1.4,-34],[19.6,0,1.6,-28.6,0,1.35,-40],[20.9,.1,1.6,-31.4,-.9,1.35,-35.6],[22.1,.55,1.6,-33.7,-1.0,1.3,-36.6],[23.2,.45,1.6,-36.3,-.4,1.35,-41],[24.9,.55,1.6,-39.8,0,1.4,-46],[26,.1,1.4,-42.6,0,1.25,-50],[26.65,0,1.12,-44.4,0,1.25,-50],[27.5,0,1.6,-47.2,0,1.8,-50],[28.3,0,1.95,-48.95,0,3.4,-49.9],[29.7,0,4.9,-49.1,0,6.9,-49.8]]),
yB=yol([[29.7,0,1.35,1.5,0,1.5,-10],[30.9,0,1.6,.1,0,1.8,-12],[32.2,-.15,1.6,-1.4,-.5,1.3,-14],[33.05,.9,1.55,-2.3,-.5,1,-9],[33.6,2.2,1.4,-2.6,.6,1.0,-1.3],[34.05,2.2,1.45,-3,.3,1.1,-3.3],[34.5,2.1,1.55,-3.8,1,1.5,-7],[35.1,2.1,1.6,-5.2,.2,1.9,-10.5],[35.8,2.6,1.6,-7.4,1.2,1.3,-12],[36.6,3.3,1.6,-13.5,3.4,1.6,-22],[37.6,3.5,1.6,-21.2,3.5,1.8,-28]]),
yD=yol([[37.6,.4,1.6,1.8,.6,1.8,-10],[38.7,.6,1.62,-2.6,.1,3,-18],[39.8,.9,1.62,-6,-2.2,6,-27],[40.7,1.1,1.6,-8.8,.4,2.2,-27],[41.6,1.5,1.6,-12.2,3.4,1.5,-20],[42.8,2.2,1.65,-16.2,4.8,.3,-20.2],[43.6,2.9,1.9,-18.6,5.0,-1.2,-20.2],[44.1,3.9,1.9,-19.8,5.1,-2,-20.2],[44.85,5.0,-1.2,-20,5.2,-4.4,-20.4]]),
yF=yol([[44.85,0,1.0,.1,.45,.1,-.75],[45.5,0,1.0,.1,-1,.6,-1.2],[46.2,0,1.25,.1,-2.4,1.34,-.15],[46.9,-.1,1.28,.1,-2.4,1.36,-.15],[47.7,0,1.35,0,.04,1.6,-2.6],[52.4,0,1.35,0,.09,1.42,-2.6],[53.3,0,1.35,-.1,2.2,1.05,.1],[54.6,-.1,1.33,-.1,1.5,1.0,1.1],[55.5,-.1,1.3,-.05,.5,.3,-.55],[56.9,-.1,1.28,-.05,.5,.32,-.55],[57.7,-.2,1.3,0,-2.4,1.36,-.1],[60,-1.35,1.34,-.08,-2.4,1.37,-.1]]);
const metin=[[.25,3.1,'Gemi batmadan|10 dakikan var.',1],[2.0,3.15,'“Yok artık!”',0],[6.35,8.2,'“Pompalar çalışmıyor! Kaç!”',0],[9.9,11.35,'Son yelek.',2],[11.45,13.1,'“Vakit yok, vakit yok!”',0],[17.3,20.1,'Su neden senden hızlı?',3],[23.5,24.9,'“Bir bu eksikti!”',0],[30.4,31.8,'Yanlış kapı.',2],[32.05,33.8,'“Piyano! PİYANO!!”',0],[41.65,43.2,'“Dalga mı geçiyorsunuz?!”',0],[53.75,55,'“Kurtulduk...”',0],[55.55,57.2,'Yeleği alacaktın.',3],[58.05,60,'“Bunun da mı|SAYACI var?!”',0]];
const P=(g,x,y,z)=>g.localToWorld(V(x,y,z));
const kos=(t,hz,k)=>{const s=Math.sin(t*hz);hR.set(.13,-.215+s*.065,-.43-s*.08,.75+s*.3,.3,-1.1);hR.curl(.95,.8);hL.set(-.13,-.215-s*.065,-.43+s*.08,.75-s*.3,-.3,1.1);hL.curl(.95,.8);if(k<1){hR.position.y-=(1-k)*.35;hL.position.y-=(1-k)*.35}};
const titre=(t,k)=>{if(k<=0)return;cam.rotateX((Math.sin(t*61)+Math.sin(t*97))*.012*k);cam.rotateY((Math.sin(t*71)+Math.sin(t*89))*.012*k);cam.rotateZ(Math.sin(t*53)*.014*k)};
const hizF=(Y,t)=>{const a=Y(t-.05),b=Y(t+.05);return Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*10};
let faz=[0];for(let i=1;i<=6000;i++){const t=i/100,Y=t<29.7?yI:t<37.6?yB:t<44.85?yD:yF;faz[i]=faz[i-1]+(t<44?Math.min(8,2.2+hizF(Y,t)*1.5)*(hizF(Y,t)>.8?1:.2)*.01*1.25:0)}
const kam=(t,Y,g,roll=0,fov=80,egil=1)=>{const a=Y(t),v=hizF(Y,t),k=cl(v/3.5)*(t<44?1:0),f=faz[Math.round(cl(t,0,60)*100)];g.updateMatrixWorld(true);cam.position.copy(P(g,a[0]+Math.sin(f)*.045*k,a[1]+Math.abs(Math.sin(f))*.075*k-.03*k,a[2]));cam.up.set(0,1,0);cam.lookAt(P(g,a[3],a[4],a[5]));cam.rotateZ(roll+Math.sin(f)*.022*k);cam.rotateX(Math.sin(t*1.9)*.006);cam.rotateY(Math.sin(t*1.3)*.008);if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}return{v,k,f}};
const enkaz=(n0,n1,f)=>{for(let i=n0;i<n1;i++){const r=f(i);enk[i].visible=!!r;if(r){enk[i].position.set(...r[0]);enk[i].rotation.set(r[1]*i,r[1]*2,i);enk[i].scale.setScalar(r[2])}}};
const fiskir=(a,yon,t,n,L,s,c,o,tohum=0)=>{for(let i=0;i<n;i++){const u=(t*1.7+rnd(i+tohum))%1,p=a.clone().addScaledVector(yon,u*L);p.y-=u*u*L*.32;puff(p.x+(rnd(i+7)-.5)*u*s*1.6,p.y+(rnd(i+3)-.5)*u*s*1.6,p.z+(rnd(i+5)-.5)*u*s*1.6,s*(.35+u*1.3),c,o*(1-u*.75))}};
function sahne(t){
 puffSil();const ic=t<29.7,bl=t>=29.7&&t<37.6,dk=t>=37.6&&t<44.85,fb=t>=44.85,dis=dk||fb;
 IC.visible=ic;BL.visible=bl;DK.visible=dk;FB.visible=GM.visible=fb;su.visible=ic&&t>12;su1.visible=ic&&t<9&&t>2;gok.visible=ay.visible=deniz.visible=dis;enk.forEach(e=>e.visible=false);
 for(const o of[hR,hL,olc,mk.g,op.g,kc.g,k1.g,k2.g,k3.g])o.visible=false;
 LA.intensity=LB.intensity=LK.intensity=LE.intensity=fen.intensity=gun.intensity=0;LA.color.set(0xfff0d8);hemi.color.set(0xffffff);hemi.groundColor.set(0x6a6a72);S.fog=null;
 const c=600-t*12.72,cs=clock(c),al=t>1.9?.5+.5*Math.sin(t*7):0;for(const s of[sA,sB,sC,sD,sE])s.t.redraw((t<1.6?'KÖPRÜ':'BATIŞ')+'|'+(t<1.6?'10:00':cs));sF.t.redraw(t<54?'GEMİ|'+clock(Math.max(0,49-t+.99)):'FİLİKA|'+(t<58.05?'10:00':clock(600.9-(t-57.6))));
 if(ic){
  const eg=.035*sm(1.6,2.2,t)*(t<14?1:0)+(t>=14?mix(.035,.2,sm(20.5,24,t)):0)+Math.sin(t*.9)*.012*cl(t-1.6);IC.rotation.z=eg;
  const kar=t>15&&t<29,w=mix(80,86,sm(24,26,t));
  const f=kam(t,yI,IC,-eg*.35,w);titre(t,Math.max(cl(1-(t-1.55)/1.3)*(t>1.55?2.2:0),t>21&&t<21.7?(21.7-t)*1.8:0,t>4.05&&t<4.5?(4.5-t)*3:0));
  hemi.intensity=t<13?mix(.95,.75,al):mix(.7,.13,sm(14.3,15.1,t))*(t>14.3&&t<15.1?(rnd(Math.floor(t*22))>.45?1.6:.3):1);if(t>1.9)hemi.color.set(0xffffff).lerp(new T.Color(0xff7060),al*(t<15?.75:.2));
  const z=IC.worldToLocal(cam.position.clone()).z;
  LA.position.copy(P(IC,.2,z>-4?4.2:2.7,z>-4?2:z>-12?-8:z>-20?-16:-26));LA.intensity=(z>-4?26:t<14.3?9:0)*(t>1.6&&t<2.6?(rnd(Math.floor(t*20))>.5?1:.35):1);
  LK.position.copy(P(IC,0,2.3,z-4));LK.intensity=al*(kar?1.2:8);
  LB.position.copy(P(IC,0,z<-46?6.4:1.9,z<-46?-49:z-3));LB.color.set(0xffeccc);LB.intensity=z<-46?sm(27,28.5,t)*9:0;
  lam2.color.setScalar(t<14.3?1:t<15.1?(rnd(Math.floor(t*22))>.45?1:.1):.06);
  fen.intensity=t<15.55?0:t<15.9?(rnd(Math.floor(t*25))>.4?46:4):46;if(kar)S.fog=new T.Fog(0x05070a,6,26);
  ekr.redraw(Math.floor(t*6));
  // çarpma
  const h=back((t-1.55)/.22);kapali.visible=t<1.55;plaka.forEach((m,i)=>{m.visible=t>=1.55;m.rotation.x=cl(h)*(.9+rnd(i)*.5)*-1});kaya.visible=t>=1.5&&t<9;kaya.position.x=mix(-9,-6.1,cl(h))+Math.sin(t*13)*.03;
  if(t>1.6&&t<6){const a=P(IC,-4.7,1.6,2.6);for(let j=0;j<3;j++)fiskir(a.clone().add(V(0,(j-1)*.7,(j-1)*.6)),V(1,.25+(j-1)*.1,(j-1)*.28).normalize(),t+j*.3,58,mix(1,6,sm(1.6,2.1,t)),1.05,j==1?0xf4fcff:0xb8dfea,.8,j*70)}
  if(t>1.55&&t<2.5)for(let i=0;i<24;i++){const u=(t-1.55)*(.8+rnd(i));puff(...P(IC,-4.8+u*4*rnd(i+2),1.7+(rnd(i+4)-.5)*u*3+u-u*u*2,2.6+(rnd(i+6)-.5)*u*4).toArray(),.05,0xffc060,1-u*.6,1)}
  if(su1.visible){su1.position.y=mix(-.05,.22,sm(2,5.5,t));dalga(su1,su10,t,.025)}
  dusen.rotation.set(0,0,0);dusen.position.set(0,4.6,-.2);if(t>3.7){const u=cl((t-3.7)/.4);dusen.position.set(-.3*u,4.6-u*u*1.35,-.2);dusen.rotation.z=u*u*.62+(t>4.1?Math.sin(t*18)*.04*Math.exp(-(t-4.1)*4):0);if(t<6)fiskir(P(IC,1.1,3.5,-.2),V(.2,-1,.1),t,16,2.4,.4,0xffffff,.5)}
  if(t<9.3){const u=t<1.9?0:t-1.9,zz=.2-u*2.55;if(t<1.9)mk.poz(0,0).yer(1.05,0,-1.5,-2.2);else mk.poz(t*13,1).yer(mix(1.05,.25,cl(u/1.4)),0,mix(-1.5,-3.6,cl(u/1.2))-Math.max(0,u-1.2)*3.4,PI);if(mk.g.position.z<-23)mk.g.visible=false}
  if(t>3&&t<10){const d=sm(6.3,6.7,t);op.poz(0,0).yer(2.05,0,-9.75,mix(PI/2,-.35-.3,d));const ce=Math.sin(t*9)*(1-d);op.kol[1][0].rotation.set(-1.2+ce*.25+d*1.1,0,.1-d*-.5);op.kol[1][1].rotation.x=-.4;op.kol[0][0].rotation.set(-.9*(1-d)-d*(1.9+Math.sin(t*14)*.25),0,-.2-d*.35);op.kol[0][1].rotation.x=-.5-d*.4;op.gov.rotation.x=.12*(1-d);op.agiz.scale.y=d&&t<8.3?.4+1.1*Math.abs(Math.sin(t*15)):.35;kol.rotation.z=.5+ce*.35}
  if(t>9.2&&t<14.4){kc.poz(t*13,1).yer(-.5,0,-14-(t-9.2)*3.1,PI);if(kc.g.position.z<-26)kc.g.visible=false}
  // koridor
  const sv=t<14?mix(.02,.06,sm(12,14,t)):t<20?mix(.06,.4,(t-14)/6):t<26.5?mix(.4,.78,(t-20)/6.5):mix(.78,1.5,(t-26.5)/3);su.position.y=sv;if(su.visible)dalga(su,su0,t,.012+.02*sm(15,21,t));
  if(t>16.8&&t<26)fiskir(P(IC,1.15,1.95,-32),V(-.8,-.1,.35).normalize(),t,22,2.2,.4,0xd8f0f0,.45,30);if(t>14&&t<20.5)fiskir(P(IC,-1.2,1.2,-27.6),V(.9,.1,.2).normalize(),t,22,2,.35,0xd8f0f0,.45,90);
  const pk=cl((t-21)/.18);patK.rotation.y=-back(pk)*(t>21?1.75:0);if(t>21&&t<26)for(let j=0;j<3;j++)fiskir(P(IC,-1.2,.6+j*.55,-35.3),V(1,.12,.12*(j-1)).normalize(),t+j*.21,26,mix(.4,2.9,sm(21,21.3,t)),.65,j%2?0x9cc8c8:0xe4f6f6,.55,j*37);
  let kp=V(0,0,0);kt.forEach((o,i)=>{const a=Math.sin(t*3.1+i*.5)*.09*i*.6+(i>5?Math.sin(t*23)*.12:0);o.position.set(kp.x+Math.sin(a)*.075,kp.y-Math.cos(a)*.075,kp.z);o.rotation.set(0,0,a);kp=kp.add(V(Math.sin(a)*.15,-Math.cos(a)*.15,0))});
  if(t>21.5&&t<26){const e=P(kablo,kp.x,kp.y,kp.z),on=rnd(Math.floor(t*18))>.3?1:.2;LE.color.set(0x9adfff);LE.position.copy(e);LE.intensity=9*on;puff(e.x,e.y,e.z,.7,0x8fd8ff,.8*on,1);puff(e.x,e.y,e.z,.2,0xffffff,on,1);for(let i=0;i<30;i++){const u=(t*2.3+rnd(i))%1,A=rnd(i+3)*6.3,v=rnd(i+8)*1.1;puff(e.x+Math.cos(A)*v*u,e.y+(1.2*rnd(i+5))*u-1.7*u*u,e.z+Math.sin(A)*v*u,.045,i%3?0xaee8ff:0xffffff,1-u,1)}}
  surgu.position.y=t<24.2?2.35:t<26.7?mix(2.35,1.32,(t-24.2)/2.5):mix(1.32,0,cl((t-26.9)/.3));
  // eller
  if(f.v>1.6&&t<27.6&&!(t>9.9&&t<11.9)){if(t>1.4)kos(1,0,1),(()=>{const s=f.f;const q=Math.sin(s);hR.position.y=-.215+q*.065;hR.position.z=-.43-q*.08;hR.rotation.x=.75+q*.3;hL.position.y=-.215-q*.065;hL.position.z=-.43+q*.08;hL.rotation.x=.75-q*.3})()}
  if(t>1.6&&t<3.1){const u=sm(1.6,1.85,t)*(1-sm(2.8,3.1,t));hR.set(.14,mix(-.45,-.12,u),-.4,1.1,.2,.3);hR.curl(.15,.1);hL.set(-.13,mix(-.45,-.09,u),-.38,1.2,-.2,-.3);hL.curl(.15,.1)}
  if(t>10.2&&t<11.8){const u=sm(10.3,10.8,t)*(1-sm(11.2,11.6,t));hR.set(mix(.16,.05,u),mix(-.42,-.09,u),mix(-.3,-.56,u),.25,.1,.2);hR.curl(.12,.1)}
  if(t>17&&t<20.4){const u=back((t-17)/.4)*(1-sm(20,20.4,t));olc.visible=true;olc.position.set(.02,mix(-.45,-.075,u)+Math.sin(f.f)*.008,-.36);olc.rotation.set(-.1,-.08,-.05);oT.redraw(Math.round(sv*100)+'|'+(sv>.3?1:0));hR.set(.06,mix(-.6,-.225,u)+Math.sin(f.f)*.008,-.388,PI/2-.1,0,PI);hR.rotateY(-.3);hR.curl(.06,1.3);hL.visible=false}
  if(t>27.8){const s=Math.floor(t*3.2)%2,q=Math.abs(Math.sin(t*3.2*PI));hR.set(.11,(s?.06:-.12)-(s?q*.1:-q*.1),-.42,.5,.1,-.1);hR.curl(.85,.8);hL.set(-.11,(s?-.12:.06)+(s?q*.1:-q*.1),-.42,.5,-.1,.1);hL.curl(.85,.8)}
 }else if(bl){
  BL.rotation.set(.3+Math.sin(t)*.015,0,.1+.03*Math.sin(t*.8));const f=kam(t,yB,BL,.03*Math.sin(t*1.1),82);
  hemi.intensity=.62;hemi.groundColor.set(0x7a4a3a);LA.color.set(0xffd9a0);LA.position.copy(P(BL,0,4.2,-6));LA.intensity=22*(t>35&&t<35.6?.4:1)*(rnd(Math.floor(t*9))>.12?1:.4);LB.color.set(0xffd9a0);LB.position.copy(P(BL,2,4,-16));LB.intensity=18;LK.position.copy(P(BL,3,3,-19));LK.intensity=al*9;
  const u=cl((t-31.7)/1.95),pz=-18+20*Math.pow(u,1.75);piy.position.set(-.75+Math.sin(u*5)*.25,Math.abs(Math.sin(u*30))*.03,pz);piy.rotation.set(0,u*.7+PI,0);piy.scale.setScalar(1.45);kay.forEach((o,i)=>{const b=cl((t-31.2-i*.13)/(1.9+rnd(i)*.5)),z=-16+i*.55+Math.pow(b,1.7)*(17-i*.4);o.position.set([-3.4,2.9,-2.4,4.3,1.9,-4.6,3.6,-1.9][i]+Math.sin(b*6+i)*.3,i%3?.05+Math.abs(Math.sin(b*14+i))*.25*(b>0&&b<1):0,z);o.rotation.set(i%3?b*(5+i):0,i+b*3,i%3?b*4:0)});
  if(t>33.65)titre(t,cl(1-(t-33.65)/.6)*2.2);if(u>0&&u<1)for(let i=0;i<10;i++)puff(...P(BL,-.75+(rnd(i)-.5)*1.6,.1+rnd(i+3)*.2,pz-1-rnd(i+7)*1.6).toArray(),.5,0xd8c0a0,.2);
  if(t>33.65&&t<35.2){const a=t-33.65;enkaz(0,14,i=>{const A=rnd(i)*3.1,v=1+rnd(i+4)*2.6;const p=P(BL,-.7+Math.cos(A)*v*a,Math.max(.1,.8+v*a-4*a*a),1.7-Math.sin(A)*v*a*.7);return[p.toArray(),a*4,.16]});for(let i=0;i<12;i++)puff(...P(BL,-.7+(rnd(i)-.5)*3,.4+rnd(i+2)*1.4,1.4-rnd(i+4)*1.6).toArray(),.9+a,0xcdb898,.4*cl(1-a/1.5))}
  const d=t-34.95;avz.position.set(0,5.5,-10);avz.rotation.set(-BL.rotation.x+Math.sin(t*2.1)*.16,0,Math.sin(t*1.7)*.1);if(d>0){avz.position.y=Math.max(2.15,5.5-4.9*d*d*1.6);avz.rotation.set(cl(d*1.5)*.35-.2,d<.65?d:.65,.12);if(d>.62){titre(t,cl(1-(d-.62)/.45)*2);const a=d-.62;for(let i=0;i<46;i++){const A=rnd(i)*6.3,v=1+rnd(i+4)*4;puff(...P(BL,Math.cos(A)*v*a,Math.max(.05,.4+(1+rnd(i+6)*3)*a-4.9*a*a),-10+Math.sin(A)*v*a).toArray(),.09,i%2?0xfff2c8:0xffffff,cl(1.4-a),1)}}}
  if(t>30.2)if(f.v>1.6||t>35.6)(kos(1,0,1),(()=>{const q=Math.sin(f.f);hR.position.y=-.215+q*.065;hR.rotation.x=.75+q*.3;hL.position.y=-.215-q*.065;hL.rotation.x=.75-q*.3})());
  if(t>31.9&&t<33.5){const u=sm(31.9,32.2,t)*(1-sm(33.2,33.5,t));hR.set(.14,mix(-.45,-.13,u),-.42,1.15,.2,.3);hR.curl(.12,.1);hL.set(-.14,mix(-.45,-.15,u),-.42,1.15,-.2,-.3);hL.curl(.12,.1)}
 }else if(dk){
  DK.rotation.set(.13,0,-.09-.02*Math.sin(t));const f=kam(t,yD,DK,.03*Math.sin(t*1.2),82);
  hemi.intensity=.5;hemi.color.set(0x9aa4e0);hemi.groundColor.set(0x4a2f42);gun.intensity=1.1;gun.position.set(cam.position.x+20,cam.position.y+30,cam.position.z-10);gun.target.position.copy(cam.position);const cz=yD(t)[2];LA.color.set(0xffd9a0);LA.position.copy(P(DK,-.5,3,cz-3.5));LA.intensity=9;LB.color.set(0xffd9a0);LB.position.copy(P(DK,1,3.1,-19));LB.intensity=10;LK.position.copy(P(DK,1.5,3,cz-8));LK.intensity=al*7;S.fog=new T.Fog(0x2a1d38,30,170);
  gok.position.copy(cam.position);ay.position.copy(cam.position).add(V(90,80,-240));deniz.position.set(cam.position.x,120-7.5,cam.position.z);
  const b=t-39.3,ba=b<0?Math.sin(t*9)*.012*sm(38.3,39.3,t):Math.min(1.6,.5*b*b*1.5+.05*b);baca.rotation.set(0,0,-ba);const ye=t-40.6;if(ye>0)titre(t,cl(1-ye/.8)*2.6);if(b>-1&&b<3.5)for(let i=0;i<22;i++){const p=P(baca,(rnd(i)-.5)*3,10+rnd(i+5)*3,(rnd(i+3)-.5)*3);puff(p.x,p.y+rnd(i)*2,p.z,2+rnd(i+1)*1.6,i%3?0x35303a:0xff8a3a,i%3?.4:.25,i%3==0)}
  if(ye>0&&ye<2.2){for(let i=0;i<20;i++)puff(...P(DK,(rnd(i)-.4)*7,.4+rnd(i+3)*2*ye,-28+(rnd(i+7)-.5)*3).toArray(),1.2+ye*1.6,0x8a7a74,.4*(1-ye/2.2));enkaz(0,16,i=>{const v=2+rnd(i)*4,A=rnd(i+2)*6.3;return[P(DK,1+Math.cos(A)*v*ye,Math.max(.1,.8+v*ye-4.9*ye*ye),-27+Math.sin(A)*v*ye).toArray(),ye*5,.35]})}
  const iy=-.15-2.9*sm(41.3,44.6,t);f1.position.set(5.1,iy,-20);f1.rotation.y=PI/2;f1.rotation.x=0;f1.rotation.z=Math.sin(t*2)*.03;halat.forEach((h,i)=>{const z=i?-22.4:-17.6,l=3.9-iy-.6;h.scale.y=l;h.position.set(5.1,3.9-l/2,z)});
  if(t<42.6)k1.poz(t*13,1).yer(mix(1.8,3.3,sm(40.5,42.2,t)),0,-7-(t-37.6)*2.75,PI-.2*sm(40.5,42,t)),t>42&&(k1.g.visible=false);if(t<41)k2.poz(t*13+2,1).yer(mix(.5,3.4,sm(39.4,41,t)),0,-10-(t-37.6)*2.7,PI);
  if(t>40.2&&t<43.6){const u=t-40.2,j=cl((u-2.2)/.75);k3.poz(t*14,1).yer(mix(mix(.2,2.3,cl(u/2.2)),5,j),Math.sin(j*PI)*.7-j*1.3,mix(-9.2-u*4.4,-20,j),PI-.35);if(j>=1)k3.g.visible=false}
  if(t<43.4){kos(1,0,1);const q=Math.sin(f.f);hR.position.y=-.215+q*.065;hR.rotation.x=.75+q*.3;hL.position.y=-.215-q*.065;hL.rotation.x=.75-q*.3}else{const u=sm(43.4,43.8,t);hR.set(.2,-.2+u*.12,-.42,1,.2,.2);hR.curl(.15,.1);hL.set(-.2,-.2+u*.14,-.42,1,-.2,-.2);hL.curl(.15,.1)}
  fovAyar(t);
 }else{
  const by=dY(0,0,t);FB.position.set(0,by*.6+.05,0);FB.rotation.set(Math.sin(t*1.1)*.035,0,Math.sin(t*.9)*.04);deniz.position.set(0,-.12,0);
  const zoom=sm(47.2,48,t)*(1-sm(52.4,53,t));kam(t,yF,FB,0,mix(78,46,zoom));if(t<45.6)titre(t,(45.6-t)*2);
  hemi.intensity=.72;hemi.color.set(0xa4aee8);hemi.groundColor.set(0x5a3a4a);gun.intensity=1.2;gun.position.set(30,40,10);gun.target.position.set(0,0,0);LA.color.set(0xffd2a0);LA.position.set(-.6,2.7,.2);LA.intensity=3.4;S.fog=new T.Fog(0x2a1d38,60,260);gok.position.set(0,0,0);ay.position.set(110,70,-250);
  if(t>57.4){LK.position.set(-1.7,1.7,0);LK.intensity=3+3*al}
  // gemi batıyor
  const eg=mix(.14,.95,Math.pow(cl((t-47.5)/5),1.6)),bt=Math.pow(cl((t-49)/3.8),1.7);gmk.rotation.z=eg;gmk.position.set(0,mix(4.2,-30,bt),0);const son=t<50.3?1:t<50.9?(rnd(Math.floor(t*16))>.5?1:.1):.04;pen.color.set(0xffd98a).multiplyScalar(son);
  const e=t-49;if(e>0){const m=P(gmk,1,14,2),o=Math.exp(-e*1.5);LE.color.set(0xff8a3a);LE.position.set(m.x,m.y+3,m.z+14);LE.intensity=2600*o*(e<.08?.5:1);LE.distance=0;titre(t,cl(1-(e-.15)/.9)*(e>.15?1.4:0));if(e<3.4)for(let i=0;i<60;i++){const A=rnd(i)*6.3,v=3+rnd(i+20)*10,k=1-Math.exp(-e*2.4);puff(m.x+Math.cos(A)*v*k,m.y+Math.sin(A)*v*k*.8+k*4+e*2*rnd(i+4),m.z+6+rnd(i)*4,3+k*6,e<.9?[0xffe8a0,0xff9a30,0xf04a18,0x5a3a34][i%4]:[0xd05a20,0x3a3036,0x2a2630,0x4a3a3a][i%4],.85*cl(1.25-e/2.8),e<.9&&i%4<2)}enkaz(0,26,i=>{const A=rnd(i)*3.1,v=8+rnd(i+4)*16;const y=m.y+Math.sin(A)*v*e-4.9*e*e;return y>-1&&[[m.x+Math.cos(A)*v*e,y,m.z+4],e*3,1.1]})}else{LE.distance=30}
  if(t>49.5&&t<54)for(let i=0;i<40;i++){const u=(t*.6+rnd(i))%1;puff((rnd(i+2)-.5)*42*mix(1,.5,bt),u*4,-73+rnd(i+5)*3,3+u*5,0xb8c8dc,.35*(1-u)*sm(49.5,51,t)*(1-sm(52.5,54,t)))}
  if(t<45.5)for(let i=0;i<30;i++){const a=t-44.8,A=rnd(i)*6.3;puff(Math.cos(A)*(1.3+a*2),.2+3*a*rnd(i+3)-4*a*a,Math.sin(A)*(1.3+a*2),.4,0xd8eaf4,.7*(1-a/.7))}
  yolcu.forEach((p,i)=>{const h=sm(53,53.6,t)*(1-sm(55,55.4,t));p.bas.rotation.set(Math.sin(t*1.3+i)*.04,Math.sin(t*.7+i*2)*.12*(1-h),0);p.gov.rotation.x=.05+Math.sin(t*2+i)*.015});
  const ds=mix(.02,.11,cl((t-53)/6));suF.scale.setScalar(mix(.12,1,sm(52,60,t)));suF.scale.z=1;suF.scale.y*=.62;
  for(let i=0;i<22;i++){const u=(t*1.6+rnd(i))%1,A=rnd(i+4)*6.3;const p=P(FB,.42+Math.cos(A)*u*.13,.06+1.5*u*.55-1.6*u*u*.5,-.42+Math.sin(A)*u*.13);puff(p.x,p.y,p.z,.06+u*.05,0xd4f0f6,.75*(1-u*.6))}
  if(t>55.3&&t<57.5){const u=back((t-55.3)/.4)*(1-sm(57.1,57.5,t));olc.visible=true;olc.position.set(-.045,mix(-.45,-.07,u),-.36);olc.rotation.set(-.1,.1,.05);oT.redraw(Math.round(mix(3,9,(t-55.3)/2.2))+'|1');hL.set(-.085,mix(-.6,-.22,u),-.388,PI/2-.1,0,PI);hL.rotateY(.3);hL.curl(.06,1.3)}
  if(t>58&&t<60){const u=sm(58,58.3,t);hR.set(.17,mix(-.5,-.31,u),-.42,1,.25,.3);hR.curl(.15,.1);hL.set(-.17,mix(-.5,-.3,u),-.42,1,-.25,-.3);hL.curl(.15,.1)}
 }
 if(dis){const p=deniz.geometry.attributes.position;const ox=deniz.position.x,oz=deniz.position.z;for(let i=0;i<p.count;i++){const x=dz0[i*3],z=dz0[i*3+2];p.setY(i,(dk?2.2:1)*dY(x+ox,z+oz,t))}p.needsUpdate=true;deniz.geometry.computeVertexNormals()}
}
function fovAyar(){}
window.kare=t=>{sahne(t);R.render(S,cam);g2.globalAlpha=1;g2.drawImage(R.domElement,0,0,W,H);
 vinyet(t>15&&t<29?.8:.5);if(t>1.9&&t<44.8)kaplama('#ff1808',(.5+.5*Math.sin(t*7))*(t>15&&t<37.6?.05:.09));
 kaplama('#fff',cl(1-(t-1.52)/.16)*(t>1.52?.6:0));kaplama('#000',Math.max(sm(29.35,29.68,t)*(1-sm(29.72,30.05,t)),sm(37.5,37.6,t)*(1-sm(37.6,37.8,t))*.6,sm(44.7,44.85,t)*(1-sm(44.88,45.15,t))));kaplama('#ffe8c0',t>49&&t<49.5?(49.5-t)*1.3:0);kaplama('#000',1-sm(0,.25,t));
 if(t>=59.93){kaplama('#000',1)}else yazi(metin,t);return cikti()};
