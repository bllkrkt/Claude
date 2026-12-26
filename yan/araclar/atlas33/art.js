// Efsane Yolu — original articulated character artwork. Local origin at feet.
let g,mask='',part='',ink='#17132e';
const white='#fff4d5',gold='#ffbd49',steel='#addef4',red='#ec3850',night='#25234c',aqua='#54ffe6';
const {cos,sin,PI,abs}=Math;
function tone(c,k){
 const n=parseInt(c.slice(1),16);
 return 'rgb('+[16,8,0].map(i=>Math.round(((n>>i)&255)*(1-abs(k))+(k>0?255:0)*abs(k))).join(',')+')'
}
function group(x,y,r,draw,sx=1,sy=1){g.save();g.translate(x,y);g.rotate(r);g.scale(sx,sy);draw();g.restore()}
function color(c){return !mask?c:part===mask&&c!==ink?'#ebebeb':'#000000'}
function fill(p,c,w=3){
 if(w){g.strokeStyle=color(ink);g.lineWidth=w*1.7;g.stroke(p)}
 g.fillStyle=color(c);g.fill(p)
}
function path(d,c,w){fill(new Path2D(d),c,w)}
function line(d,c,w=3){g.strokeStyle=color(c);g.lineWidth=w;g.stroke(new Path2D(d))}
function oval(x,y,a,b,c,w=3,r=0){
 const p=new Path2D();p.ellipse(x,y,a,b,r,0,7);
 if(!mask&&w&&c!==ink){
 let l=g.createLinearGradient(x,y-b,x,y+b);
 l.addColorStop(0,tone(c,.32));l.addColorStop(.32,c);l.addColorStop(.72,c);l.addColorStop(.73,tone(c,-.26));l.addColorStop(1,tone(c,-.43));c=l}
 fill(p,c,w)
}
function jewel(x,y,s,c){group(x,y,0,()=>{path('M0 -10L7 0 0 10 -7 0Z',c,2);path('M0 -9V0H-6Z',white,0);path('M0 9V0H6Z',night,0)},s,s)}
function limb(x,y,u,v,c,w){let d='M'+x+' '+y+'L'+u+' '+v;line(d,ink,w+5);line(d,c,w)}
function eye(x,y,s,c,angry=true){
 group(x,y,angry?-.23:0,()=>{oval(0,0,5,7,c,2);oval(1,1,2.3,4,ink,0);oval(2,-2,1.7,1.7,'#ffffff',0)},s,s)
}
function star(x,y,s,c){group(x,y,0,()=>path('M0 -10L3 -3 10 0 3 3 0 10 -3 3 -10 0 -3 -3Z',c,1.4),s,s)}
function horn(x,y,s,c,r=0){group(x,y,r,()=>{path('M-5 0Q-9 -10 -17 -23Q-3 -18 6 -3Z',c,2);line('M-11 -16L1 -5',white,1.5)},s,abs(s))}
function weapon(k,t,q){
 const edge=[steel,'#72fdd8','#ffc349','#ff638f'][t],blade=[white,'#caffff','#fff4bf','#fff2ff'][t];
 if(k==='arc'){
  line('M-2 -31Q24 -4 -1 33',ink,10);line('M-2 -31Q24 -4 -1 33',edge,6);
  line('M-2 -31L'+(-6-q*24)+' 0L-1 33',white,1.6);
  limb(-9-q*24,0,32-q*20,0,'#cc8143',2);
  group(31-q*20,0,0,()=>path('M-4 -5L8 0 -4 5Z',edge,1.5))
 }else if(k==='mag'||k==='sage'||k==='cadi'){
  limb(0,23,0,-43,'#874637',6);oval(0,-40,12,12,gold,2);oval(0,-41,9,10,t?edge:'#9055ff',2);
  jewel(0,-42,1,aqua);horn(-9,-39,.55,gold);horn(9,-39,-.55,gold)
 }else{
  let len=(k==='asn'?27:43)+t*3;
  group(0,0,0,()=>{path('M-6 -9L-7 -37 0 -51 8 -37 6 -9Z',edge,2.6);path('M0 -49L6 -36 4 -11 0 -11Z',blade,0);
  line('M-3 -30V-14',night,1.5)},1,len/51);
  limb(0,7,0,-9,'#904b39',5);path('M-13 -14L0 -10 13 -14 10 -7 0 -5 -10 -7Z',gold,2);jewel(0,-9,.6,edge)
 }
 if(t>0&&k!=='arc'&&k!=='mag'){
  for(let i of [-1,1])group(0,-11,0,()=>path(t===1?'M5 0L12 -11 9 0Z':t===2?'M4 0L15 -14 13 -3 9 2Z':'M4 0L14 -20 12 -9 19 -12 11 2Z',edge,1.4),i,1)
 }
 if(t>0){for(let i=0;i<t;i++)star(-10+i*10,-19-i*6,0.36,edge)}
}
const robes={war:'#2471c8',arc:'#22a875',mag:'#8846d4',asn:'#4c4988',sage:'#1f93a8',merch:'#b44056',vil0:'#d17e41',vil1:'#3ea291',vil2:'#ab5998',vil3:'#527cc6'};
function person(k,t,a,f,u){
 let run=a==='run',walk=run?sin(u):0,bob=run?-abs(cos(u))*5:sin(u)*1.6,
 attack=['a1','a2','sp'].includes(a),swing=attack?sin(PI*f):0,
 cr=a==='cr',jump=a==='jump',wall=a==='wal',roll=a==='roll',die=a==='die',
 tilt=wall?-.3:run?.18:a==='hit'?-.28*sin(f*PI):swing*.26,
 robe=robes[k],hood=k==='arc'||k==='asn',skin='#f2ac76',cape=k==='arc'?'#ffb83e':k==='mag'?'#56dfdb':red,
 hero=['war','arc','mag','asn'].includes(k);
 group(0,0,0,()=>{
 for(let i of [-1,1]){
  const x=i*(9+walk*18)+(jump?i*9:0),y=-7-(run?Math.max(0,i*cos(u))*17:jump?(i>0?17:6):wall?13+i*8:0);
  const knee=(i*8+x)*.5+5+(jump?5:0),j=-19+bob/2;
  limb(i*6,-32+bob,knee,j,night,10);limb(knee,j,x,y,night,9);
  oval(x+2,y,10,6,i<0?'#693442':'#985132',2.6);line('M'+(x-4)+' '+(y-4)+'l9 -1',gold,2)
 }
 group(0,-33+bob,tilt,()=>{
 const sway=sin(u)*4;
 if(hero){part='c';path('M-8 -27 Q-24 -20 -'+(run?44:27)+' '+(run?-16+sway:9+sway)+' L-19 '+(run?-9:10)+' -7 1Z',cape,2.5);part=''}
 limb(-8,-19,-19-walk*7,-5+walk*6,robe,10);
 oval(-19-walk*7,-4+walk*6,6,6,'#7b4439',2);
 if(k==='asn')group(-18,-5,-1.95-swing,()=>weapon(k,t,0),.72,.72);
 if(k==='arc'){group(-13,-15,-.6,()=>{limb(0,9,0,-23,'#87432c',10);for(let l=-1;l<=1;l++){limb(l*4,-22,l*6,-32,gold,2);oval(l*6,-34,3,5,red,1)}})}
 part='b';path('M-12 -24Q0 -31 13 -22L16 6 -1 12 -17 6Z',robe);
 path('M-11 -21L-4 6 -15 5Z','#233368',0);part='';
 limb(-12,-2,13,-2,'#653447',6);jewel(3,-2,.65,gold);
 part='c';path('M-17 -27L17 -25 12 -17 1 -12 -15 -19Z',cape,2);part='';
 jewel(7,-20,.6,gold);
 group(2,-43,roll?.35:die?.28*f:sin(u)*.04,()=>{
 oval(0,0,21,21,skin);oval(-18,3,5,6,skin,2);
 if(hood){
 part='b';path('M-20 14Q-35 -15 -13 -22L-23 -29Q10 -31 24 -8Q3 -17 -12 -3L-12 12Z',robe);part='';
 line('M-15 2Q0 -18 21 -9',gold,2)
 }else{
 const hair=k==='war'?'#a34626':k==='sage'?'#fff4d5':k==='mag'?'#ffbd63':k==='merch'?'#572d40':['#4a2f39','#f1ae42','#79362e','#ddd5ba'][+k.slice(-1)];
 path('M-19 7L-27 -3 -22 -6 -30 -14 -17 -14 -23 -25 -5 -21 3 -30 7 -23Q23 -23 25 -5L15 -10 8 -3 5 -10 -8 0 -7 -8Z',hair,2.8);
 path('M-17 -17L-6 -15 3 -23 1 -16 14 -17 -2 -11Z',white,0);
 if(k==='mag'||k==='sage'){
  part='b';path('M-22 -12Q-14 -42 -29 -44Q-2 -47 14 -15Z',robe);oval(-2,-13,30,6,robe,2.8,-.06);part='';jewel(6,-19,.85,gold)
 }
 if(k==='merch'||k==='vil0'){oval(-1,-17,23,9,red,2);jewel(10,-18,.75,gold)}
 }
 if(k==='sage')path('M-15 6Q-1 16 20 6L9 29 -5 24Z',white,2);
 if(k==='asn')path('M-14 4L20 0 16 15 1 21 -14 13Z',night,2);
 if(die||a==='hit'||(a==='idle'&&f>.8&&f<.98))line('M-4 2l7 2M12 3l6 -2',ink,3);
 else{eye(1,2,.87,white,hero);eye(16,1,.7,white,hero)}
 if(hero&&!die&&a!=='hit'){line('M-5 -5L5 -2M13 -3L19 -6',ink,2.4)}
 if(k==='vil1'||k==='vil2'){oval(-18,-8,7,6,k==='vil1'?white:red,1.6);jewel(-18,-8,.4,gold)}
 if(k==='merch'){oval(2,1,7,7,gold,1.3);oval(2,1,5,5,night,0);line('M-4 5L-14 14',gold,1.2)}
 if(k!=='asn'&&k!=='sage')line(attack?'M6 11q5 6 9 -1':'M7 12l6 -1',ink,2);
 if(k==='war'){path('M-19 -6L-14 6 -20 11 -25 0Z',gold,1.5);jewel(-19,2,.48,aqua)}
 });
 let x=k==='mag'||k==='sage'?30:hero?22:17,y=-5;
 if(run){x-=walk*11;y+=walk*8}
 if(attack){x+=swing*(k==='arc'?10:15);y-=swing*(a==='sp'?32:15)}
 if(wall){x=19;y=-32}
 limb(9,-18,x,y,robe,11);
 oval(10,-18,9,7,k==='war'?steel:robe,2.3);
 if(hero||k==='sage'){
 let r=k==='arc'?0:k==='mag'||k==='sage'?.28:run?1.85:1.05;
 if(attack&&k!=='arc')r=a==='sp'?-.8+f*2.2:a==='a2'?2.4-2.9*f:-.9+3.1*f;
 group(x,y,r,()=>weapon(k,t,swing),roll?.58:1,roll?.58:1)
 }
 oval(x,y,6.5,6.5,'#995332',2.3);line('M'+(x-4)+' '+(y-3)+'l7 -1',gold,2)
 })
 },1,cr?.63:roll?.73:1)
}

