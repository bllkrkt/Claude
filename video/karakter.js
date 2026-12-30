// Kemikli karakterler: gerçek eller (el.json) ve insanlar (*.glb). Her şey verilen t'ye bağlı, oynatma durumu yok.
import {T,S,cam,PI,cl,sm,mix,rnd,V,M,G,add,sph} from './ortak.js';
import {GLTFLoader} from 'a/loaders/GLTFLoader.js';
import {toCreasedNormals} from 'a/utils/BufferGeometryUtils.js';
import {clone} from 'a/utils/SkeletonUtils.js';
const Q=()=>new T.Quaternion(),yol=new URL('karakter/',import.meta.url).href;
const qMin=(a,b)=>Q().setFromUnitVectors(a.clone().normalize(),b.clone().normalize());
const taban=(x,y,z)=>Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
// iki kemikli uzuv: dirsek/diz noktası
const dirsek=(s,h,a,b,kutup)=>{const d=h.clone().sub(s),L=Math.min(d.length(),(a+b)*.999);d.normalize();const x=(a*a-b*b+L*L)/(2*L),y=Math.sqrt(Math.max(0,a*a-x*x)),k=kutup.clone().addScaledVector(d,-kutup.dot(d)).normalize();return s.clone().addScaledVector(d,x).addScaledVector(k,y)};
const wait=(l,u)=>new Promise((o,e)=>l.load(yol+u,o,0,e));
// ---------------------------------------------------------------- birinci şahıs kollar
export const kollar=async(renk=0x27406a,manset=0xe9ebee)=>{
 const D=await(await fetch(yol+'el.json')).json(),bin=(s,A)=>{const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));return new A(b.buffer)};
 const tl=new T.TextureLoader(),[tx,nx]=await Promise.all([wait(tl,'el.jpg'),wait(tl,'el-n.jpg')]);for(const t of[tx,nx]){t.flipY=false;t.anisotropy=8}tx.colorSpace=T.SRGBColorSpace;
 const NB=24,p=bin(D.p,Float32Array),n=bin(D.n,Float32Array),uv=bin(D.uv,Float32Array),ix=bin(D.i,Uint16Array),jj=bin(D.j,Uint8Array),ww=bin(D.w,Float32Array),rf=bin(D.ref,Float32Array),kem=D.kemik.length/2;
 const rp=i=>V(rf[i*7],rf[i*7+1],rf[i*7+2]),rq=i=>new T.Quaternion(rf[i*7+3],rf[i*7+4],rf[i*7+5],rf[i*7+6]).normalize();
 const kok=G(cam),bones=D.kemik.map((k,i)=>{const b=new T.Bone();b.position.copy(rp(i));b.quaternion.copy(rq(i));kok.add(b);return b});
 const inv=bones.map((b,i)=>new T.Matrix4().compose(rp(i),rq(i),V(1,1,1)).invert());
 const mk=(P,N,UV,J,W,I,m)=>{const g=new T.BufferGeometry();for(const[a,v,s]of[['position',P,3],['normal',N,3],['uv',UV,2],['skinWeight',W,4]])g.setAttribute(a,new T.BufferAttribute(new Float32Array(v),s));g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(J),4));g.setIndex(I);const o=new T.SkinnedMesh(g,m);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;kok.add(o);o.bind(new T.Skeleton(bones,inv),new T.Matrix4());return o};
 // kol boyunca konum: 0 dirsek, 1 bilek (el >1, üst kol <0)
 const nv=p.length/3,U=new Float32Array(nv);for(let i=0;i<nv;i++){let b=0,w=-1;for(let k=0;k<4;k++)if(ww[i*4+k]>w){w=ww[i*4+k];b=jj[i*4+k]}const s=b>=kem?kem:0,l=b-s,e=rp(s+2),h=rp(s+4),d=h.clone().sub(e),q=V(p[i*3],p[i*3+1],p[i*3+2]).sub(e).dot(d)/d.lengthSq();U[i]=l<2?Math.min(q,-.01):l<4?q:Math.max(q,.9)}
 const deri=new T.MeshStandardMaterial({map:tx,normalMap:nx,roughness:.62,color:0xffe9da});deri.normalScale.set(1.1,1.1);
 const I0=[];for(let i=0;i<ix.length;i+=3)if(Math.max(U[ix[i]],U[ix[i+1]],U[ix[i+2]])>.74)I0.push(ix[i],ix[i+1],ix[i+2]);mk(p,n,uv,jj,ww,I0,deri);
 const kat=(u0,u1,kal,kir,m)=>{const P=p.slice(),I=[];for(let i=0;i<nv;i++){const u=U[i],w=kir*(Math.sin(u*37+p[i*3]*60)+.6*Math.sin(u*71+p[i*3+1]*110)),k=kal+w+sm(u1-.2,u1,u)*.004;for(let a=0;a<3;a++)P[i*3+a]+=n[i*3+a]*k}for(let i=0;i<ix.length;i+=3){const a=[ix[i],ix[i+1],ix[i+2]];if(a.every(v=>U[v]>u0&&U[v]<u1))I.push(...a)}const o=mk(P,n,uv,jj,ww,I,m);o.geometry.computeVertexNormals();const N=o.geometry.attributes.normal,H=new Map();for(let i=0;i<nv;i++){const k=[0,1,2].map(a=>p[i*3+a].toFixed(4)).join();(H.get(k)||H.set(k,[]).get(k)).push(i)}for(const l of H.values())if(l.length>1){const s=V(0,0,0);l.forEach(i=>s.add(V(N.getX(i),N.getY(i),N.getZ(i))));s.normalize();l.forEach(i=>N.setXYZ(i,s.x,s.y,s.z))}return o};
 kat(-9,.84,.0135,.0016,new T.MeshStandardMaterial({color:renk,roughness:.92,side:T.DoubleSide}));kat(.55,.95,.0085,.0006,new T.MeshStandardMaterial({color:manset,roughness:.85,side:T.DoubleSide}));
 // referans çerçeveler
 const X=V(1,0,0),Y=V(0,1,0);const par=[-1,0,1,2,3,4,4,4,4, 5,9,10,6,12,13,7,15,16,8,18,19,5,21,22];
 const taraf=[0,1].map(s=>{const o=s*kem,yan=s?-1:1,q=[...Array(kem).keys()].map(i=>rq(o+i)),c=[...Array(kem).keys()].map(i=>rp(o+i)),hq=q[4],hi=hq.clone().invert();
  const f=c[12].clone().sub(c[4]).normalize(),a=c[18].clone().sub(c[9]).normalize().multiplyScalar(yan),z=f.clone().negate(),y=z.clone().cross(a).normalize(),x=y.clone().cross(z).normalize();const C=taban(x,y,z).invert().multiply(hq); // q_el = q_eski * C
  const off=[0,1,2,3].map(i=>{const d=(i<2?c[2].clone().sub(c[0]):c[4].clone().sub(c[2])).normalize(),yh=Y.clone().applyQuaternion(hq),tam=qMin(yh,d).multiply(hq);return tam.invert().multiply(q[i])});
  const kut=dirsekKutup(c[0],c[2],c[4]),cer=(d,k)=>{const zz=k.clone().addScaledVector(d,-k.dot(d)).normalize();return taban(d.clone().cross(zz).normalize(),d.clone(),zz)};const off2=[0,1,2,3].map(i=>cer((i<2?c[2].clone().sub(c[0]):c[4].clone().sub(c[2])).normalize(),kut).invert().multiply(q[i]));
  const lp=[],lq=[];for(let i=5;i<kem;i++){const pr=par[i],pi=q[pr].clone().invert();lp[i]=c[i].clone().sub(c[pr]).applyQuaternion(pi);lq[i]=pi.clone().multiply(q[i])}
  return{o,yan,C,off,off2,cer,c,q,lp,lq,La:c[2].distanceTo(c[0]),Lb:c[4].distanceTo(c[2])}});
 function dirsekKutup(s,e,h){const d=h.clone().sub(s).normalize(),k=e.clone().sub(s);return k.addScaledVector(d,-k.dot(d)).normalize()}
 // klipten duruş: {p,q,f[]}
 const kl={};for(const k in D.klip){const c=D.klip[k];kl[k]={T:c.T,n:c.n,v:bin(c.v,Int16Array)}}
 const kare=(ad,t)=>{const c=kl[ad],u=((t/c.T)%1+1)%1*(c.n-1),i=Math.floor(u),k=u-i;return taraf.map(a=>{const al=(b,fr)=>{const j=(fr*kem*2+a.o+b)*7;return[V(c.v[j],c.v[j+1],c.v[j+2]).divideScalar(16000),new T.Quaternion(c.v[j+3],c.v[j+4],c.v[j+5],c.v[j+6]).normalize()]};const w=[];for(let b=4;b<kem;b++){const[p0,q0]=al(b,i),[p1,q1]=al(b,Math.min(i+1,c.n-1));w[b]=[p0.lerp(p1,k),q0.slerp(q1,k)]}const f=[];for(let b=5;b<kem;b++)f.push(w[par[b]][1].clone().invert().multiply(w[b][1]));return{p:w[4][0],q:w[4][1],f}})};
 // parmaklar üç gerçek duruş arasında gezer: açık el, rahat el, yumruk
 const acik=kare('Inspect',2),rahat=kare('Idle',1),yum=kare('Sprint_Type_2',.2);
 const elF=(s,[a,th=.3,ix=a])=>acik[s].f.map((q,i)=>{const b=i+5,fi=(b-9)/3|0,v=b<9?a:b>=21?th:(fi?a:ix)+(a>.05&&a<.7?(fi-1.5)*.05:0);return v<.45?q.clone().slerp(rahat[s].f[i],cl(v/.45)):rahat[s].f[i].clone().slerp(yum[s].f[i],cl((v-.45)/.55))});
 const E=new T.Euler();
 const coz=(sp,s)=>{const a=taraf[s];if(!sp)sp={p:[.2,-.62,-.22],r:[.9,0,0],c:[.4,.4]};if(sp.k){const o=kare(sp.k,sp.u)[s];if(sp.d)o.p.add(V(sp.d[0]*a.yan,sp.d[1],sp.d[2]));return o}
  const ay=sp.ham?1:a.yan,q=Q().setFromEuler(E.set(sp.r[0],sp.r[1]*a.yan,sp.r[2]*a.yan));return{p:V(sp.p[0]*ay,sp.p[1],sp.p[2]),q:q.multiply(a.C),f:elF(s,sp.c||[.2])}};
 const yaz=(d,s)=>{const a=taraf[s],B=i=>bones[a.o+i],om=a.c[0].clone().add(V(a.yan*.0,-.05,.05));let L=d.p.distanceTo(om);const mx=(a.La+a.Lb)*.985;if(L>mx){const c=1-mx/L;om.add(d.p.clone().sub(om).multiplyScalar(c*1.05));om.y-=.32*c;L=d.p.distanceTo(om);if(L>mx)om.add(d.p.clone().sub(om).multiplyScalar(1-mx/L))}
  const kt=V(a.yan*.55,-1,.25),e=dirsek(om,d.p,a.La,a.Lb,kt),d1=e.clone().sub(om).normalize(),d2=d.p.clone().sub(e).normalize(),yh=Y.clone().applyQuaternion(d.q),kk=dirsekKutup(om,e,d.p);
  const tam=i=>qMin(yh,d2).multiply(d.q).multiply(a.off[i]),duz=(i,dd)=>a.cer(dd,kk).multiply(a.off2[i]);
  B(0).position.copy(om);B(0).quaternion.copy(duz(0,d1));B(1).position.copy(om).lerp(e,.5);B(1).quaternion.copy(duz(1,d1));
  B(2).position.copy(e);B(2).quaternion.copy(duz(2,d2).slerp(tam(2),.35));B(3).position.copy(e).lerp(d.p,.5);B(3).quaternion.copy(duz(3,d2).slerp(tam(3),.8));
  B(4).position.copy(d.p);B(4).quaternion.copy(d.q);for(let i=5;i<kem;i++){const pr=B(par[i]);B(i).quaternion.copy(pr.quaternion).multiply(d.f[i-5]);B(i).position.copy(a.lp[i]).applyQuaternion(pr.quaternion).add(pr.position)}};
 const top=(L,w)=>{const o={p:V(0,0,0),q:Q().set(0,0,0,0),f:L[0].f.map(()=>Q().set(0,0,0,0))},ek=(d,q,w)=>{const g=d.dot(q)<0?-w:w;d.set(d.x+q.x*g,d.y+q.y*g,d.z+q.z*g,d.w+q.w*g)};L.forEach((l,i)=>{o.p.addScaledVector(l.p,w[i]);ek(o.q,l.q,w[i]);l.f.forEach((q,k)=>ek(o.f[k],q,w[i]))});o.q.normalize();o.f.forEach(q=>q.normalize());return o};
 // fn(t) → [sağ, sol] tarif; geçişler zamanda yumuşatılır, bilek ve parmaklar biraz geriden gelir
 return{kok,kare,ciz(fn,t,gen=.09){const ku=[-1,-.5,0,.5,1],w=[.1,.23,.34,.23,.1];const N=ku.map(k=>fn(t+k*gen).map(coz)),G2=ku.map(k=>fn(t+k*gen-.035).map(coz)),P2=ku.map(k=>fn(t+k*gen-.06).map(coz));for(const s of[0,1]){const a=top(N.map(n=>n[s]),w),b=top(G2.map(n=>n[s]),w),c=top(P2.map(n=>n[s]),w);yaz({p:a.p,q:b.q,f:c.f},s)}}}};
