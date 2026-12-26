const { painted } = (() => {
  // The temperature takes a tap: it turns the unit
  const UNIT = { small: [10, 40, 98, 52], wide: [10, 36, 126, 52], large: [12, 40, 146, 54], tall: [10, 36, 116, 54], flat: [10, 34, 132, 50] };
  const front = null, places = (name, w, h, d) => { const [x, y, a, b] = UNIT[name]; return d.unit ? [{ name: "unit", x, y, w: a, h: b }] : []; };
  // The art only draws: these names are empty in it.
  const art = (function (fetch, connector, claude, storage, location, app, widget, globalThis, action, openUrl, Painting) { return (() => {
// Wide sky, low horizon; lighthouse and headland at the right, words on open sky and quiet sea at the left.
// One source of light: high right by day, on the horizon at dawn and dusk; it bleeds into sky, sea and wall.
// Washes with a pooled darker rim and blooms; whites are bare paper; phase and kind shape light and sea.
const NAVY = [20,44,74],PAPER = [255,252,245],SLATE = [84,104,152];
// sky from top to horizon, sea from far to near, tint and its strength, glow, orb, ink
const PHASE = {
  dawn: { sky: [[176,200,236],[240,214,222],[255,216,172]],sea: [[250,218,200],[168,194,224]],
    tint: [206,150,170],dim: .14,glow: [255,226,168],orb: [[255,214,120],[252,150,104]],ink: NAVY },
  day: { sky: [[138,194,232],[198,225,241],[254,228,208]],sea: [[208,230,236],[140,194,220]],
    tint: [120,150,200],dim: 0,glow: [255,236,182],orb: [[255,222,104],[250,160,84]],ink: NAVY },
  dusk: { sky: [[166,176,226],[238,184,198],[255,190,138]],sea: [[248,194,174],[160,170,216]],
    tint: [130,90,150],dim: .22,glow: [255,206,140],orb: [[255,190,100],[244,112,92]],ink: NAVY },
  night: { sky: [[24,40,86],[46,72,128],[126,130,178]],sea: [[78,98,150],[26,46,94]],
    tint: [30,46,98],dim: .5,glow: [128,146,196],orb: [[255,246,214],[246,218,160]],ink: [252,248,238] }
};
// veil over the sky, its strength, color of clouds, depth of dark blooms
const KIND = {
  clear: [PAPER,0,PAPER,0],partly: [PAPER,0,PAPER,0],cloudy: [[192,204,220],.62,[243,243,246],.3],
  rain: [[166,184,206],.72,[200,210,224],.42],storm: [[148,162,194],.86,[158,168,198],.55],
  snow: [[206,214,230],.74,[246,247,252],.24],fog: [[224,228,232],.84,[250,248,244],.08]
};

let R; // the next random number
const mix = (a,b,t) => a.map((v,i) => v + (b[i] - v)*t);
const ink = (k,a = 1) => Array.isArray(k) ? `rgba(${k.map(v => Math.round(v))},${+a.toFixed(2)})` : k;
const ease = (a,b,v) => { v = Math.max(0,Math.min(1,(v - a)/(b - a))); return v*v*(3 - 2*v); };

function air(d) {
  const p = PHASE[d.phase] || PHASE.day,kind = KIND[d.kind] ? d.kind : "cloudy",[g,a,cl,heavy] = KIND[kind];
  const night = p === PHASE.night,low = !night && p !== PHASE.day,veil = mix(g,p.tint,night ? .74 : p.dim),v = low ? a*.72 : a;
  const sea = p.sea.map(k => mix(k,veil,v*.7));
  const t = (k,f = 1) => mix(k,p.tint,p.dim*f);
  return { ...p,t,kind,night,heavy,veil,low,open: !a,cloud: t(cl,night ? 1.1 : .8),beam: night || kind === "fog",
    sky: p.sky.map((k,i) => mix(k,veil,i > 1 ? v*.5 : v)),sea,
    ground: "#" + mix(sea[1],sea[0],kind === "fog" ? .5 : .2).map(q => Math.round(q).toString(16).padStart(2,"0")).join(""),
    lamp: night || kind === "fog" || kind === "storm" || p === PHASE.dusk };
}

// The color around the art, "#RRGGBB": that of the near sea, which is close to the top of the sky in each light
const toHex = k => "#" + k.map(q => Math.round(q).toString(16).padStart(2,"0")).join("");
const groundOf = d => nearOf(d) || (d.style === "plain" ? toHex(plainOf(air(d))) : air(d).ground);

const P = s => new Path2D(s);
function trace(pts,soft,open) {
  const p = P(),n = pts.length,m = i => pts[i % n].map((v,j) => (v + pts[(i + 1) % n][j])/2);
  if (soft) { p.moveTo(...m(0)); for (let i = 1; i <= n; i++) p.quadraticCurveTo(...pts[i % n],...m(i)); }
  else pts.forEach((q,i) => i ? p.lineTo(...q) : p.moveTo(...q));
  if (!open) p.closePath();
  return p;
}
function fill(c,p,k,a) { c.fillStyle = ink(k,a); c.fill(p); }
function line(c,p,k,a,z) { c.strokeStyle = ink(k,a); c.lineWidth = z; c.stroke(p); }
// A wash: a thin glaze off the line, the color, pigment pooled inside the rim, a dark edge
function wash(c,p,k,rim,a = .5) {
  if (FLAT) return fill(c,p,k);
  c.globalAlpha = 0.32; at(c,1.3,-1,1,() => fill(c,p,k)); c.globalAlpha = 1;
  fill(c,p,k);
  c.save(); c.clip(p); line(c,p,rim,a*.3,4.2); c.restore();
  line(c,p,rim,a,.7);
}
function at(c,x,y,s,f,sy = s) { c.save(); c.translate(x,y); c.scale(s,sy); f(); c.restore(); }
// A soft spot; with ring it is a bloom with its tide line
function spot(c,x,y,r,k,a,ring,sq = 1) {
  const g = c.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,ink(k,a)); g.addColorStop(ring ? .74 : .45,ink(k,a*(ring ? .8 : .5))); g.addColorStop(1,ink(k,0));
  at(c,x,y,1,() => { c.fillStyle = g; c.fillRect(-r,-r,2*r,2*r); },sq);
}
function fade(c,x0,y0,x1,y1,...stops) {
  const g = c.createLinearGradient(x0,y0,x1,y1);
  stops.forEach((s,i) => g.addColorStop(i/(stops.length - 1),ink(s)));
  return g;
}
const blob = (c,x,y,r,seed,amp = .08) => trace(Array.from({ length: 14 },(_,i) => {
  const a = i/14*6.2832,q = r*(1.02 + amp*c.noise(Math.cos(a)*1.3 + seed,Math.sin(a)*1.3));
  return [x + Math.cos(a)*q,y + Math.sin(a)*q];
}),true);
const MOON = "M3.2-9.5A10 10 0 1 1-7 7.1Q7.2 5.6 3.2-9.5Z";

function paintSky(c,w,b,S,L,sun,n) {
  const dark = mix(L.veil,L.night ? [16,26,60] : [86,100,146],.5);
  c.shade(-40,-40,w + 80,b + 42,(x,y) => {
    const u = x/S,v = y/S,n1 = c.noise(u*.011 + 3,v*.017 + 7),n2 = c.noise(u*.034 + n1*1.6,v*.045 + 20);
    const t = y/b + n1*.16,r = Math.hypot(x - sun.x,y - sun.y)/sun.r + n2*.5 + n1*.5;
    let k = mix(mix(L.sky[0],L.sky[1],ease(0,.55,t)),L.sky[2],ease(.5,1,t)*.92);
    k = mix(k,L.cloud,ease(.04,.62,n1*.7 + n2*.45)*(L.night ? .18 : .6));
    k = mix(k,dark,ease(-.05,.5,-n1*.6 - n2*.5)*L.heavy);
    if (L.open) k = mix(k,L.glow,(1 - ease(.7,4.6,r))*.9);
    const tide = (1 - ease(0,.04,Math.abs(n1*.8 + n2*.3 + .19)))*13 + (R() - .5)*6;
    return [(k[0] - tide*1.3)/255,(k[1] - tide*.8)/255,(k[2] - tide*.3)/255];
  },n);
}

function paintOrb(c,L,{ x,y,r }) {
  const [a,z] = L.orb;
  if (L.night) {
    spot(c,x,y,r*2.4,[200,210,240],.35);
    return at(c,x,y,r*.08,() => wash(c,P(MOON),fade(c,-9,-9,9,9,a,z),[214,176,130],.6));
  }
  spot(c,x,y,r*2.3,a,.55);
  wash(c,blob(c,x,y,r,5),fade(c,x - r,y - r,x + r*.6,y + r,a,mix(a,z,.45),z),mix(z,[214,84,50],.5),.6);
  spot(c,x - r*.28,y - r*.3,r*.52,[255,250,212],.8,true);
}

// A cloud: crisp on top, lost beneath
const LOBES = [[-.68,.3,.2],[-.27,.4,.43],[.2,.42,.58],[.64,.34,.3]];
function paintCloud(c,x,y,W,a,seed,L,flip = 1) {
  const top = [],n = 40,k = L.cloud,dark = L.t(mix(k,[112,126,178],L.open ? .42 : .5),.5);
  for (let i = 0; i <= n; i++) {
    const u = i/n*2 - 1,q = Math.max(...LOBES.map(([p,r,z]) => Math.sqrt(Math.max(0,1 - ((u*flip - p)/r) ** 2))*z));
    top.push([x + u*W + c.noise(i*.5,seed)*W*.03,y - q*W + c.noise(i*.4,seed + 11)*W*.05]);
  }
  const under = Array.from({ length: 11 },(_,i) => [x + (1 - i/5)*W,y + (1 - (1 - i/5) ** 2)*W*.2 + c.noise(i*.6,seed + 30)*W*.08]);
  const p = trace([...top,...under]);
  c.save(); fill(c,p,fade(c,0,y - W*.6,0,y + W*.2,ink(k,a),ink(k,a),ink(k,a*.8),ink(k,0)));
  c.clip(p);
  for (const [q,r,z] of LOBES) spot(c,x + (q*flip - .1)*W,y - z*W*.08,r*W*1.05,dark,.62*a,false,.62);
  spot(c,x,y + W*.08,W*.95,dark,.6*a,false,.2);
  if (L.open) spot(c,x + W*.1,y - W*.5,W*.42,L.glow,.6*a);
  spot(c,x + W*.34*flip,y - W*.2,W*.15,k,.7*a,true);
  c.restore();
  for (let i = 3; i < n - 3; i += 3)
    line(c,trace(top.slice(i,i + 4),false,true),mix(dark,SLATE,.5),a*(.14 + .4*Math.max(0,.5 + c.noise(i*.3,seed + 60))),.8);
}

function paintSea(c,w,h,b,S,L,sun,n,free) {
  c.shade(-40,b - 1,w + 80,h - b + 41,(x,y) => {
    const t = (y - b)/(h - b),m = c.noise(x*.012 + 50,y*.06),q = c.noise(x*.03,y*.17 + 9);
    let k = mix(L.sea[0],L.sea[1],ease(0,.9,t + m*.3));
    k = mix(k,L.night ? L.sea[0] : PAPER,ease(.05,.7,m*.6 + q*.55)*.42);
    if (L.open) k = mix(k,L.glow,Math.exp(-(((x - sun.x - q*12)/(sun.r*(.9 + t*.6))) ** 2))*(.85 - t*.5)*(L.night ? .5 : 1));
    return k.map(v => (v + (R() - .5)*6)/255);
  },n);
  const deep = mix(L.sea[1],L.night ? [12,24,60] : [40,84,130],.62);
  c.fillStyle = ink(deep,.4); c.fillRect(-40,b - .4,w + 80,.8);
  // strokes in blue and bare paper, most on the path of the light
  for (let pass = 0; pass < 2; pass++) {
    const p = P();
    for (let i = 0; i < 46; i++) {
      const q = R(),y = b + 3 + q*q*(h - b),l = (4 + R()*15*(.5 + q))*S,z = (.7 + q)*S;
      const x = pass && L.open && i < 22 ? sun.x + (R() - .5)*sun.r*2 : R()*w;
      if (!free(x,y,l)) continue;
      p.moveTo(x - l,y); p.quadraticCurveTo(x - l*.2,y - z,x + l,y + .4); p.quadraticCurveTo(x + l*.1,y + z,x - l,y);
    }
    fill(c,p,pass ? L.night ? [196,210,240] : PAPER : deep,pass ? L.night ? .5 : .82 : .34);
  }
  // storm: swells with torn white caps
  if (L.kind === "storm") for (let i = 0; i < 40; i++) {
    const q = i/39,y = b + 4*S + q*(h - b),s = (.5 + q*.7)*S,x = (i*.382 + .1)%1*(w + 20) - 10;
    if (free(x,y,s*12)) at(c,x,y,s*(1 + R()*.6),() => {
      fill(c,P("M-21 3Q-8 1.4-.6-4.6Q7 1 21 3Q0 5-21 3Z"),fade(c,0,-5,0,5,ink(deep,.85),ink(deep,0)));
      fill(c,P("M-10 .4Q-6-.8-3.6-3L-2.4-2.8L-.4-5.2L1.2-3.8L2.6-4Q5-1.6 10-.2L6.6 0L5 1.2L3-.4L1 .8L-1.4-.8L-3.8 1L-5.6 0Z"),L.t(PAPER,.4));
    },s);
  }
}

// In units of the tower: its foot is 0, the water 22
function paintLand(c,L,lit,free) {
  const snow = L.kind === "snow",t = L.t,green = t([150,186,120]),teal = t([70,122,112]),rock = t([204,168,152]),dark = t([92,88,124]);
  fill(c,P("M-62 21L-52 26H-56L-44 31H-49L-36 37H200V21Z"),fade(c,0,20,0,38,ink(teal,.5),ink(teal,0)));
  const land = P("M200 23V-12Q150-4 112-10Q80-12 52-6Q30-1 0 0H-16Q-26 1-33 4Q-40 6-44 11Q-52 13-56 19L-63 23Z");
  if (!snow) for (const [x,r] of [[57,5],[64,7],[73,5]]) wash(c,blob(c,x,-9,r,x,.3),mix(teal,green,r/10),teal,.6);
  c.save();
  wash(c,land,fade(c,lit*70,-8,-lit*60,16,mix(green,t([240,226,130]),.5),green,mix(green,teal,.55)),teal,.8);
  c.clip(land);
  for (const [x,y,r,k,a] of [[-22,6,16,teal,.5],[14,8,17,t([220,218,122]),.6],[34,4,15,teal,.5],[64,2,22,t([232,208,120]),.5],[92,6,18,teal,.45]])
    spot(c,x,y,r,k,a,true,.5);
  if (snow) {
    fill(c,land,t([250,251,255],.5),.95);
    for (const [x,y,r] of [[-30,9,18],[6,9,20],[44,5,20],[80,4,22]]) spot(c,x,y,r,t([150,172,218],.6),.6,true,.34);
  } else fill(c,P("M-2 0C4 6-22 5-18 10C-15 14-30 13-33 22H-26C-24 14-10 15-13 10C-14 6 9 7 3 0Z"),t([252,232,200]),.8);
  wash(c,P("M-64 24L-58 17.6-50 12-44 15-37 12.5-31 17-20 16-10 19 4 16.5 16 19 30 15.5 44 18 60 14.5 78 18 96 15 118 18.5 140 14 165 18 200 14V24Z"),
    fade(c,0,11,0,24,rock,mix(rock,dark,.6)),dark,.5);
  for (let x = -50; x < 150; x += 17) spot(c,x,16 + R()*6,10,R() < .5 ? t([244,190,158]) : t([126,124,168]),.6,true,.6);
  const f = P(),g = P(),foam = P();
  for (let x = -54; x < 150; x += 4 + R()*12) {
    const y = 15 + R()*4,z = 2 + R()*5;
    f.moveTo(x,y); f.lineTo(x - lit*z*.4,24); f.lineTo(x - lit*z*1.5,24); f.lineTo(x - lit*z*.7,y + 2);
  }
  fill(c,f,dark,.32);
  c.restore();
  // tufts of grass, or a few tips through the snow
  for (let i = 0; i < (snow ? 10 : 34); i++) {
    const x = -40 + R()*190,y = (x < 0 ? -x*.17 : -Math.min(8,x*.1)) + 2 + R()*10;
    if (snow || x < -34 || x > 6) for (const q of [-1,0,1.2]) { g.moveTo(x + q*.5,y); g.lineTo(x + q*1.1,y - 1.7 + Math.abs(q)*.5); }
  }
  line(c,g,teal,.6,.45);
  // foam, and spray in a storm
  for (let x = -76; x < 150; x += 5 + R()*16) {
    const l = 2 + R()*7,q = 21.4 + R();
    if (free(x,23.4,l)) { foam.moveTo(x - l,23.4); foam.quadraticCurveTo(x,q,x + l,23.6); foam.quadraticCurveTo(x,24.6,x - l,23.4); }
  }
  if (L.kind === "storm") for (let i = 0; i < 46; i++) {
    const a = R()*3.1,q = R()*18,x = -60 + Math.cos(a)*q,y = 22 - Math.sin(a)*q,r = .3 + R()*(1.5 - q/18);
    if (free(x,y,r)) { foam.moveTo(x,y); foam.arc(x,y,r,0,7); }
  }
  fill(c,foam,t(PAPER,.5),.92);
}

function paintTower(c,L,lit) {
  const t = (k,f = .72) => L.t(k,f),white = t(L.kind === "storm" ? [240,242,248] : [255,253,248],.5),shadow = t([132,146,200]),rim = t(SLATE);
  const coral = t([236,111,91],.5),red = t([184,60,62]),snow = L.kind === "snow",pane = L.lamp ? "#FFE28A" : t([96,124,164]);
  const shade = r => fade(c,r,0,-r,0,ink(shadow,0),ink(shadow,0),ink(shadow,.5),ink(shadow,.42));
  wash(c,P("M18 1V-8H38V1Z"),mix(white,shadow,.16),rim);
  wash(c,P("M32-12V-17.4H35.2V-12Z"),t([220,160,144]),rim);
  wash(c,P("M15.8-7.4L20.6-15.2Q28-14.6 35.6-15.4L40.2-7.8Q28-7 15.8-7.4Z"),snow ? white : fade(c,16,0,40,0,t([112,132,174]),t([156,172,204])),rim,.7);
  fill(c,P("M22-5.4H25.2V-2H22ZM31-5.4H34.2V-2H31Z"),pane);
  // the tower, mirrored to the light
  c.scale(lit,1);
  const tower = P("M-11 .6Q-9.4-16-8.4-38L-7-70H7L8.4-38Q9.4-16 11 .6Q0 2.6-11 .6Z");
  c.save(); wash(c,tower,white,rim,.6); c.clip(tower);
  wash(c,P("M-12-29Q0-31.6 12-28.6V-47.4Q0-50.6-12-47.6Z"),fade(c,0,-49,0,-29,mix(coral,white,.2),coral,mix(coral,red,.3)),red,.6);
  c.fillStyle = shade(11); c.fillRect(-12,-72,24,76);
  fill(c,P("M-12 4H-4.4L-4.8-18-3.1-36-3.6-54-2.9-72H-12Z"),shadow,.22);
  c.restore();
  wash(c,P("M-3 1.4V-6A3 3 0 0 1 3-6V1.4Z"),t([104,126,170]),rim,.7);
  fill(c,P("M-.9-18V-21.4A1.4 1.4 0 0 1 1.9-21.4V-18ZM-1.8-58V-61.4A1.4 1.4 0 0 1 1-61.4V-58Z"),pane);
  // lantern room
  if (L.lamp) spot(c,0,-82,24,[255,226,138],.6);
  const glass = t([150,186,214]);
  c.fillStyle = L.lamp ? fade(c,-5,0,5,0,"#FFD36E","#FFFBE2","#FFD36E") : fade(c,-5,0,5,0,glass,t([240,248,250]),glass);
  c.fillRect(-5,-88.5,10,12.5);
  const corbel = P("M-7-69.6L-10.4-73.6H10.4L7-69.6Z"),dome = P("M-7.6-88Q-5.6-96.4 0-97.4Q5.6-96.4 7.6-88Q0-89.4-7.6-88Z");
  wash(c,corbel,white,rim,.6); fill(c,corbel,shade(10));
  fill(c,P("M-11.4-75.6H11.4V-73.4H-11.4Z"),snow ? white : t([92,112,156]));
  line(c,P("M-10.8-75V-81M-7.2-75V-81M-3.6-75V-81M3.6-75V-81M7.2-75V-81M10.8-75V-81M-11-81H11M-5-76V-88.6M-1.7-76V-88.6M1.7-76V-88.6M5-76V-88.6M0-96V-104"),t([66,86,132]),.9,.7);
  wash(c,dome,snow ? white : coral,snow ? rim : red,.7); fill(c,dome,shade(7.6));
  fill(c,P("M-1.5-98.4A1.5 1.5 0 1 1 1.5-98.4A1.5 1.5 0 1 1-1.5-98.4Z"),coral);
}

// The two arms of the light, 1 straight line; the left one fades out at its reach, or is left out
function paintBeam(c,x,y,S,L,reach) {
  c.layer({ filter: `blur(${1.6*S}px)` },() => {
    const k = L.night ? [255,238,176] : [255,222,132];
    for (const [l,dy,all] of [[-reach,.33,165*S],[120*S,-.33,120*S]]) if (Math.abs(l) > 30*S) for (const [f,a] of [[.2,.6],[.09,.8]]) {
      const z = Math.abs(l),g = c.createRadialGradient(x,y,0,x,y,z);
      [1,.42,.14,0].forEach((v,i) => g.addColorStop([0,.3,.6,1][i],ink(k,a*v ** (z/all))));
      fill(c,trace([[x,y - 3*S],[x + l,y + (dy - f)*z],[x + l,y + (dy + f)*z],[x,y + 3*S]]),g);
    }
  });
}


// ---- The other styles: same frames and words, another picture ----
const hex = s => [1,3,5].map(i => parseInt(s.slice(i,i + 2),16));
const phaseOf = d => PHASE[d.phase] ? d.phase : "day";
// near ground of the cut paper and of the pixels, by phase; under snow
const NEAR = {
  paper: { dawn: ["#F8E6DC","#F8F1F2"],day: ["#F4EDD8","#F7F9FC"],dusk: ["#F7DCCB","#F2E6F0"],night: ["#1C284F","#2B3A6C"] },
  pixel: { dawn: ["#D3E3B4","#EFEDF5"],day: ["#B9DE94","#EDF4FB"],dusk: ["#E6C79C","#E6DCEE"],night: ["#1B3348","#2C3D6E"] }
};
const nearOf = d => NEAR[d.style] ? NEAR[d.style][phaseOf(d)][d.kind === "snow" ? 1 : 0] : null;
function plainOf(L) { return mix(L.sky[0],L.sky[1],L.night ? .25 : .7); }
let FLAT = false,PIXEL = false;

const freeOf = calm => (px,py,m = 0) => !calm.some(q => px + m > q[0] && px - m < q[2] && py > q[1] && py < q[3]);
function rim(c,w,h,k) { c.layer({ filter: "blur(9px)" },() => { c.strokeStyle = k; c.lineWidth = 80; c.strokeRect(-64,-64,w + 128,h + 128); }); }

// A sheet of paper: soft shadow that falls to the light's far side, the sheet, a lit cut edge
function sheetOf(c,p,k,L,z = 1) {
  const sh = L.night ? [4,8,30] : [52,48,92];
  for (let i = 5; i > 0; i--) at(c,-i*.35*z,-i*.8*z,1,() => fill(c,p,sh,.055));
  fill(c,p,k);
  c.save(); c.clip(p); at(c,.3,.7,1,() => line(c,p,mix(Array.isArray(k) ? k : PAPER,[255,255,255],L.night ? .25 : .6),.8,1.1)); c.restore();
}
const CLOUD = "M-15 0A6 6 0 0 1-14.5-11A8.5 8.5 0 0 1-1-16.5A10 10 0 0 1 14.5-10.5A5.4 5.4 0 0 1 15 0Z";

function paperScene(c,w,h,L,{ x,b,S,up,low,calm,words: [wx,wy] }) {
  const free = freeOf(calm),snow = L.kind === "snow",r = up.r,near = hex(L.near);
  const sun = L.low ? { x: low,y: b - r*.5,r: r*1.1 } : { x: Math.min(up.x,w - r*1.5),y: up.y + 4,r };
  c.seed(21); R = () => c.random();
  c.fillStyle = fade(c,0,0,0,b,L.sky[0],mix(L.sky[0],L.sky[1],.8),L.sky[2]); c.fillRect(-40,-40,w + 80,h + 80);
  if (L.night && L.open) {
    const p = P();
    for (let i = 0; i < 44; i++) { const px = R()*w,py = R()*b*.8,q = .5 + R()*.9; if (free(px,py,3)) { p.moveTo(px,py); p.arc(px,py,q,0,7); } }
    fill(c,p,"#FFF3CF");
  }
  // sun or moon: discs, one on the other
  if (L.open) {
    const disc = q => { const p = P(); p.arc(sun.x,sun.y,sun.r*q,0,7); return p; },[a,z] = L.orb;
    if (!L.low) for (const [q,t] of [[2.3,.22],[1.6,.45]]) sheetOf(c,disc(q),mix(L.sky[1],L.glow,L.night ? t*.5 : t),L,.5);
    if (L.night) at(c,sun.x,sun.y,sun.r*.1,() => sheetOf(c,P(MOON),a,L,.8)); else { sheetOf(c,disc(1),mix(a,z,.35),L,.6); fill(c,disc(.7),a,.55); }
  }
  // ridges: each nearer one is darker and lower, all rise toward the right, where no word stands
  const far = L.night ? [[70,88,146],[52,68,122],[38,54,100],[30,58,84]] : [[176,204,212],[128,176,180],[86,144,140],[52,108,100]];
  const flatH = Math.max(3,Math.min(24*S,b - wy - 8));
  far.forEach((k0,i) => {
    const k = snow ? mix(L.t(k0),L.night ? [150,166,214] : [240,244,252],.62 - i*.12) : mix(L.t(k0,.9),L.veil,L.open ? 0 : .3 - i*.08);
    const H = [66,50,34,20][i]*S,pts = [[-44,h + 44]],top = u => {
      const e = ease(wx - 24,wx + (w - wx)*.55,u),n = c.noise(u*(.018 + i*.005)/S + i*9,i*5 + 2),m = c.noise(u*.06/S + i*4,i + 30);
      return b + 6*S - Math.max(0,Math.min(flatH*(.75 - i*.13),flatH) + (H - flatH*.6)*e*(1 + n*.75) + m*3*S);
    };
    for (let u = -44; u <= w + 44; u += 4) pts.push([u,top(u)]);
    pts.push([w + 44,h + 44]);
    sheetOf(c,trace(pts),k,L);
    // pines and a cottage on the nearest ridges
    if (i > 1) for (const q of i > 2 ? [-.72,-.5,.5,.72,1] : [-.3,.12,.36,.86]) {
      const px = x + q*44*S,py = top(px) + 3,z = S*(i > 2 ? .92 : .62)*(1 + (q*7 % 1)*.12);
      if (free(px,py - 20*z,9*z)) at(c,px,py,z,() => {
        fill(c,P("M-1.3 0V-5H1.3V0Z"),L.t([120,84,70]));
        const g = snow ? mix(k,[255,255,255],.45) : mix(k,L.night ? [14,34,54] : [22,78,72],.55);
        for (const s of ["M0-15L9-3H-9Z","M0-22L7.4-10H-7.4Z","M0-29L5.4-17H-5.4Z"]) sheetOf(c,P(s),g,L,.4);
      });
    }
    if (i === 3) at(c,x,top(x) + 3,S*1.05,() => {
      sheetOf(c,P("M10-24V-33H14V-20Z"),L.t([176,92,80]),L,.4);
      sheetOf(c,P("M-13 2V-15H15V2Z"),L.t([255,246,230],.6),L,.5);
      sheetOf(c,P("M-18-13L1-29L20-13Z"),snow ? L.t([252,253,255],.5) : L.t([222,98,78],.6),L,.7);
      const lit = L.lamp || !L.open;
      if (lit) spot(c,1,-7,20,[255,214,120],.4);
      fill(c,P("M-9.5-11H-3.5V-4.5H-9.5ZM5.5-11H11.5V-4.5H5.5Z"),lit ? "#FFD970" : L.t([112,150,176]));
      fill(c,P("M-1.6 2V-7.5A2.6 2.6 0 0 1 3.6-7.5V2Z"),L.t([122,78,72]));
    });
  });
  // clouds hang before the ridges, the largest at the sun
  const puff = (px,py,z,k) => at(c,px,py,z,() => sheetOf(c,P(CLOUD),k,L,.6/Math.max(.6,z)));
  const ck = mix(L.cloud,L.night ? [120,134,186] : [255,255,255],L.night ? .25 : .55),dk = mix(ck,L.night ? [30,40,84] : [116,130,176],.4),cr = Math.max(.8,r/17);
  if (L.kind === "partly") puff(L.low ? w - 40*cr : sun.x - r*.5,L.low ? up.y + 14 : sun.y + r*1.15,cr*.95,ck);
  else if (!L.open && L.kind !== "fog") {
    puff(w - 18*cr,up.y + 2*cr,cr*1.25,dk); puff(w - 44*cr*Math.min(1,(w - wx)/80),up.y + 17*cr,cr*1.05,ck);
    if (w - wx > 130) puff(wx + 34,up.y + 6,cr*.75,mix(ck,dk,.4));
  }
  if (L.kind === "storm") at(c,w - 30*cr,up.y + 16*cr,cr*1.5,() => sheetOf(c,P("M2 0L-6 13H-1L-5 25L7 9H1L6 0Z"),[255,206,84],L,.5));
  if (L.kind === "rain" || L.kind === "storm" || snow) {
    const p = P(),fl = P();
    for (let i = 0; i < 64; i++) {
      const px = R()*(w + 10),py = up.y + 22 + R()*(h - up.y),q = 1.5 + R()*1.5;
      if (!free(px,py,7) || (L.kind !== "snow" && py > b + 14*S)) continue;
      if (!snow) { p.moveTo(px,py - q*3); p.quadraticCurveTo(px + q*1.7,py,px,py + q*.9); p.quadraticCurveTo(px - q*1.7,py,px,py - q*3); }
      else if (i % 4) { p.moveTo(px,py); p.arc(px,py,q*.75,0,7); }
      else for (let a = 0; a < 3; a++) { const s = Math.sin(a*1.047)*q*1.9,t = Math.cos(a*1.047)*q*1.9; fl.moveTo(px - s,py - t); fl.lineTo(px + s,py + t); }
    }
    const k = snow ? [255,255,255] : L.night ? [140,176,232] : [66,122,184];
    at(c,-.5,1.1,1,() => fill(c,p,[40,50,96],.18)); fill(c,p,k); line(c,fl,k,1,1.1);
  }
  // the nearest sheet carries the words
  const pts = [[-44,h + 44]];
  for (let u = -44; u <= w + 44; u += 6) pts.push([u,b + 12*S - 5*S*ease(wx,w,u) + c.noise(u*.014,77)*4*S]);
  pts.push([w + 44,h + 44]);
  sheetOf(c,trace(pts),near,L,1.2);
  if (L.kind === "fog") for (const [px,py,q,a] of [[.72,-34,.36,.8],[.95,-20,.3,.7],[.62,-7,.34,.75]]) {
    const p = P(),l = w*q,y = b + py*S; p.roundRect ? p.roundRect(px*w - l/2,y - 4*S,l,8*S,4*S) : p.rect(px*w - l/2,y - 4*S,l,8*S);
    c.globalAlpha = a; fill(c,p,L.night ? [150,164,204] : [255,255,255]); c.globalAlpha = 1;
  }
  for (const k of [PAPER,SLATE]) { const p = P(); for (let i = 0; i < w*h/220; i++) p.rect(R()*w,R()*h,.7 + R(),.5); fill(c,p,k,L.night ? .1 : .3); }
  rim(c,w,h,L.near);
}

// Pixel village: all on a grid of q dp
function pixelScene(c,w,h,L,{ x,b,S,up,low,calm,words: [wx,wy] }) {
  const q = 3,free = freeOf(calm),snow = L.kind === "snow",near = hex(L.near),g = v => Math.round(v/q)*q,B = g(b + 8*S);
  c.seed(8); R = () => c.random();
  const px = (p,u,v,n = 1,m = 1) => p.rect(u,v,n*q + .15,m*q + .15);
  // sky in bands, a woven row between two of them
  const n = 7,k = t => t < .5 ? mix(L.sky[0],L.sky[1],t*2) : mix(L.sky[1],L.sky[2],t*2 - 1),bh = B/n;
  for (let i = 0; i < n; i++) {
    const y = i ? g(i*bh) : -42; c.fillStyle = ink(k(i/(n - 1))); c.fillRect(-42,y,w + 84,B - y + 6);
    if (i) { const p = P(); for (let u = -42; u < w + 42; u += 2*q) { px(p,u,y - q); if (u % 4*q === 0) px(p,u + q,y - 3*q); } fill(c,p,k(i/(n - 1))); }
  }
  if (L.night && L.open) { const p = P(); for (let i = 0; i < 46; i++) { const u = g(R()*w),v = g(R()*B*.75); if (free(u,v,5)) px(p,u,v); } fill(c,p,"#FFF1C4"); }
  const disc = (cx,cy,r,test = () => true) => {
    const p = P(); cx = g(cx); cy = g(cy);
    for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) if (u*u + v*v <= (r + .3)*(r + .3) && test(u,v)) px(p,cx + u*q,cy + v*q);
    return p;
  };
  const r = Math.round(up.r/q*.95),[oa,oz] = L.orb;
  if (L.open) {
    const cx = L.low ? low : Math.min(up.x,w - (r + 3)*q),cy = L.low ? B - r*q*.7 : up.y + 3;
    if (L.night) { fill(c,disc(cx,cy,r,(u,v) => (u + r*.55) ** 2 + (v + r*.35) ** 2 > r*r*.85),oa); }
    else { fill(c,disc(cx,cy,r + 2,(u,v) => (u + v) % 2 === 0),L.glow,.75); fill(c,disc(cx,cy,r),mix(oa,oz,.55)); fill(c,disc(cx - q,cy - q,r - 1),oa); }
  }
  // clouds: three lobes on a flat base, lit above and shaded below
  const cloud = (cx,cy,z,kk) => {
    const a = P(),d = P(); cx = g(cx); cy = g(cy);
    for (let u = -9*z; u <= 9*z; u++) {
      const t = Math.round(Math.max(0,...[[-5,3.2],[-.5,5.6],[5,3.8]].map(([m,s]) => Math.sqrt(Math.max(0,(s*z) ** 2 - (u - m*z) ** 2)))));
      if (t) { px(a,cx + Math.round(u)*q,cy - t*q,1,t); px(d,cx + Math.round(u)*q,cy - q*Math.min(t,Math.max(1,Math.round(1.3*z))),1,Math.min(t,Math.max(1,Math.round(1.3*z)))); }
    }
    fill(c,a,kk); fill(c,d,mix(kk,L.night ? [30,40,90] : [110,126,176],.35));
  };
  const ck = mix(L.cloud,L.night ? [112,126,178] : [255,255,255],L.night ? .3 : .5),dk = mix(ck,L.night ? [34,44,88] : [120,134,178],.35),z = Math.max(1,Math.round(up.r/18*2)/2);
  if (L.kind === "partly") cloud(L.low ? w - 34*z : Math.min(up.x,w - 30) - 9,up.y + 24*z,z,ck);
  else if (!L.open && L.kind !== "fog") { cloud(w - 14*z,up.y + 6,z*1.2,dk); cloud(w - 34*z,up.y + 21*z,z,ck); if (w - wx > 130) cloud(wx + 34,up.y + 9,.8,mix(ck,dk,.5)); }
  if (L.kind === "storm") { const p = P(); [[3,0],[2,1],[1,2],[1,3],[2,3],[3,3],[2,4],[1,5],[0,6],[0,7]].forEach(([u,v]) => px(p,g(w - 34*z) + u*q,g(up.y + 22*z) + v*q,2)); fill(c,p,"#FFD75A"); }
  // hills in steps
  const flatH = Math.max(3,Math.min(27*S,b - wy - 6)),hill = L.night ? [[58,78,132],[38,62,104],[30,66,82]] : [[150,190,206],[116,176,150],[92,160,96]];
  const topOf = (u,i) => {
    const e = ease(wx - 20,wx + (w - wx)*.5,u),m = c.noise(u*(.02 + i*.004)/S + i*7,i*3 + 11);
    return g(B - Math.max(0,Math.min(flatH,flatH*(.9 - i*.25)) + ([48,32,16][i]*S - flatH*.5)*e*(1 + m*.8)));
  };
  hill.forEach((k0,i) => {
    const kk = snow ? mix(L.t(k0),L.night ? [130,148,204] : [244,248,255],.7 - i*.06) : mix(L.t(k0,.8),L.veil,L.open ? 0 : .26),p = P(),t = P(),s = P();
    for (let u = -42; u < w + 42; u += q) {
      const y = topOf(u,i); px(p,u,y,1,(B - y)/q + 2); px(t,u,y); if (R() < .16 && B - y > 4*q) px(s,u,y + g(q + R()*(B - y - 3*q)));
    }
    fill(c,p,kk); fill(c,t,mix(kk,[255,255,255],L.night ? .14 : .32)); fill(c,s,mix(kk,[20,50,70],.18));
  });
  // near ground, woven into its edge
  c.fillStyle = L.near; c.fillRect(-42,B,w + 84,h - B + 44);
  const e = P(),tuft = P(),fl = P();
  for (let u = -42; u < w + 42; u += q) if ((u/q & 1) === 0) px(e,u,B - q);
  fill(c,e,near);
  for (let i = 0; i < 60; i++) { const u = g(R()*w),v = g(B + 3 + R()*(h - B)); if (!free(u,v,8)) continue; px(i % 3 || snow ? tuft : fl,u,v); if (i % 2) px(tuft,u + q,v - q); }
  fill(c,tuft,mix(near,L.night ? [120,150,190] : [44,116,90],.35)); fill(c,fl,L.t([240,110,110],.6));
  // pines
  const pine = (cx,z) => {
    const y0 = B + q,a = P(),l = P(),m = P(); cx = g(cx); px(m,cx,y0 - 2*q,1,2);
    for (let v = 0; v < 4*z; v++) { const half = Math.floor((v % 4 + v/3)/2 + .5); px(a,cx - half*q,y0 - (2 + 4*z - v)*q,half*2 + 1); if (v % 4 < 2 || snow) px(l,cx - half*q,y0 - (2 + 4*z - v)*q,Math.max(1,half)); }
    fill(c,m,L.t([112,78,66])); fill(c,a,L.t([38,104,84],.9)); fill(c,l,snow ? L.t([255,255,255],.4) : L.t([84,156,104],.9));
  };
  const z2 = S > .85 ? 1 : .8,X = g(x - 4);
  for (const [o,s] of [[-36,3],[34,4],[48,3],[-48,2],[62,4]]) if (free(x + o*S,B - 10,10)) pine(x + o*S,Math.max(2,Math.round(s*z2)));
  // cottage, 13 wide: wall, roof, door, windows that glow, smoke
  const H = (k0,...bs) => { const p = P(); for (const [u,v,a,m] of bs) px(p,X + u*q,B + (v + 1)*q,a,m); fill(c,p,k0); };
  const lit = L.lamp || !L.open,wall = L.t([255,240,214],.7),roof = snow ? L.t([252,253,255],.4) : L.t([224,92,76],.7);
  if (lit) spot(c,X + 2*q,B - 3*q,34,[255,210,110],.45);
  H(L.t([150,82,74]),[4,-13,2,5]); H(mix(ck,[255,255,255],.3),[5,-15,1,1],[6,-17,2,1],[8,-19,2,1]);
  H(wall,[-5,-6,13,6]); H(mix(wall,[120,110,160],.3),[-5,-6,13,1],[6,-5,2,5]);
  H(roof,[-6,-7,15,1],[-5,-8,13,1],[-4,-9,11,1],[-3,-10,9,1],[-1,-11,5,1]); H(mix(roof,[70,30,70],.25),[-6,-7,15,1]);
  H(L.t([122,74,66]),[0,-4,3,4]); H(lit ? "#FFD65C" : L.t([110,166,206]),[-4,-4,2,2],[5,-4,2,2]);
  // weather in pixels
  if (snow || L.kind === "rain" || L.kind === "storm") {
    const p = P(); for (let i = 0; i < 90; i++) { const u = g(R()*w),v = g(up.y + 24 + R()*(h - up.y)); if (free(u,v,7)) px(p,u,v,1,snow ? 1 : 3); }
    fill(c,p,snow ? "#FFFFFF" : L.night ? [140,180,240] : [58,116,190],snow ? 1 : .85);
  }
  if (L.kind === "fog") for (let i = 0; i < 9; i++) { const u = g(wx + R()*(w - wx)),v = g(B - 44*S + i*5*S),p = P(); if (free(u,v,3)) px(p,u - 24,v,18 + Math.round(R()*10),1); fill(c,p,L.night ? [150,166,210] : [255,255,255],.75); }
  rim(c,w,h,L.near);
}

// Plain: one large sign on calm color
function plainScene(c,w,h,L,{ b,words: [wx,wy] }) {
  const k = hex(L.near); c.seed(3); R = () => c.random();
  c.fillStyle = fade(c,0,0,0,h,k,k,mix(k,L.sky[2],.35)); c.fillRect(-40,-40,w + 80,h + 80);
  // narrow cells have their room under the words
  const slim = w < 200,room = h > 250 ? h - 84 - wy : 0;
  const s = slim ? Math.max(3,Math.min(5.6,room/21)) : Math.min((w - wx - 14)/21,(b - 4)/20);
  const cx = slim ? w - 14 - s*10 : (wx + w)/2 - 2,cy = slim ? room ? wy + room/2 + 2 : h*.6 : b*.53 + 6;
  for (const [q,a] of [[21,.1],[15,.14]]) { const p = P(); p.arc(cx,cy,q*s,0,7); fill(c,p,L.night ? [150,170,230] : [255,255,255],L.night ? a*.5 : a*1.5); }
  c.layer({ shadowColor: L.night ? "rgba(4,8,30,.5)" : "rgba(40,60,120,.3)",shadowBlur: 2.2*s,shadowOffsetY: .9*s },() => sign(c,cx,cy,s,L.kind,L.night,L));
  rim(c,w,h,L.near);
}
const SCENES = { paper: paperScene,pixel: pixelScene,plain: plainScene };

// Digits of 5 x 7 pixels for the pixel village
const BITS = {
  "0": "01110100011001110101110011000101110","1": "00100011000010000100001000010001110","2": "01110100010000100010001000100011111","3": "11111000100010000010000011000101110",
  "4": "00010001100101010010111110001000010","5": "11111100001111000001000011000101110","6": "00110010001000011110100011000101110","7": "11111000010001000100010000100001000",
  "8": "01110100011000101110100011000101110","9": "01110100011000101111000010001001100","−": "00000000000000011111000000000000000","–": "00000000000000011111000000000000000" };
function pixelNumber(c,t,x,y,cell) {
  const p = P(); [...t].forEach((ch,i) => [...BITS[ch]].forEach((v,j) => { if (v === "1") p.rect(x + (i*6 + j % 5)*cell,y - (7 - Math.floor(j/5))*cell,cell + .1,cell + .1); }));
  c.fill(p); c.lettering(t,x,y - 7*cell,(t.length*6 - 1)*cell,7*cell);
}
// x tower, b horizon, S scale, up and low the sun's places, calm the boxes of the words, n samples,
// words: they end at this x and y, and the left arm of the beam fades out before them if it does not pass below
function scene(c,w,h,L,{ x,b,S,up,low,calm,n,words: [wx,wy] }) {
  const r = up.r,sun = L.low ? { x: low,y: b - r*.35,r: r*1.1 } : up,lit = sun.x > x ? 1 : -1,snow = L.kind === "snow";
  const free = (px,py,m = 0) => !calm.some(q => px + m > q[0] && px - m < q[2] && py > q[1] && py < q[3]);
  c.seed(54); R = () => c.random();
  paintSky(c,w,b,S,L,sun,n*.74);
  if (L.night && L.open) {
    const p = P();
    for (let i = 0; i < 60; i++) {
      const q = R(),px = R()*w,py = R()*b*.9;
      if (free(px,py,3)) { p.moveTo(px,py); p.arc(px,py,.35 + q*q*.9,0,7); }
    }
    fill(c,p,"#FFFAE8");
  }
  if (L.open) paintOrb(c,L,sun);
  if (L.kind !== "clear" && L.kind !== "fog") {
    if (!L.open || !L.low) paintCloud(c,low - r,b - 9*S,r*2.1,.6,33,L,-1);
    if (!L.open) { paintCloud(c,up.x + r*.9,up.y - r*.1,r*2.5,.85,12,L,-1); paintCloud(c,up.x - r*.6,up.y + r*1.5,r*2.1,.9,21,L); }
    const m = L.night && L.open ? .7 : .2;
    paintCloud(c,up.x + r*m,up.y + r*(.9 + m*.7),r*2,1,5,L);
  }
  if (L.kind === "storm" && free(low + r,b - r,r*.5)) {
    spot(c,low + r,b - r,r*2,[255,240,190],.7);
    at(c,low + r,b - r*1.9,r/52,() => {
      line(c,P("M6 0L-4 24L3 28L-6 55L0 58L-9 100"),"#FFE9A8",1,6);
      line(c,P("M6 0L-4 24L3 28L-6 55L0 58L-9 100M3 28L13 41L12 50L19 60"),"#FFFDF0",1,2.6);
    });
  }
  paintSea(c,w,h,b,S,L,sun,n*.26,free);
  const lamp = b - 90*S;
  if (L.beam) paintBeam(c,x,lamp,S,L,lamp + (x - wx)*.13 - 5*S > wy ? 165*S : Math.min(165*S,x - wx));
  at(c,x,b - 8*S,S,() => { paintLand(c,L,lit,(u,v,m) => free(x + u*S,b + (v - 8)*S,m*S)); paintTower(c,L,lit); });
  // rain or snow
  if (snow || L.kind === "rain" || L.kind === "storm") for (const pass of [0,1]) {
    const p = P();
    for (let i = 0; i < 70; i++) {
      const px = R()*(w + 20) - 5,py = R()*h,q = R(),l = (6 + q*9)*S;
      if (!free(px,py,6)) continue;
      p.moveTo(px,py);
      if (snow) p.arc(px,py,(.7 + q*q*1.6)*S,0,7); else p.lineTo(px - l*.3,py + l);
    }
    if (snow) fill(c,p,pass ? PAPER : L.t([226,233,246],.5),.92);
    else line(c,p,L.night ? [170,190,230] : pass ? PAPER : [72,104,152],.55,.9);
  }
  // fog over horizon, headland and foot of the tower
  if (L.kind === "fog") for (const [px,py,q,a] of [[.1,0,.62,.9],[.62,-16,.4,.75],[.95,6,.5,.85],[.5,12,.55,.7]])
    spot(c,px*w,b + py*S,q*w,L.night ? [120,136,178] : [247,246,244],a,false,.14/q*S);
  for (const k of [PAPER,SLATE]) {
    const p = P();
    for (let i = 0; i < w*h/170; i++) p.rect(Math.round(R()*w*5)/5,Math.round(R()*h*5)/5,.8,.7);
    fill(c,p,k,k === PAPER ? L.night ? .14 : .5 : .2);
  }
  // the edges run out into the ground
  c.layer({ filter: "blur(9px)" },() => { c.strokeStyle = L.ground; c.lineWidth = 80; c.strokeRect(-62,-62,w + 124,h + 124); });
}

// A line of text: smaller down to min, then narrow or 2 lines, then "…"; gives its last baseline
function label(c,s,x,y,size,max,min = size,lines = 1) {
  s = String(s || "");
  const set = (z,f = "") => { c.font = `600 ${size = z}px sans-serif${f}`; },over = q => c.measureText(q).width > max;
  for (set(size); over(s) && size > min;) set(size - 1);
  const ws = s.split(/(?<=[ -])/);
  if (over(s) && (lines < 2 || ws.some(over))) set(size,"-condensed");
  if (over(s) && lines > 1) {
    let one = ws.shift(),n = one.length;
    if (over(one)) { while (over(one.slice(0,n) + "-")) n--; ws.unshift(one.slice(n)); one = one.slice(0,n) + "-"; }
    else while (ws.length && !over(one + ws[0])) one += ws.shift();
    if (ws.length) { c.fillText(one.trim(),x,y); y += size*1.2; s = ws.join(""); }
  }
  if (over(s)) { while (s && over(s + "…")) s = s.slice(0,-1); s += "…"; }
  c.fillText(s,x,y);
  return y;
}
// The width of a text: phones draw the degree sign .38 wide, but measure it wider
const span = (c,s,z) => c.measureText(s.replace("°","")).width + (s.includes("°") ? z*.38 : 0);
// The answer: its degree sign is painted, so that it and the unit letter stand right in each font
function answer(c,d,x,y,size,max,dir) {
  const t = d.temp.replace("°",""),bits = PIXEL && [...t].every(ch => BITS[ch]),cell = () => size*.711/7;
  let u,tw,all;
  const unit = () => { c.letterSpacing = "0px"; c.font = `600 ${u = Math.max(14,size*.33)}px sans-serif`; };
  do {
    unit(); all = c.measureText(d.unit).width + size*.39;
    c.font = `500 ${size}px sans-serif`; c.letterSpacing = `${-size/30}px`; all += tw = bits ? (t.length*6 - 1)*cell() : c.measureText(t).width;
  } while (all > max && size--);
  if (dir < 0) x -= d.unit ? all : tw;
  c.textAlign = "left"; if (bits) pixelNumber(c,t,x + 1,y,cell()); else c.fillText(t,x,y,tw);
  if (d.unit) {
    const p = P(); p.arc(x + tw + size*.2,y - size*.591,size*.095,0,7); line(c,p,c.fillStyle,1,size*.068);
    unit(); c.fillText(d.unit,x + tw + size*.39,y - size*.711 + u*.711);
  }
  c.letterSpacing = "0px"; c.textAlign = dir > 0 ? "left" : "right";
}
function highLow(c,d,x,y,size,dir) {
  label(c,d.high,x,y,size,90); label(c,d.low,x + dir*(span(c,d.high,size) + size*.85),y,size,90);
}
const side = d => d.rtl ? -1 : 1;
// Shared start: the scene, mirrored for scripts from the right, then the ink
function begin(c,w,h,d,o) {
  const L = air(d),dir = side(d);
  c.save(); if (dir < 0) { c.translate(w,0); c.scale(-1,1); }
  FLAT = !!SCENES[d.style]; PIXEL = d.style === "pixel"; L.near = groundOf(d);
  (SCENES[d.style] || scene)(c,w,h,L,o); c.restore();
  c.fillStyle = ink(L.ink); c.textAlign = dir < 0 ? "right" : "left";
  return { L,dir,X: v => dir < 0 ? w - v : v };
}

// A sign of the weather, 20 units wide
function sign(c,x,y,s,kind,moon,L) {
  const part = kind === "partly",pale = FLAT && !L.night && s < 2; // small clouds on a light sheet need more tone
  const k = { rain: [164,180,208],storm: [146,156,190],cloudy: pale ? [172,186,212] : [226,230,240] }[kind] || (pale ? [184,198,222] : PAPER);
  const round = () => { const p = P(); p.arc(0,0,10,0,7); return p; };
  const drop = L.night ? [156,200,244] : [44,104,170];
  at(c,x,y,s,() => {
    c.lineCap = "round";
    if (part || kind === "clear") at(c,part ? 3.4 : 0,part ? -3.6 : 0,part ? .64 : .8,() =>
      wash(c,moon ? P(MOON) : FLAT ? round() : blob(c,0,0,10,3),fade(c,-9,-9,9,9,moon ? "#FFF3C8" : "#FFD967",moon ? "#F6CE86" : "#F79A50"),moon ? [176,128,84] : [214,106,50],.75));
    if (kind === "fog") line(c,P("M-7-5Q-2-7.6 1-5T6-5M-9.5 0Q-4-2.6 0 0T9.5 0M-5 5Q-1 2.4 2 5T8 5"),L.night ? [214,222,240] : [92,116,156],1,1.9);
    else if (kind !== "clear") at(c,part ? -1.4 : 0,part ? 5 : kind === "cloudy" ? 3.6 : 1.4,part ? .82 : 1,() =>
      wash(c,P("M-7.2 0C-12-1-10-6.6-5.4-5.2C-4-11.2 3.6-11.4 4.4-5.6C10.6-6.6 11.4 0 6.8 0Z"),fade(c,0,-10,0,0,mix(k,PAPER,pale ? .2 : .6),k),[70,92,142],.8));
    if (kind === "rain") line(c,P("M-4.2 4.6L-5.8 9M.4 4.6L-1.2 9M5 4.6L3.4 9"),drop,1,1.9);
    if (kind === "snow") for (const [q,v] of [[-5,6],[0,9],[5,6]]) at(c,q,v,1,() => line(c,P("M0-2V2M-1.7-1L1.7 1M-1.7 1L1.7-1"),drop,1,.9));
    if (kind === "storm") wash(c,P("M1.4-1L-3.6 5.4L-.4 5L-2 10.6L4.2 3.2L.8 3.4L3.4-1Z"),"#FFC44E",[206,96,50],.8);
  });
}
// A row of hours or days: name, sign, temperature (or high and low, in 1 size for all days)
function row(c,w,y,list,{ L,dir,X }) {
  const cw = (w - 24)/list.length;
  let s = 13.5,gap = 7,z = "";
  const set = (v,q = s) => { c.font = `${v} ${q}px sans-serif${z}`; };
  const pair = q => { set(700); const a = span(c,q.hi,s) + gap; set(500); return [a,a + span(c,q.lo,s)]; };
  if (list.some(q => q.hi && pair(q)[1] > cw - 13)) { s = 12.5; gap = 5; z = "-condensed"; }
  list.forEach((q,i) => {
    const x = X(12 + (i + .5)*cw);
    sign(c,x,y + 17.5,1.05,q.kind,q.night,L);
    c.fillStyle = ink(L.ink); c.textAlign = "center";
    label(c,q.t,x,y,12.5,cw - 2,12);
    c.textAlign = "left";
    if (!q.hi) { set(600,14.5); return c.fillText(q.temp,x - span(c,q.temp,14.5)/2,y + 43); }
    const [a,all] = pair(q),l = x - all/2;
    c.fillText(q.lo,dir > 0 ? l + a : l,y + 43); set(700); c.fillText(q.hi,dir > 0 ? l : l + all - a + gap,y + 43);
  });
}

function small(c,w,h,d) {
  c.font = "600 14px sans-serif";
  const two = c.measureText(d.sky).width > 112,b = h - (two ? 60 : 48),S = Math.min(.9,(b - 30)/113);
  const f = begin(c,w,h,d,{ x: w - 46,b,S,up: { x: w - 24,y: 40,r: 17 },low: 50,calm: [[0,10,112,88],[0,h - (two ? 46 : 31),112,h + 20]],n: 4700,
    words: [108,92] });
  const y = label(c,d.place,f.X(17),32,15,94,14,2);
  answer(c,d,f.X(17),y + (y > 32 ? 42 : 49),y > 32 ? 46 : 53,88,f.dir);
  label(c,d.sky,f.X(17),h - (two ? 33 : 17),14,112,14,2);
}
function wide(c,w,h,d) {
  const b = h - 46,S = Math.min(1.12,(b - 12)/113);
  const f = begin(c,w,h,d,{ x: w - 118,b,S,up: { x: w - 56,y: 46,r: 23 },low: 146,calm: [[0,8,134,b - 8],[0,h - 34,220,h + 20]],n: 9000,words: [138,108] });
  const y = label(c,d.place,f.X(18),32,16,142,14);
  answer(c,d,f.X(17),y + 49,56,116,f.dir);
  label(c,d.sky,f.X(18),y + 71,15,118,14,2);
  highLow(c,d,f.X(18),h - 17,15,f.dir);
}
function large(c,w,h,d) {
  const hr = d.hours.length ? 62 : 0,dy = d.days.length ? 60 : 0,gap = (h - 300)/10;
  // top: where the reflection of the headland ends, 29*S below the horizon and 5 above the hours
  const top = h - 13 - hr - dy - gap,S = Math.min(1.5,(top - 14)/142),b = top - 29*S;
  const f = begin(c,w,h,d,{ x: w - 104,b,S,up: { x: w - 46,y: Math.max(52,b*.36),r: 24 + S*3 },low: 158,words: [170,136],
    calm: [[0,8,168,Math.min(b - 6,138)],[0,h - 24 - hr - dy - gap,w,h + 20]],n: 16000 });
  let y = label(c,d.place,f.X(20),34,18,150,14);
  answer(c,d,f.X(18),y + 55,64,140,f.dir);
  y = label(c,d.sky,f.X(20),y + 77,16,146,14);
  highLow(c,d,f.X(20),y + 20,14,f.dir);
  row(c,w,h - 58 - (dy && 63 + gap),d.hours.slice(0,6),f);
  row(c,w,h - 58,d.days.slice(0,5),f);
}
function tall(c,w,h,d) {
  const hr = d.hours.length,b = h - (hr ? 100 : 52),S = Math.min(1.12,(b - 74)/113);
  const f = begin(c,w,h,d,{ x: w - 44,b,S,up: { x: w - 30,y: b - 112*S - 2,r: 18 },low: 48,
    calm: [[0,8,112,150],[0,h - (hr ? 76 : 30),w,h + 20]],n: 9000,words: [118,166] });
  let y = label(c,d.place,f.X(17),32,16,w - 32,14);
  answer(c,d,f.X(17),y + 52,57,112,f.dir);
  y = label(c,d.sky,f.X(17),y + 74,15,100,14,2);
  label(c,d.high,f.X(17),y + 20,14,80); label(c,d.low,f.X(17),y + 38,14,80);
  row(c,w,h - 58,d.hours.slice(0,3),f);
}
function flat(c,w,h,d) {
  const b = h - 20;
  const f = begin(c,w,h,d,{ x: w - 62,b,S: (b + 2)/113,up: { x: w - 26,y: 28,r: 13 },low: 160,calm: [[0,0,150,h]],n: 5000,words: [158,80] });
  label(c,d.place,f.X(17),28,15,138,13);
  answer(c,d,f.X(17),76,50,120,f.dir);
}

;return { groundOf, small, wide, tall, large, flat, front, places };
  })(); })();
  // The frame that suits the cell: its width, its least and its most height. What is left of the cell shows the ground around it, which fades into the color of groundOf(d).
  const FRAMES = { small: [170, 160, 200], wide: [340, 160, 200], tall: [170, 300, 400], large: [340, 300, 400], flat: [260, 96, 96] };
  return {
    painted(ctx, d, says, nodeFor = () => null) {
      const { width: W, height: H } = ctx, name = H < 135 && W > 1.6 * H ? 'flat' : W < (W > 1.6 * H ? 285 : 300) ? (H > 1.5 * W ? 'tall' : 'small') : H > 0.72 * W ? 'large' : 'wide';
      const [w, least, most] = FRAMES[name], k = Math.min(W / w, H / least), h = Math.round(Math.min(H / k, most)), left = (W / k - w) / 2, top = (H / k - h) / 2;
      const ground = art.groundOf(d), key = JSON.stringify({ ...d, now: undefined }), told = (place, node) => (globalThis.__place?.(place, !!node), node);
      const all = art.places(name, w, h, d), shown = Math.max(0, ...all.map(one => new Set(all.flatMap(other => (other.name === one.name ? other.index ?? [] : []))).size));
      // All sizes share state.from. Try item 0 first: a size that holds the whole list has no place to page, and shows it from there.
      if (ctx.atFirst && !(ctx.atFirst.fits = shown >= d.total && !all.some(one => /^more$/.test(one.name)))) return null;
      if (!ctx.atFirst && ctx.state?.from > 0 && widget.actions?.more) { const atFirst = {}, whole = widget.render({ ...ctx, atFirst, state: { ...ctx.state, from: 0 } }); if (atFirst.fits) return whole; }
      if (typeof says === 'function') says = says(shown);
      const sheet = (props, draw) => Painting(Modifier.size(W, H), { viewport: [W / k, H / k], ...props }, c => { c.translate(left, top); draw(c); });
      const fade = c => {
        for (let i = 0; i < 64; i++) c.restore();
        for (const [x, y, u, v, ...box] of left > 30 ? [[-8, 0, -38, 0, -left, 0, left, h], [w + 8, 0, w + 38, 0, w, 0, left, h]] : top > 30 ? [[0, -8, 0, -38, 0, -top, w, top], [0, h + 8, 0, h + 38, 0, h, w, top + 1]] : []) {
          c.fillStyle = c.createLinearGradient(x, y, u, v); c.fillStyle.addColorStop(0, 'transparent'); c.fillStyle.addColorStop(1, ground); c.fillRect(...box);
        }
      };
      return CompositionLocalProvider(LocalLayoutDirection.provides(LayoutDirection.Ltr), Box(Modifier.fillMaxSize().background(ground),
        sheet({ key, contentDescription: says }, c => { c.fillStyle = ground; c.fillRect(-left, -top, W / k, H / k); c.save(); c.fillStyle = '#000'; art[name](c, w, h, Object.defineProperty({ ...d }, 'now', { enumerable: false, get() { throw new Error('only front() reads d.now'); } })); fade(c); }),
        art.front && sheet({}, c => art.front(c, name, w, h, d)),
        all.map(({ x, y, w, h, size, ...place }) => told(place.name, nodeFor({ ...place, shown, size: size && size * k, m: Modifier.absoluteOffset((left + x) * k, (top + y) * k).size(w * k, h * k) })))));
    },
  };
})();
// LIVE PART: all below
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  const p = {};
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date(when))) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const WORDS = {
  high: "Yüksek", low: "Düşük", celsius: "C", fahrenheit: "F",
  sunny: "Güneşli", clear: "Açık", partly: "Parçalı bulutlu", cloudy: "Bulutlu", fog: "Sisli",
  drizzle: "Çisenti", freezing: "Donan yağmur", lightRain: "Hafif yağmur", rain: "Yağmurlu", heavyRain: "Yoğun yağmur", showers: "Sağanak",
  sleet: "Karla karışık", lightSnow: "Hafif kar", snow: "Karlı", heavySnow: "Yoğun kar", snowShowers: "Kar sağanağı", storm: "Gök gürültülü", hail: "Dolulu fırtına",
  waiting: "Henüz tahmin yok", locating: "Hava durumu", notFound: "Şehir bulunamadı",
};
const AUTO = "Otomatik";
const STYLES = { "Deniz feneri (suluboya)": "water", "Kâğıt vadi": "paper", "Piksel köy": "pixel", "Sade": "plain" };
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([k, s]) => [k, s.default]));
const cityOf = ctx => { const q = String(settingsOf(ctx).city ?? "").trim(); return !q || /^oto(matik)?$/i.test(q) ? "" : q; }; // "" is: find it by the network