const spec={
 slime:'40d99a ffff85',bat:'7251ba ff557d',spider:'392b61 ff493b',archer:'5aaf58 ffd446',imp:'eb433c ffbd40',frog:'86ce45 fffa77',spore:'eb514f ffdb66',shade:'442770 55ffe1',star:'ff9247 fff999',crab:'ed3c42 ffdb4f',jelly:'c873ff 76ffff',cog:'ae6638 ffc24a',gob:'8bbe39 fffe99',wisp:'28cbed ffffff',storm:'586bba fff25d',asker:'d33844 ffd448',kitap:'964539 fff69a',koyun:'fff4de ff9baf',beetle:'175b82 43efca',knight:'47567b ff5633',mummy:'eaba82 89ffbd',skel:'fff2d5 ff9245',clock:'d28e40 73f6ff',mimic:'8a412d ffd648',wolf:'637397 83fdff',harpy:'bb3865 ffc438',scorp:'792b59 ff9745',
 kok:'805037 90ef47',golem:'57659b 58faff',heykel:'e49c39 34e8e1',mantar:'c43859 ffbe44',bekci:'3761b9 ffd671',saat:'b66934 ffe275',hortlak:'336071 81ffad',yutucu:'511986 f846ad',kadim:'352356 ffab43',ayi:'bf7143 fc4b68',murek:'19215a 2febee',ruya:'6b42be ff80cd',kara:'303353 ff4447',kral:'652976 f9b743',cadi:'5d296f a5fe57',kartal:'216592 ffff8b',golge:'262344 ff3b97',kraken:'277a95 f76b98',akrep:'aa492a ffb642',ayna:'69c7e4 ffa8ea',ejder:'63bbed e0ffff',kemik:'e7d3a8 fe5943',yildiz:'33235e 51edff',yilan:'14b091 ffc45e',firtina:'5273ae ffe861',
 tilki:'ff8339 fff6be',peri:'ed78ce fff08c',baykus:'945242 ffc944',golgek:'543383 99faff'};