// ---------------------------------------------------------------- insanlar
const KAYIT={};export const insanYukle=async(...ad)=>{const L=new GLTFLoader();await Promise.all(ad.map(async a=>{const g=await wait(L,a+'.glb');g.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.geometry=toCreasedNormals(o.geometry,/Skin/.test(o.material.name)?1.25:.75)}});KAYIT[a]=g}))};
const dW=V(0,0,0),dQ=Q();
export const kisi=(p,ad,{renk={},boy=1,ton=0}={})=>{const K=KAYIT[ad],g=G(p),m=clone(K.scene);g.add(m);m.scale.setScalar(boy);const kb={};m.traverse(o=>{if(o.isBone)kb[o.name.replace('.','')]=o;if(o.isMesh){if(/Pistol|Sword|Gun/i.test(o.name)||/Pistol|Sword|Gun/i.test(o.parent.name))o.visible=false;const c=o.material.name;o.material=o.material.clone();o.material.metalness=0;o.material.roughness=/Skin/.test(c)?.62:.85;o.material.envMapIntensity=.8;if(c in renk)o.material.color.set(renk[c]);else if(ton&&!/Skin|Eye|White|Hair|Brown$|Earr/.test(c))o.material.color.offsetHSL(ton,.05,.04*Math.sin(ton*40));else if(/Skin/.test(c)&&renk.Skin&&c=='Skin_Darker')o.material.color.set(renk.Skin).multiplyScalar(.85)}});
 const mx=new T.AnimationMixer(m),ac={};for(const c of K.animations){const a=mx.clipAction(c);a.play();a.enabled=true;a.setEffectiveWeight(0);ac[c.name]=a}
 // karıştırıcı değişmeyen kemiği yeniden yazmaz: elle bükülen kemikler her karede son temiz hâle döndürülür, yoksa duruşlar birikir
 const temiz=Object.values(kb).map(b=>[b,b.position.clone(),b.quaternion.clone(),b.scale.clone()]);
 const wp=b=>{b.updateWorldMatrix(true,false);return V(0,0,0).setFromMatrixPosition(b.matrixWorld)},wq=b=>{b.updateWorldMatrix(true,false);return b.getWorldQuaternion(Q())};
 const setQ=(b,q)=>{b.quaternion.copy(wq(b.parent).invert().multiply(q));b.updateMatrixWorld(true)},don=(b,k,h)=>{const o=wp(b);setQ(b,qMin(wp(k).sub(o),h.clone().sub(o)).multiply(wq(b)))};
 const dunya=(x,y,z)=>{g.updateWorldMatrix(true,false);return g.localToWorld(V(x,y,z))},yonD=(x,y,z)=>V(x,y,z).applyQuaternion(g.getWorldQuaternion(Q()));
 const uz=(A,B,C,h,k)=>{const s=wp(A),e=wp(B),c=wp(C),a=s.distanceTo(e),b=e.distanceTo(c),d=dirsek(s,h,a,b,k);don(A,B,d);don(B,C,h)};
 // el ve ayak çerçeveleri dinlenme duruşundan
 g.updateMatrixWorld(true);const ek={};for(const[s,x]of[['L',1],['R',-1]]){const w=kb['Wrist'+s],o=wp(w),f=wp(kb['Middle1'+s]).sub(o).normalize(),a=wp(kb['Pinky1'+s]).sub(wp(kb['Index1'+s])).normalize().multiplyScalar(-x),z=f.clone().negate(),y=z.clone().cross(a).normalize(),xx=y.clone().cross(z);ek[s]=taban(xx,y,z).invert().multiply(wq(w))}
 const kafa=kb.Head,yuz=G(kafa);{const o=dunya(0,0,0);yuz.position.set(0,0,0)}
 const ag=sph(yuz,M(0x4a1416,.7),0,.029,.114,.016,1.25,.5,.45,16);sph(ag,M(0xf4efe8,.5),0,.0105,.006,.0085,1.1,.35,.6,10);
 const goz=[-1,1].map(x=>{const e=G(yuz,x*.0455,.105,.1035);sph(e,M(0xfbfaf6,.35),0,0,0,.0185,1,1.05,.86,16);const b=sph(e,M(0x1a100a,.25),0,0,.0145,.0082,1,1,.35,12);return{e,b}});
 const o={g,kb,ag,yuz,wp:s=>wp(kb[s]),
  yer(x,y,z,ry=0){g.visible=true;g.position.set(x,y,z);g.rotation.set(0,ry,0);return o},
  // oyna([ad,t,ağırlık],…): hareket kayıtlarını karıştırır
  oyna(...L){for(const k in ac)ac[k].setEffectiveWeight(0);for(const[k,t,w=1]of L){const a=ac[k],D=a.getClip().duration;a.setEffectiveWeight(w);a.time=((t%D)+D)%D}for(const[b,p,q,c]of temiz){b.position.copy(p);b.quaternion.copy(q);b.scale.copy(c)}mx.update(0);for(const[b,p,q,c]of temiz){p.copy(b.position);q.copy(b.quaternion);c.copy(b.scale)}g.updateMatrixWorld(true);return o},
  don(b,x,y,z){const q=wq(kb[b]),G0=g.getWorldQuaternion(Q()),r=Q().setFromEuler(new T.Euler(x,y,z,'YXZ'));setQ(kb[b],G0.clone().multiply(r).multiply(G0.clone().invert()).multiply(q));return o},
  // el hedefi (kişinin kendi uzayında); parmak yönü f, el sırtı yönü y verilirse bilek de döner
  el(s,h,{kutup,f,y,k=1}={}){const x=s=='L'?1:-1,W=kb['Wrist'+s];let t=dunya(...h);if(k<1)t=wp(W).lerp(t,k);const q0=wq(W);uz(kb['UpperArm'+s],kb['LowerArm'+s],W,t,yonD(...(kutup||[x*.6,-1,-.3])));if(f){const z=yonD(...f).normalize().negate(),yy=yonD(...y),xx=yy.clone().cross(z).normalize();setQ(W,q0.clone().slerp(taban(xx,z.clone().cross(xx),z).multiply(ek[s]),k))}return o},
  omuz(s,x,z){const b=kb['Shoulder'+s],q=wq(b),G0=g.getWorldQuaternion(Q()),r=Q().setFromEuler(new T.Euler(x,0,z));setQ(b,G0.clone().multiply(r).multiply(G0.clone().invert()).multiply(q));return o},
  parmak(s,a,th=a){const n=['Index','Middle','Ring','Pinky'];n.forEach((f,i)=>{for(let j=1;j<4;j++){const b=kb[f+(j+(j<1?1:0))+s];if(b)b.quaternion.slerp(Q().setFromAxisAngle(V(1,0,0),(j==1?1.1:1.4)*a),.9)}});return o},
  ayak(s,h,{kutup=[0,.3,1],uc=[0,0,1]}={}){const F=kb['Foot'+s],t=dunya(...h);const f0=wq(F);uz(kb['UpperLeg'+s],kb['LowerLeg'+s],{updateWorldMatrix(){const b=kb['LowerLeg'+s];b.updateWorldMatrix(true,false);this.matrixWorld=new T.Matrix4().makeTranslation(...V(0,bald,0).applyMatrix4(b.matrixWorld).toArray())},matrixWorld:0},t,yonD(...kutup));const pr=F.parent;pr.updateWorldMatrix(true,false);F.position.copy(pr.worldToLocal(t.clone()));const z=yonD(...uc).normalize(),yy=yonD(0,1,0),xx=yy.clone().cross(z).normalize();setQ(F,taban(xx,z.clone().cross(xx),z).multiply(ayakC));return o},
  // oturma: kalça yüksekliği h, ayaklar yerde
  otur(h=.52,{ileri=.42,ac=.12,don=0}={}){const B=kb.Body;B.updateWorldMatrix(true,false);const c=dunya(0,h,0);B.position.copy(B.parent.worldToLocal(c));B.updateMatrixWorld(true);setQ(B,g.getWorldQuaternion(Q()).multiply(Q().setFromEuler(new T.Euler(0,don,0))));o.ayak('L',[ac,.1,ileri]);o.ayak('R',[-ac,.1,ileri]);return o},
  // bakış (-1..1) ve göz açıklığı
  goz(x,y,k=1){for(const{e,b}of goz){b.position.set(x*.008,y*.007,.0145-.002*(x*x+y*y));e.scale.y=Math.max(.06,k)}return o},
  kirp(t,i=0){const u=(t*.37+rnd(i))%1;return u>.955?Math.abs(u-.9775)/.0225:1},
  agiz(k){ag.scale.set(1.3-.3*k,.2+1.45*k,.45);return o}};
 const bald=ad[0]=='k'?.42:.4;const ayakC=(()=>{const F=kb.FootL,q=wq(F);return Q().setFromEuler(new T.Euler(PI/2,0,0))})();
 return o};