// Weather codes of the WMO: from this one on, what the art paints, the word, another word by day
const CODES = [
  [0, "clear", "clear", "sunny"], [2, "partly", "partly"], [3, "cloudy", "cloudy"], [45, "fog", "fog"],
  [51, "rain", "drizzle"], [56, "rain", "freezing"], [61, "rain", "lightRain"], [63, "rain", "rain"], [65, "rain", "heavyRain"], [66, "rain", "freezing"],
  [68, "snow", "sleet"], [71, "snow", "lightSnow"], [73, "snow", "snow"], [75, "snow", "heavySnow"], [77, "snow", "snow"],
  [80, "rain", "showers"], [82, "rain", "heavyRain"], [85, "snow", "snowShowers"], [95, "storm", "storm"], [96, "storm", "hail"],
];
const codeOf = code => CODES.filter(c => c[0] <= (code ?? 3)).pop();
const wordOf = (code, isDay) => { const c = codeOf(code); return WORDS[(isDay && c[3]) || c[2]]; };
// The symbols of MET Norway as such codes
const SYMBOLS = [[/thunder/, 95], [/sleet/, 68], [/heavysnow/, 75], [/lightsnow/, 71], [/snow/, 73], [/heavyrain/, 65], [/lightrain/, 61], [/rain/, 63], [/fog/, 45], [/partlycloudy/, 2], [/cloudy/, 3], [/./, 0]];