function monster(k,b,a,f,u,pet){
 const [C,A]=spec[k].split(' ').map(s=>'#'+s),D=night,
 atk=a==='atk'?sin(PI*f):0,moving=a==='mv',beat=sin(u),stride=moving?beat:0,
 gone=a==='die',hurt=a==='hit',hop=abs(stride)*4,
 j=1+atk*.12,rad=b?1.6:2.9;
 const is=(...keys)=>keys.includes(k);
 function face(x,y,s=1,lone=false){
 group(x,y,0,()=>{
 if(hurt||gone){line('M-13 0l7 5m0 -5l-7 5M7 0l7 5m0 -5l-7 5',white,2.5);return}
 if(lone){oval(0,0,15,11,A,2);oval(2,0,4,10,ink,0);oval(-3,-4,3,3,white,0)}
 else for(let i of [-1,1])group(i*9,0,-i*(pet?0:.26),()=>{oval(0,0,5,7,pet?white:A,2);oval(1,1,2,4,ink,0);oval(2,-3,1.7,1.7,'#ffffff',0)});
 if(!pet&&!lone&&b&&!is('ayi','mantar','kraken','kartal')){
 line('M-17 -9L-4 -3M4 -3L16 -10',ink,3.4);
 line('M-16 -10L-5 -5M6 -5L15 -11',A,1.35)
 }
 if(!pet)group(1,10,0,()=>{oval(0,0,9,2+atk*6,ink,1);path('M-8 -2L-4 4 -2 -2 3 -2 6 3 8 -2Z',white,0)},1,1+atk*.4)
 },s,s)
 }
 function crown(y){group(0,y,0,()=>{path('M-19 6L-23 -13 -11 -5 0 -21 11 -5 23 -13 18 6Z',gold,2);line('M-16 2H16',white,2);jewel(0,-6,.84,A)})}
 function wings(y,scale=1,leather=false){
 for(let i of [-1,1])group(i*14,y,-i*(.25+beat*.47+atk*.5),()=>{
 path(leather?'M0 0Q16 -31 44 -24Q29 -9 43 14Q26 5 24 23Q6 13 0 21Z':'M0 0Q15 -1 40 -29Q44 -13 33 -5L43 -9Q41 6 29 9L38 10Q26 27 1 17Z',C,2.3);
 line(leather?'M1 3L23 -14 24 18M23 -14L39 10':'M5 7Q16 8 33 -13M9 12L27 5',A,3)
 },i*scale,scale)
 }
 function legs(n,y,size=1){
 for(let i of [-1,1])for(let l=0;l<n;l++){
 let x=i*(13+l*8),z=(l%2?1:-1)*i*stride;
 limb(x,y,x*1.6+z*5,y-6-l*2,C,5*size);
 limb(x*1.6+z*5,y-6-l*2,x*1.8+z*7,-4-Math.max(0,z)*12,D,4*size)}
 }
 function foot(i,x,y,sz){
 const dx=i*stride*9;
 group(x+dx,y-Math.max(0,i*cos(u))*10*(moving?1:0),-.2*i*stride,()=>{
 limb(0,-20,0,0,D,13);oval(2,0,12,7,C,2.6);line('M-5 -7L8 -8',A,3)
 },sz,sz)
 }
 function tentacles(n,y){
 for(let l=0;l<n;l++){
 const x=(l-(n-1)/2)*12,z=sin(u+l*1.5)*11;
 let d='M'+x+' '+y+'q'+(z*1.5)+' 21 '+(-z*.5)+' 29t'+(z+(x>0?9:-9))+' '+(6-atk*18);
 line(d,ink,12);line(d,C,8);line(d,A,2)
 }}
 function gear(x,y,r,clock){
 group(x,y,0,()=>{
 for(let i=0;i<10;i++)group(0,0,i*PI/5+u/5,()=>path('M-6 -27V-42H6V-27Z',gold,2));
 oval(0,0,33,33,C,3);oval(0,0,26,26,clock?white:D,2);
 if(clock){for(let i=0;i<12;i++)group(0,0,i*PI/6,()=>line('M0 -20V-24',ink,2));group(0,0,u,()=>line('M-10 -6L0 0V-17',ink,4));jewel(0,0,.5,red)}
 else jewel(0,0,1.7,A)
 },r,r)
 }
 function hand(i,y,sz){
 group(i*24,y,i*(-.4-atk*1.35+stride*.35),()=>{
 limb(0,0,0,24,D,13);
 oval(0,0,13,11,C,2.4);
 path('M-11 12L11 12 14 31 0 37 -14 31Z',C,2.4);line('M-10 15H10',gold,2);
 jewel(0,24,.7,A)
 },sz,sz)
 }
 function mantle(){
 path('M-18 -65Q-26 -32 -27 -16L-17 -20 -10 -12 0 -16 13 -13 24 -18 20 -61Z',C);
 path('M-12 -58L-26 -17 0 -22 21 -13 12 -57Z',D,1.5);
 line('M-15 -43L0 -24 14 -44',gold,3);jewel(0,-32,.92,A)
 }
 function dragonHead(x,y,r,s){
 group(x,y,r,()=>{
 horn(-9,-12,1.1,white,-.26);horn(3,-15,.8,A);
 path('M-20 11L-24 -12 -9 -7 -7 -20 11 -15 17 -3 32 -1 30 11 12 16 -9 17Z',C,2.4);
 group(6,12,.42*atk,()=>{path('M-3 -5L23 -3 20 5 -6 4Z',D,2);path('M5 -4L9 2 12 -4 16 -3 18 1 20 -3Z',white,0)});
 eye(8,-5,1,A);line('M-3 -14L13 -11',D,3);oval(26,3,2,2,ink,0)
 },s,s)
 }
 if(is('wolf','tilki','golgek','koyun')){
 for(let i of [-1,1])for(let l of [-1,1])foot(i*l,l*21+i*4,-6,.8);
 group(-25,-34,-.2+stride*.24,()=>{path('M0 0Q-24 2 -31 -32Q-10 -26 0 -14Z',C);path('M-29 -29L-13 -18 -19 -16 -17 -9Z',white,0)});
 oval(0,-30-hop,32,19,C);
 if(k==='koyun')for(let i=0;i<7;i++)oval(-19+i*6,-40-hop+cos(i*2)*6,12,12,white,1.3);
 group(19+atk*9,-54-hop,-.16+atk*.27,()=>{
 if(k==='koyun'){for(let i of [-1,1])oval(i*19,-4,10,7,red);oval(1,0,19,20,'#755251');oval(0,-14,20,10,white,2)}
 else {path('M-19 7L-24 -30 -4 -17 15 -27 18 -7 28 6 14 17 -12 15Z',C);path('M-18 -22L-8 -13 -16 -8Z',A,0);path('M-12 9L0 21 21 12 23 5 5 10Z',white,0)}
 face(7,0,.9);oval(19,6,4,3,ink,0)
 });return}
 if(is('ejder','kemik','yilan')){
 if(k!=='yilan')wings(-56,.75,true);
 oval(-3,-13,39,11,C,2);
 let body='M-29 -13Q41 -8 0 -36Q'+(-35+stride*12)+' -51 3 -67';
 line(body,ink,31);line(body,C,26);line(body,A,8);
 for(let l=0;l<4;l++)horn(-19,-24-l*8,.46,white,-.7);
 if(k==='ejder'){for(let i=0;i<3;i++)jewel(-13+12*i,-12,1-i*.13,steel)}
 if(k==='kemik')for(let i=0;i<5;i++)line('M-22 '+(-28-i*6)+'q12 9 27 0',D,2);
 dragonHead(4+atk*10,-69-hop,.23*atk,.96);return
 }
 if(is('spider','scorp','akrep','crab','beetle')){
 legs(k==='spider'?4:3,-27);
 if(is('scorp','akrep')){
 for(let i=0;i<8;i++){let r=i*.41;oval(-17-22*sin(r)+i*atk*2,-56+26*cos(r),9-i*.33,9-i*.33,C,2)}
 group(-10+atk*17,-81,atk,()=>path('M-10 -4Q19 -12 19 15L6 6 -9 8Z',A,2))}
 oval(0,-35-hop,29,22,C);
 if(k==='beetle'){horn(6,-49,-1.35,A);line('M-19 -50L-15 -27',aqua,4)}
 if(k==='spider'){oval(-11,-48,22,20,C);jewel(-14,-55,1,A)}
 if(is('crab','akrep','scorp'))for(let i of [-1,1])group(i*31,-34-hop,-i*(atk+.2+stride*.17),()=>{
 path('M0 9Q-19 7 -11 -21L-1 -10 4 -25Q20 1 0 9Z',C);line('M-8 -6L-6 0',A,3)
 },i,1);
 face(6,-36-hop,1.14);return
 }
 if(is('cog')){gear(0,-46,1.03,false);return}
 if(is('mimic','kitap')){
 group(0,-25-hop,.08*beat,()=>{
 path('M-37 -15H37V17H-37Z',C);line('M-34 10H34',A,5);
 if(k==='kitap'){path('M-32 -13V7H32V-13Z',white,1.6);line('M-21 0H24',gold,2)}
 if(a!=='idle'){path('M-31 -14L-26 -27 -19 -14 -7 -25 2 -14 12 -25 20 -14 25 -29 31 -14Z',white,2)}
 group(-35,-16,a==='idle'?0:-.32-abs(beat)*.16-atk*.46,()=>{
 path('M-1 0V-19Q33 -34 71 -19V0Z',C);line('M1 -3H68',gold,4);if(a!=='idle')face(39,-15,.81)
 });jewel(0,-6,1,A)
 });return}
 if(is('slime','frog','spore','star','storm','wisp','bat','jelly','baykus','peri','harpy','kartal')){
 if(is('bat','baykus','peri','harpy','kartal'))wings(-52,b?.86:1,k==='bat');
 if(k==='jelly')tentacles(5,-43);
 if(k==='frog'||k==='harpy')for(let i of [-1,1])foot(i,i*19,-7,1);
 if(k==='frog')oval(0,-24,22,18,'#a7d451',2);
 if(k==='frog'&&atk)limb(8,-30,10+atk*67,-29,red,7);
 group(0,-43+beat*5-10*atk,stride*.09,()=>{
 if(k==='star'){group(0,0,u,()=>{for(let i=0;i<5;i++)group(0,0,i*PI*.4,()=>path('M-16 -9L0 -43 17 -8Z',C,2))})}
 if(is('wisp','storm'))path('M-23 12Q-45 -14 -10 -43L-11 -20 21 -53 17 -27Q44 -14 17 18Z',A);
 if(k==='slime'){path('M-39 29Q-29 -32 2 -31Q35 -29 41 29Q0 43 -39 29Z',C);oval(-13,-15,10,5,white,0,-.5)}
 else oval(0,0,k==='jelly'?34:24,26,C);
 if(k==='spore'){path('M-36 -5Q-26 -58 0 -51Q27 -48 38 -5Z',C);oval(0,-25,8,10,white,1);oval(-18,-14,6,5,white,1)}
 if(is('bat','baykus')){horn(-11,-11,1,C);horn(11,-11,-1,C)}
 if(k==='peri'){crown(-19);star(25,12,.9,white)}
 if(k==='kartal'){path('M-27 -6L-36 -27 -13 -21 -6 -34 26 -12 23 7 -6 21Z',white);crown(-26)}
 if(k==='harpy')path('M-24 12Q-39 -25 -6 -31L23 -22 32 -9 0 -14Z',gold);
 if(k==='frog')for(let i of [-1,1])oval(i*14,-17,11,10,C);
 face(3,k==='frog'?-14:0,1.25,k==='wisp');
 if(is('kartal','baykus'))path('M-4 7L17 3 26 10 10 21Z',gold,2);
 if(k==='storm')path('M0 9L-15 28 -4 28 -7 45 15 18 4 18 9 9Z',A,1.6)
 },j,1/j);return
 }

 if(is('kraken','murek','yildiz','yutucu')){
 tentacles(6,-43);
 group(0,-64+stride*4,beat*.09,()=>{
 if(k==='yildiz'||k==='yutucu')for(let i=0;i<9;i++)group(0,0,i*PI*2/9+u/9,()=>{path('M-10 -17L0 -39 10 -15Z',C,2);jewel(0,-34,.5,A)});
 if(k==='murek'){for(let i of [-1,1])oval(i*37,-12+beat*6,4,7,C,1.5);path('M-28 0Q-49 -20 -33 -39Q-26 -16 0 -31L20 -19 39 -35 29 4Z',C);star(-24,-32,.8,A)}
 oval(0,0,33,27,C,2);if(k==='yildiz'){for(let i=0;i<5;i++)star(-21+i*10,-15+sin(i+u)*5,.42,gold)}
 if(k==='kraken'){for(let i of [-1,1])group(i*24,-6,0,()=>{path('M0 -6L17 -12 11 1 15 8 0 3Z',C,2);line('M1 -2L11 -7',A,1.5)},i,1);crown(-23);face(3,-4,1.25)}
 else if(k==='yutucu'){oval(1,0,23,19,ink,2);for(let i=0;i<10;i++)group(0,0,i*PI/5,()=>path('M-5 -18L0 -9 6 -18Z',white,1));star(0,0,.9,A)}
 else face(0,-6,1.3,k==='yildiz')
 });return
 }
 const big=is('kok','golem','ayi','mantar','heykel','firtina','bekci','saat'),ghost=is('hortlak','ruya','shade','cadi','kadim','ayna');
 if(!ghost)for(let i of [-1,1])foot(i,i*(big?17:12),-8,big?1.14:1);
 group(0,-hop+(ghost?stride*4:0),stride*.055,()=>{
 if(k==='kara'){path('M-16 -63Q-27 -29 -46 -16L-31 -15 -40 -6 -9 -18Z',red,2)}
 if(k==='kral'||k==='kadim'){for(let i of [-1,1])group(0,-54,i*stride*.1,()=>{path('M0 -7L46 -21 32 1 43 33 21 24Z',k==='kadim'?'#401266':'#951843',2);line('M17 -6L36 -14 28 1 36 24',gold,2)},i,1)}
 if(k==='hortlak'||k==='shade'||k==='golge')tentacles(4,-44);
 if(k==='golge'){for(let i of [-1,1])group(i*27,-35,i*(stride*.5+.45),()=>path('M-4 12L0 -33 6 7Z',A,1.8))}
 if(k==='ruya')group(-23,-70,u,()=>{oval(-11,0,11,11,gold,1.5);oval(-7,-3,9,9,C,0);star(-3,3,.45,white)});
 if(k==='golem'||k==='firtina'||k==='heykel')for(let i of [-1,1])group(24*i,-41+beat*2,i*.28,()=>{path('M-16 -16L1 -27 20 -13 14 2 -9 4Z',C,2);line('M-11 -15L2 -23 16 -13',A,3)},i,1);
 if(is('saat','clock'))gear(-8,-59,b?.97:.86,true);
 if(k==='ayna')for(let i=-2;i<=2;i++)group(0,-55,i*.56+stride*.14,()=>jewel(0,-36,1.5,steel));
 if(k==='ruya'){oval(-22,-41,23,28,'#433078');star(-30,-46,1,white);star(-20,-31,.5,gold)}
 if(k==='imp')wings(-40,.87,true);
 if(big){
  path('M-27 -57L-10 -69 21 -65 29 -47 18 -16 -18 -16Z',C);
  if(k==='kok'){for(let i of [-1,1])group(i*17,-15,i*.1,()=>{path('M-6 -8L10 -13 21 6 9 2 7 12 -5 1Z',C,2);line('M4 -6L10 2',gold,1.6)},i,1);for(let l=-2;l<=2;l++)line('M'+l*8+' -48l-3 17 2 12','#452239',2.2)}
  else if(k==='ayi'){oval(0,-35,17,16,'#ffd593',2);line('M-4 -36l8 8m0 -8l-8 8',D,2)}
  else if(k==='saat')gear(0,-38,.61,true);
  else{path('M-24 -55L0 -42 22 -56 16 -38 0 -24 -19 -38Z',D,1.5);jewel(0,-37,1.1,A)}
 }else mantle();
 if(k==='skel'||k==='mummy')for(let i=0;i<4;i++)line('M-13 '+(-45+i*6)+'l27 -4',C,4);
 hand(-1,-52,big?1.05:.8);
 group(1,-70+atk*5,atk*.14,()=>{
 if(is('kok','golem','firtina','bekci','kadim')){
  for(let i of [-1,1]){horn(i*15,-4,-i*1.12,k==='kok'?C:A);if(k==='kok'){oval(i*22,-14,13,11,A,2);oval(i*13,-23,11,9,'#2bb269',2)}}
  if(k==='kok'){for(let i of [-1,1])group(i*18,-12,i*.28,()=>{path('M-6 2L0 -29 6 -14 17 -20 8 4Z',C,2);oval(14,-19,8,5,A,1.5)},i,1)}
  if(k==='kok')oval(-3,-26,14,10,A,2)
 }
 if(k==='ayi')for(let i of [-1,1]){oval(i*19,-15,11,12,C,2);oval(i*19,-15,6,6,A,1)}
 if(is('gob','archer','imp'))for(let i of [-1,1])horn(i*15,7,-i*1.1,C,i*.48);
 if(k==='heykel')path('M-27 18L-30 -12 -15 -26 17 -26 30 -12 27 18 12 12 -17 12Z',gold,2);
 if(is('shade','golge','ruya','hortlak','kadim','archer','cadi')){
 path('M-25 16Q-31 -12 -3 -31Q23 -24 27 15L7 23Z',C);oval(2,2,17,14,k==='archer'?'#73ad52':D,2)
 }else if(is('golem','bekci','knight','kara','asker','heykel','kral','firtina')){
 path('M-21 -14L-6 -24 18 -19 23 1 15 18 -12 17 -21 8Z',C);path('M-18 -7L3 -2 22 -7 18 8 0 12 -17 6Z',ink,1)
 }else oval(0,0,22,20,C);
 if(k==='skel'){path('M-12 4H13L10 16 -9 16Z',white,1);line('M-4 9V16M3 9V16',ink,2)}
 if(k==='mummy')for(let i=0;i<3;i++)line('M-17 '+(-15+i*11)+'l35 7',white,4);
 if(k==='mantar'){path('M-40 -5Q-32 -35 0 -34Q29 -34 40 -5Z',C);for(let i=-1;i<=1;i++)oval(i*17,-21+abs(i)*8,6,5,white,1);crown(-28)}
 if(k==='cadi'){path('M-22 -13L-12 -27 -23 -38 4 -32 18 -12Z',C);oval(-3,-12,32,5,C,2);jewel(4,-18,.8,A)}
 if(k==='asker'){path('M-18 -4L-20 -29H19L18 -4Z',red);line('M-18 -23H17',gold,4);jewel(1,-13,.76,gold)}
 if(is('kral','hortlak','ayna','bekci','kadim'))crown(-18);
 if(is('knight','kara','golge','imp')){horn(-13,-12,.88,A);horn(14,-12,-.88,A)}
 if(k==='ruya'){path('M-22 -10Q-22 -42 26 -28L33 -12 14 -16 17 -7Z',C,2);oval(32,-12,6,6,gold,2);star(-4,-19,.8,white)}
 if(k==='firtina')for(let i=-1;i<2;i++)oval(i*12,-17-(i===0?6:0),12,9,steel,2);
 if(k==='skel')oval(1,13,12,7,white,2);
 face(3,0,1.06,is('golem','shade','bekci'));
 if(k==='ayi'){oval(4,10,11,7,'#ffd7ad',1);oval(4,7,5,3,D,0);path('M-14 17L0 23 15 17 14 29 1 25 -14 29Z',red,2)}
 if(k==='golem'){line('M-15 -12L-6 -9 -10 -1M12 7L8 11 10 17',A,2)}
 if(k==='gob'){line('M-19 -7L17 -12',red,6);horn(-8,-15,.65,red)}
 if(k==='heykel'||k==='firtina')path('M-10 11L0 31 14 11Z',A,2);
 if(is('golem','bekci','kadim','kara','heykel','yilan'))jewel(0,-13,.77,A)
 });
 hand(1,-49,big?1:.74);
 if(is('archer','gob','knight','skel','kara','kral','cadi','golge','asker','ayna','ruya','hortlak')){
 limb(22,-49,29+atk*6,-30-atk*10,C,9);group(29+atk*6,-30-atk*10,k==='archer'?0:.23+atk*1.07,()=>{
 weapon(k==='archer'?'arc':is('cadi','ruya','hortlak','ayna')?'mag':'war',b?2:0,atk);
 oval(0,0,7,7,C,2)
 },.8,.8)}
 if(k==='kok')for(let i of [-1,1])group(i*28,-44,0,()=>{oval(0,-9,9,6,'#399961',2);oval(6,-6,6,4,A,1.4)},i,1);
 if(k==='clock')gear(0,-31,.5,true);
 if(k==='firtina')path('M32 -64L22 -39H32L21 -13 47 -45H37L46 -64Z',A,2)
 })
}
function pose(name,a,i,n){
 let [type,k,t]=name.split('_'),hero=type==='h',b=type==='b'||type==='bp',f=n>1?i/(n-1):0,u=i*PI*2/n;
 const die=a==='die'?f:0,hit=a==='hit'?sin((.13+.77*f)*PI):0,roll=a==='roll',attack=a==='atk'?sin(f*PI):0;
 g.lineJoin='round';g.lineCap='round';part='';
 if(a==='atk'){
  const glow=spec[k][1];
  g.translate(-5*cos(f*PI),-sin(f*PI)*3);g.rotate(-.12*cos(f*PI));
  if(f>.1&&f<.95){
   for(let l=0;l<3;l++)star(34+f*11,-29-l*16+sin(u+l)*3,(.36+l*.14)*attack,'#'+glow)
  }
 }
 if(a==='sp'||a==='a1'||a==='a2'){
  const hue=['#68dfff','#79ffbb',gold,red][+t||0];
  if(f>.13&&f<.89){
   group(13,-40,f*2.7-1.5,()=>{path('M-22 -56Q53 -78 71 -4Q46 -55 -22 -56Z',hue,1.2);star(66,-16,.6,white)},.86,.86)
  }
 }
 if(a==='mv'){g.scale(1+cos(u+.4)*.028,1-cos(u+.4)*.035);g.rotate(sin(u+.65)*.038)}
 if(a==='hit')g.translate(5*f,-5*sin(f*PI));
 if(roll)g.translate(0,-37);
 g.translate(-7*hit+attack*4,-4*hit);
 g.rotate(roll?u:die*(-1.34)-hit*.16+attack*.08);
 if(roll)g.translate(0,37);
 if(die){g.scale(1-die*.27,1-die*.35);g.translate(0,-sin(die*PI)*10)}
 if(hero)person(k,+t||0,a,f,u);
 else monster(k,b,a,f,u,type==='c');
 if(!mask&&die)for(let l=0;l<5;l++)star((l-2)*15,-55-18*sin(l)-die*22,die*.66,white);
}

