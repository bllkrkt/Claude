# Arkana Bakma: sesleri zaman çizgisine dizer (python3 miks.py çıktı.wav)
import numpy as np,subprocess,os,sys
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'ses');R=44100;S=60;N=S*R;out=np.zeros((N,2));vo=np.zeros(N);z=np.arange(N)/R
def oku(n,f='anull'):
    b=subprocess.run(['ffmpeg','-v','error','-i',f'{D}/{n}.mp3','-af',f,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).astype(float)
def koy(a,t,g=1,bas=0,sure=None,fi=.01,fo=.08,pan=0):
    a=a[int(bas*R):]
    if sure: a=np.tile(a,(int(np.ceil(sure*R/len(a))),1))[:int(sure*R)]
    a=a.copy();n=len(a);i,o=min(n,int(fi*R)),min(n,int(fo*R));a[:i]*=np.linspace(0,1,i)[:,None];a[-o:]*=np.linspace(1,0,o)[:,None]
    a=a*[min(1,1-pan),min(1,1+pan)];s=int(t*R);a=a[:N-s];out[s:s+len(a)]+=a*g
def st(x):return np.repeat(x[:,None],2,1)
rng=np.random.default_rng(3)
def cizirti(t,sn,g):
    x=np.convolve(rng.normal(size=int(sn*R)),np.ones(4)/4,'same');x*=.6+.4*np.sign(np.sin(np.arange(len(x))/R*2*np.pi*50));koy(st(x),t,g,fi=.005,fo=.03)
TEL='highpass=f=380,lowpass=f=3100';HOP=TEL+',aecho=.8:.55:90|170:.35|.2'
# müzik tek parça hâlinde yükselir: sakin başı asansöre ve odaya, sert sonu koridora konur
# ad: (saniye, baştan kırp, süre, süzgeç, güç)
K=dict(p1=(3.9,.1,2.3,'highpass=f=80,aecho=.8:.3:22:.25',.13),p2=(6.6,0,None,'highpass=f=80,aecho=.8:.3:22:.25',.17),
 g1=(8.95,0,None,TEL,.15),g2=(12.3,0,None,TEL,.16),p3=(14.55,0,None,'highpass=f=80,aecho=.8:.3:22:.25',.13),p4=(16.4,0,None,'highpass=f=80,aecho=.8:.3:22:.25',.11),
 g3=(19.2,0,None,TEL,.14),g4=(23.5,0,None,HOP,.2),g5=(28.95,0,None,HOP,.2),g6=(33.25,0,None,HOP,.2),
 p5=(38.6,.55,None,'highpass=f=80,aecho=.8:.35:30:.2',.14),p6=(41.55,.75,None,'highpass=f=80,aecho=.8:.35:30:.2',.15),
 r1=(45.35,0,2.2,'highpass=f=70,aecho=.8:.35:30:.2',.16),r2=(47.95,0,2.3,'highpass=f=70,aecho=.8:.35:30:.2',.16),
 g7=(51.15,0,1.2,'asetrate=44100*.93,aresample=44100,'+TEL,.16),g8=(53.1,0,2.0,'asetrate=44100*.86,aresample=44100,'+TEL,.17))
for n,(t,bas,sr,f,g) in K.items():
    a=oku(n,f)[int(bas*R):]
    if sr:a=a[:int(sr*R)]
    a=a*g/np.sqrt(np.mean(a[np.abs(a).max(1)>.03]**2))
    if n[0]=='g':
        a=np.tanh(a*2.2)/1.9;L=len(a)/R;cizirti(t-.12,L+.25,.012);cizirti(t-.14,.07,.12);cizirti(t+L+.08,.06,.09)
    koy(a,t);s=int(t*R);m=np.abs(a).max(1)[:N-s];vo[s:s+len(m)]=np.maximum(vo[s:s+len(m)],m)
# son fısıltı: kulağın dibinde, kalın gölgesiyle
a=oku('g9','highpass=f=90')[:int(1.95*R)];n=.2/np.sqrt(np.mean(a[np.abs(a).max(1)>.02]**2));koy(a*n,57.9,1,pan=.45);b=oku('g9','asetrate=44100*.8,aresample=44100,lowpass=f=2600')[:int(2.4*R)];koy(b*n,57.93,.55,pan=-.55)
def vur(t,f=46,g=.6,d=1.8):
    x=np.arange(int(d*R))/R;koy(st(np.sin(2*np.pi*(f*x+f*.3*(1-np.exp(-x*12))))*np.exp(-x*2.8)*g),t)
def kalp(t,g):vur(t,44,g,.35);vur(t+.17,40,g*.7,.35)
# asansör
mz=oku('muzak','highpass=f=300,lowpass=f=4200');koy(mz,0,.2,0,3.25,.05,.02)
x=np.arange(int(1.1*R));u=3.2*R+np.cumsum(np.linspace(1,.05,len(x)));koy(mz[u.astype(int)%len(mz)],3.24,.22,fo=.4)
A=oku('asansor');koy(A,0,.5,0,3.3,.05,.1);koy(oku('dur'),3.18,3.6,.74);vur(3.2,g=.8)
koy(oku('asansor','lowpass=f=300'),3.4,.35,0,19.2,.4,.3);koy(oku('zil'),6.0,2.6,0,.9)
NF=oku('nefes','lowpass=f=5200');koy(NF,14.95,.1,0,4,.8,.5,pan=-.5);koy(NF,18.6,.24,.5,4.4,.8,.15,pan=.55);koy(oku('kemik'),20.9,2.2,.72,1.8,pan=.5)
t=15.5
while t<22.4:kalp(t,.09+.02*(t-15.5));t+=1.0-.055*(t-15.5)
vur(22.55,g=.7);koy(oku('kapi'),22.85,.55,0,1.7)
# koridor
koy(oku('kosu'),24.35,1.7,0,10.9,.05,.08);KV=oku('kovala');koy(KV,25.6,.4,0,3.4,1.2,.1);koy(KV,29,.95,1,2.6,.1,.1);koy(KV,32.35,1.2,2.5,3.4,.05,.08)
for i,t in enumerate([24.9,26.2,27.2,28.4,29.6,30.8,31.72,32.3,33.5]):koy(oku('lamba'),t,2.6 if i<6 else 4,pan=(-1)**i*.3);vur(t,60,.22,.5)
koy(oku('vurgu'),31.84,.75,0,1.6,fo=.6);vur(31.86,g=1);koy(NF,31.9,.5,0,.7,pan=0)
KP=oku('kapan');koy(KP,36.2,2.6);koy(oku('zil'),36.68,2.2,0,.12);vur(36.2,g=.8)
for t in[37.2,37.62,38.05]:koy(oku('darbe'),t,.75,0,.42,fo=.06);vur(t,52,.75,.7)
# oda
koy(oku('oda'),35.2,.42,0,24,.4,.05)
t=38.6
while t<43:kalp(t,.26*(1-(t-38.6)/5.5));t+=.62+.05*(t-38.6)
x=np.arange(int(8.4*R))/R;koy(st(np.sin(2*np.pi*50*x)*.5+np.sin(2*np.pi*100*x)*.3),51.0,.035,fi=.05,fo=.2)
vur(51.0,g=.45);koy(NF,54.6,.5,.3,4.7,1.4,.02,pan=-.35);vur(55.35,g=.75);koy(oku('kemik'),56.4,2.4,.72,2.2)
t=54.8
while t<59:kalp(t,.3);t+=.72-.05*(t-54.8)
M=oku('muzik');g=np.interp(z,[0,3.1,3.3,14,22.3,22.6,23.2,24.3,31.7,31.85,35.9,36.2,38.5,51,55,59.3,59.4,60],[0,0,.3,.42,.62,.2,.6,1.05,1.0,1.1,1.05,.35,.5,.5,.5,.85,0,0]);k=int(.12*R);e=np.convolve(vo,np.ones(k)/k,'same')
Mz=np.zeros((N,2));m=M[:int(35.9*R)];
# kovalama bölümü koridora denk gelsin: 20. saniye → 24.0; oda bölümü 36.2'de başlasın
def par(b0,b1,t0):
    q=M[int(b0*R):int(b1*R)].copy();f=int(.25*R);q[:f]*=np.linspace(0,1,f)[:,None];q[-f:]*=np.linspace(1,0,f)[:,None];s=int(t0*R);q=q[:N-s];Mz[s:s+len(q)]+=q
par(3,23,3.2);par(31.7,44.4,23.6);par(4,18.5,36.3);par(24,33.6,50.2)
out+=Mz*(g*(1-.5*np.clip(e*8,0,1)))[:,None]
out=np.tanh(out*1.05);out[int(59.6*R):]=0
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(R),'-i','-','-af','loudnorm=I=-15:TP=-1.2:LRA=16','-ar','48000',sys.argv[1]],input=out.astype(np.float32).tobytes())