const HOUR = 3600000, GLOW = HOUR * 35 / 60; // dawn and dusk: 35 minutes before and after the sun's edge
const round = v => Math.round(v * 100) / 100;
// Night with no data of the sun: 8 PM to 6 AM
const isLateIn = (at, timeZone) => { const h = +formatOf("en-US", { timeZone, hour: "numeric", hourCycle: "h23" }).format(at); return h < 6 || h >= 20; };
const isLate = (at, ctx) => isLateIn(at, ctx.timeZone);

function zoneOf(reply) {
  try { formatOf("en", { timeZone: reply.timezone }); return reply.timezone; } catch {
    const h = Math.round(reply.utc_offset_seconds / 3600);
    return "Etc/GMT" + (h > 0 ? "-" : "+") + Math.abs(h);
  }
}

async function getJson(url) {
  const reply = await fetch(url);
  if (!reply.ok) throw new Error("HTTP " + reply.status);
  return reply.json();
}

// The town of the network that the phone is on, by its IP address: no GPS, and only as exact as the network is
async function locate() {
  const spot = (name, lat, lon) => {
    if (!name || lat == null || lon == null || !isFinite(lat) || !isFinite(lon)) throw new Error("No place");
    return { q: "", name: String(name), lat: round(+lat), lon: round(+lon), zone: null };
  };
  try {
    const r = await getJson("https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=tr");
    return spot(r.city || r.locality || r.principalSubdivision, r.latitude, r.longitude);
  } catch {
    const r = await getJson("https://get.geojs.io/v1/ip/geo.json");
    return spot(r.city || r.region || r.country, r.latitude, r.longitude);
  }
}