function sheet(name,m,layer){
 mask=layer;
 const cv=document.createElement('canvas'),c=m.c;
 const anim=Object.entries(m.a);
 cv.width=c*Math.max(...anim.map(([a,r])=>r[1]+(r[4]||0)));
 cv.height=c*(1+Math.max(...anim.map(([a,r])=>r[0])));
 const x=cv.getContext('2d',{willReadFrequently:true}),tmp=document.createElement('canvas');
 tmp.width=tmp.height=360;g=tmp.getContext('2d',{willReadFrequently:true});
 let count=0;
 for(const [a,[row,n,,,offset=0]] of anim)for(let i=0;i<n;i++){
  // Measure silhouettes before packing. Preserve each actor's foot pivot.
  const draw=()=>pose(name,name.startsWith('bp_')?'mv':a,i,n);
  g.resetTransform();g.clearRect(0,0,360,360);g.setTransform(1,0,0,1,180,180);
  g.save();draw();g.restore();
  const data=g.getImageData(0,0,360,360).data;
  let l=360,r=0,t=360,d=0;
  for(let z=3;z<data.length;z+=4)if(data[z]){
   let xx=(z>>2)%360,yy=((z>>2)/360)|0;
   l=Math.min(l,xx);r=Math.max(r,xx);t=Math.min(t,yy);d=Math.max(d,yy)
  }
  if(l>=r||t>=d)throw Error(name+' '+a+' empty');
  const factor=name==='e_slime'?1.28:/^(e_wolf|e_koyun|e_mimic|e_kitap|e_frog|e_beetle|e_crab|e_spider)/.test(name)?1.13:1;
  const s=Math.min(m.h/100*factor,(c-6)/(r-l+2),(c-6)/(d-t+2));
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const px=clamp(c*m.x,3+(180-l)*s,c-3+(179-r)*s);
  const ground=/^e_(frog|mimic|slime|beetle|scorp|spider|spore|wolf|crab|koyun)|^b_(akrep|kok|golem|heykel|saat|ayi|mantar|firtina|kemik|yilan|ejder)/.test(name);
  const py=clamp(c*m.y-(a==='die'||(ground&&a==='mv')?(d-180)*s:0),3+(180-t)*s,c-3+(179-d)*s);
  g=x;x.save();x.translate(c*(i+offset)+px,c*row+py);x.scale(s,s);draw();x.restore();g=tmp.getContext('2d');count++
 }
 if(mask){
 const pixels=x.getImageData(0,0,cv.width,cv.height),d=pixels.data;
 for(let i=0;i<d.length;i+=4){d[i+3]=Math.round(d[i+3]*d[i]/235);d[i]=d[i+1]=d[i+2]=225}
 x.putImageData(pixels,0,0)
 }
 return {data:cv.toDataURL('image/webp',.92).split(',')[1],count}
}

