// Aynı seri içindeki karelerin ışığı sabit kalır. Maskeler ayrı yüklenir.
function lightSheet(im,cell){
  const w=im.width,h=im.height,cv=mkCv(w,h),x=cv.getContext('2d');
  x.filter='saturate(1.24) contrast(1.14)';
  x.drawImage(im,0,0);x.filter='none';
  x.globalCompositeOperation='source-atop';
  const step=cell||h;
  for(let y=0;y<h;y+=step){
    const g=x.createLinearGradient(0,y,0,y+step);
    g.addColorStop(0,'#ffe38955');g.addColorStop(.41,'#ffe6a009');
    g.addColorStop(.6,'#07183500');g.addColorStop(1,'#07153985');
    x.fillStyle=g;x.fillRect(0,y,w,step);
  }
  cv.naturalWidth=w;cv.naturalHeight=h;
  return cv;
}

const vistas=[0,1,2,12,3,11,4,5,6,11,2,14,6,7,12,4,11,13,0,14,5,0,15,4,14,12,2,8,9,10];
const dusk={3:'#55103045',5:'#76941235',9:'#30026355',10:'#19033370',12:'#283c8b38',15:'#ac1f0840',18:'#04799630',20:'#ffce7440',23:'#44364460',24:'#e77eff29'};
let vistaKey=-1,vista,veil;
function paintVista(){
  const idx=L.sec?1:(vistas[CH]??0);
  if(vistaKey!==idx){
    vistaKey=idx;vista=new Image();vista.src='art/'+idx+'.webp';
  }
  if(!vista.naturalWidth)return false;
  // Kameradan daha yavaş ilerleyen uzak katman, kesintisiz yatay kaydırma.
  const t=Math.min(1,Math.max(0,cam.x/Math.max(1,LW*TS-cam.w)));
  const w=Math.max(W*1.13,H*2.86),h=Math.max(H,w/4);
  c.drawImage(vista,-(w-W)*(.24+.54*t),-(h-H)*.36,w,h);
  if(!L.sec&&dusk[CH]){c.fillStyle=dusk[CH];c.fillRect(0,0,W,H)}
  if(!veil||veil.h!==H||veil.th!==TH){
    const g=c.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#07183328');g.addColorStop(.25,'#12334c08');
    g.addColorStop(.55,'#aeced343');g.addColorStop(1,'#041329af');
    veil={g,h:H,th:TH};
  }
  c.fillStyle=veil.g;c.fillRect(0,0,W,H);

  return true;
}

// Kaya yüzeyleri ve çim dokusu yalnızca tema değişiminde üretilir.
function rockFace(x,y,gw,random){
  const g=x.createLinearGradient(0,0,0,TS*7);
  g.addColorStop(0,'#111b3050');g.addColorStop(.5,'#14163499');g.addColorStop(1,'#07132ac9');
  x.fillStyle=g;x.fillRect(0,0,gw,TS*7);
  x.fillStyle='#18183375';x.fillRect(0,TS*7,gw,TS);
  for(let i=0;i<580;i++){
    const a=random()*gw,b=random()*TS*8,w=1+random()*10,h=1+random()*4;
    x.fillStyle=i%3?'#130e262b':'#ffdfad2b';
    x.beginPath();x.moveTo(a,b);x.lineTo(a+w*.4,b-h);x.lineTo(a+w,b-h*.4);
    x.lineTo(a+w*.7,b+h*.28);x.closePath();x.fill();
  }
  stoneLayer(x,gw);
  y.save();y.setTransform(TAQ,0,0,TAQ,0,0);y.globalCompositeOperation='source-atop';
  for(let row=0;row<4;row++)for(let col=0;col<4;col++){
    const ox=col*44+6,oy=row*40+14;
    for(let i=0;i<26;i++){
      const a=ox+random()*31,b=oy+random()*10;
      y.fillStyle=i%2?'#071e384d':'#fffc9e57';
      y.beginPath();y.moveTo(a,b);y.lineTo(a+2,b-3);y.lineTo(a+1,b+2);y.fill();
    }
  }
  y.restore();
}

const geology=new Image();
geology.onload=()=>{if(typeof TATH!=='undefined')TATH=null};
geology.src='art/stone.png';
function stoneLayer(x,gw){
  if(!geology.naturalWidth)return;
  const id=[0,1,2,2,1,0,0,1,3,3,2,3,3,1,0,0,1,1,0,3,1,0,1,0,3,0,2,0,1,3][CH]||0;
  const s=geology.width/2;
  x.save();x.globalAlpha=.82;
  for(const sign of [1,-1]){
    x.save();x.translate(sign<0?gw:0,0);x.scale(sign,1);
    x.drawImage(geology,(id%2)*s+4,(id>>1)*s+4,s-8,s-8,0,0,gw/2,TS*8);
    x.restore();
  }
  x.restore();
}