// The town that the person typed: "Bursa", "Kadıköy, İstanbul", "Kadıköy İstanbul"
async function find(q) {
  const parts = q.split(/\s+/), tries = [q];
  if (!q.includes(",")) for (const n of [1, 2]) if (parts.length > n) tries.push(parts.slice(0, -n).join(" ") + ", " + parts.slice(-n).join(" "));
  for (const text of tries) {
    const all = (await getJson("https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(text) + "&count=10&language=tr&format=json")).results ?? [];
    const r = all.find(one => /^PPL/.test(one.feature_code)) ?? all[0];
    if (!r) continue;
    const more = r.country_code === "TR" ? r.admin1 : r.country;
    return { q, name: more && more !== r.name ? r.name + ", " + more : r.name, lat: round(r.latitude), lon: round(r.longitude), zone: r.timezone ?? null };
  }
  return { q, missing: true };
}

async function openMeteo(spot, now) {
  const r = await getJson("https://api.open-meteo.com/v1/forecast?latitude=" + spot.lat + "&longitude=" + spot.lon
    + "&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code,is_day"
    + "&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&past_days=1&forecast_days=8&timezone=auto&timeformat=unixtime");
  const { current: c, hourly: h, daily: d } = r, zone = zoneOf(r);
  const hours = h.time.map((t, i) => ({ at: t * 1000, temp: h.temperature_2m[i], code: h.weather_code[i], isDay: !!h.is_day[i] }))
    .filter(x => x.temp != null && x.at > now - HOUR && x.at < now + 55 * HOUR);
  // Noon gives the right date, also when the clocks change. Yesterday stays for a sunset after midnight
  const days = d.time.map((t, i) => ({ day: dayOf(t * 1000 + 12 * HOUR, zone), code: d.weather_code[i], hi: d.temperature_2m_max[i], lo: d.temperature_2m_min[i],
    rise: d.sunrise[i] * 1000, set: d.sunset[i] * 1000 })).filter(x => x.hi != null && x.lo != null);
  if (c.temperature_2m == null || !hours.length || !days.length) throw new Error("No forecast");
  return { zone, now: { at: c.time * 1000, temp: c.temperature_2m, code: c.weather_code, isDay: !!c.is_day }, hours, days };
}

async function metNorway(spot, now, phoneZone) {
  const r = await getJson("https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=" + spot.lat + "&lon=" + spot.lon), zone = spot.zone ?? phoneZone;
  const all = r.properties.timeseries.map(({ time, data }) => {
    const at = Date.parse(time), symbol = (data.next_1_hours ?? data.next_6_hours)?.summary?.symbol_code ?? "";
    return { at, temp: data.instant.details.air_temperature, code: symbol ? SYMBOLS.find(s => s[0].test(symbol))[1] : null, isDay: /_day/.test(symbol) || (!/_night/.test(symbol) && !isLateIn(at, zone)) };
  }).filter(x => x.temp != null && x.code != null);
  const hours = all.filter(x => x.at > now - HOUR && x.at < now + 55 * HOUR), byDay = new Map();
  for (const x of all) { const day = dayOf(x.at, zone); byDay.set(day, [...(byDay.get(day) ?? []), x]); }
  const days = [...byDay].filter(([, list], i) => !i || list.length > 3).map(([day, list]) => ({ day, hi: Math.max(...list.map(x => x.temp)), lo: Math.min(...list.map(x => x.temp)),
    code: Math.max(...list.filter(x => x.isDay || list.length < 6).map(x => x.code), 0), rise: 0, set: 0 }));
  if (!hours.length || !days.length) throw new Error("No forecast");
  return { zone, now: hours[0], hours, days };
}

// The days with a sunrise and a sunset: near the poles both can be 0
const sunny = days => days.filter(d => d.rise > 0 && d.set > d.rise);

// The light of the hour. With no sunrise today the flag of the hour tells
function phaseAt(now, days, today, isDay) {
  const suns = sunny(days), near = t => now >= t - GLOW && now < t + GLOW;
  for (const { rise, set } of suns) {
    const isDawn = now < (rise + set) / 2;
    if (near(isDawn ? rise : set)) return isDawn ? "dawn" : "dusk";
  }
  return (suns.includes(today) ? suns.some(d => now >= d.rise && now < d.set) : isDay) ? "day" : "night";
}

const isWarmF = ctx => (ctx.state.unit ?? ctx.units.temperature) === "fahrenheit";

// d: what the picture shows. says: what TalkBack reads aloud
function view(ctx) {
  const { now, locale, width: W, height: H } = ctx, w = ctx.state.weather, spot = ctx.state.spot, begun = w?.hours.filter(h => h.at <= now).pop();
  const style = STYLES[settingsOf(ctx).style] ?? "water", today = w?.days.find(d => d.day === dayOf(now, w.zone)), isF = isWarmF(ctx);
  const place = spot?.missing ? WORDS.notFound : spot?.name ?? (cityOf(ctx) || WORDS.locating);
  if (!begun || !today || now >= begun.at + HOUR) { // nothing yet, or too old
    return { says: place + (spot?.missing ? ": " + spot.q : ": " + WORDS.waiting),
      d: { style, place, rtl: false, temp: "–", unit: "", sky: "", high: "", low: "", kind: "cloudy", phase: isLate(now, ctx) ? "night" : "day", hours: [], days: [] } };
  }
  // The measured value holds in its own hour, then the forecast for the hour that has begun
  const cur = w.now.at >= begun.at ? w.now : begun;
  const digits = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const deg = c => digits.format(Math.round(isF ? c * 1.8 + 32 : c) || 0).replace("\u061c", "\u200e").replace("-", "−") + "°";
  const phase = phaseAt(now, w.days, today, cur.isDay), sky = wordOf(cur.code, phase === "day");
  const hours = w.hours.filter(h => h.at > now).slice(0, 6), days = w.days.filter(d => d.day > today.day).slice(0, 5);
  // "3 PM" or "15:00", the second for the whole row if 1 of the first is too long
  const show = (at, options) => formatOf(locale, { ...options, timeZone: w.zone }).format(at).replace(/\s/g, " ");
  const short = hours.map(h => show(h.at, { hour: "numeric", hour12: true }));
  const isShort = ctx.units.hours === 12 && short.every(t => t.length < 9);
  const d = {
    style, place, rtl: false, temp: deg(cur.temp), unit: WORDS[isF ? "fahrenheit" : "celsius"], sky,
    // What it is now can lie outside the forecast for the day
    high: WORDS.high + " " + deg(Math.max(today.hi, cur.temp)), low: WORDS.low + " " + deg(Math.min(today.lo, cur.temp)),
    kind: codeOf(cur.code)[1], phase,
    hours: hours.map((h, i) => ({ t: isShort ? short[i] : show(h.at, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }), temp: deg(h.temp), kind: codeOf(h.code)[1], night: !h.isDay })),
    days: days.map(one => ({ t: sayDay(one.day, locale, { weekday: "short" }), hi: deg(one.hi), lo: deg(one.lo), kind: codeOf(one.code)[1] })),
  };
  // Each size says what it shows, a sky that stays the same only once
  const isLow = W > 1.6 * H, isSlim = W < (isLow ? 285 : 300), isTall = isSlim && H > 1.5 * W, isLarge = !isSlim && H > 0.72 * W;
  // bare: 1 leaves out the skies of the hours, 2 those of the days too
  const line = bare => {
    let last = sky;
    const row = (list, from, isBare) => list.map((q, i) => {
      const old = last;
      if (!isBare) last = wordOf(from[i].code, from[i].isDay ?? true);
      return [q.t, q.temp ?? q.hi, q.lo, last !== old && last].filter(Boolean).join(" ");
    }).join(", ");
    const says = [d.place + ": " + d.temp + d.unit + ", " + sky];
    if (isTall || (!isSlim && !(isLow && H < 135))) says.push(d.high + ", " + d.low);
    if (isTall || isLarge) says.push(row(d.hours.slice(0, isTall ? 3 : 6), hours, bare > 0));
    if (isLarge) says.push(row(d.days, days, bare > 1));
    return says.filter(Boolean).join(". ");
  };
  return { d, says: [0, 1].map(line).find(text => text.length < 300) ?? line(2) };
}

widget = {
  initialState: { weather: null, spot: null, unit: null },
  settings: {
    city: { title: "Şehir (ya da Otomatik)", type: "text", default: AUTO, reload: true },
    style: { title: "Stil", type: "list", choices: Object.keys(STYLES), default: "Deniz feneri (suluboya)" },
  },
  perSettings: ["weather", "spot"],
  refreshMinutes: 30,
  async load(ctx) {
    const q = cityOf(ctx);
    let spot = ctx.state.spot;
    if (!q) try { spot = await locate(); } catch (e) { if (!spot || spot.missing) throw e; } // else the last place holds
    else if (spot?.q !== q || spot.missing) spot = await find(q);
    if (spot.missing) { ctx.state.spot = spot; ctx.state.weather = null; return; }
    let weather;
    try { weather = await openMeteo(spot, ctx.now); } catch { weather = await metNorway(spot, ctx.now, ctx.timeZone); }
    ctx.state.spot = spot;
    ctx.state.weather = weather;
  },
  actions: { unit(ctx) { ctx.state.unit = isWarmF(ctx) ? "celsius" : "fahrenheit"; } },
  // A picture ahead for each hour that begins, and for each change of the light
  timeline(ctx) {
    const w = ctx.state.weather;
    if (!w || ctx.now >= w.hours.at(-1).at + HOUR) { // only 6 AM and 8 PM, to the quarter of an hour, since some zones are off by 30 or 45 minutes
      const step = HOUR / 4, next = Array.from({ length: 36 }, (_, i) => (Math.floor(ctx.now / step) + 1 + i) * step);
      return next.filter(at => isLate(at, ctx) !== isLate(at - step, ctx)).map(at => ({ at, state: {} }));
    }
    const light = sunny(w.days).flatMap(({ rise, set }) => [rise - GLOW, rise + GLOW, set - GLOW, set + GLOW]);
    const all = [...w.hours.map(h => h.at), ...light].filter(at => at > ctx.now && at <= ctx.now + 9 * HOUR);
    return [...new Set(all)].sort((a, b) => a - b).map(at => ({ at, state: {} }));
  },
  render(ctx) {
    const { d, says } = view(ctx);
    return painted(ctx, d, says, ({ name, m }) => name === "unit"
      ? Box(m.clickable(action("unit")).semantics({ contentDescription: isWarmF(ctx) ? "Santigrat göster" : "Fahrenhayt göster" })) : null);
  },
  lockScreen: {
    circular(ctx) {
      const { d, says } = view({ ...ctx, width: 170, height: 170 });
      return Box(Modifier.fillMaxSize().padding(8).semantics({ contentDescription: says }), { contentAlignment: Alignment.Center },
        Column({ horizontalAlignment: Alignment.CenterHorizontally }, Icon("temperature", Modifier.size(12)), Text(d.temp, { fontSize: 16, fontWeight: 700, lineHeight: 18,letterSpacing: 0, maxLines: 1 })));
    },
    rectangular(ctx) {
      const { d, says } = view({ ...ctx, width: 170, height: 170 }), one = { maxLines: 1, letterSpacing: 0 };
      return Column(Modifier.fillMaxSize().padding({ start: 18, end: 8, vertical: 6 }).semantics({ contentDescription: says }), { verticalArrangement: Arrangement.Center },
        Text(d.temp + d.unit, { ...one, fontSize: 17, fontWeight: 700 }), Text(d.sky || WORDS.locating, { ...one, fontSize: 12 }));
    },
  },
};
