# Bütün sesleri zaman çizgisine dizer → miks.wav (python3 miks.py çıktı.wav)
import numpy as np,subprocess,os,sys
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'ses');R=44100;N=45*R;out=np.zeros((N,2));vo=np.zeros(N);mus=np.zeros((N,2))
def oku(n,f='anull'):
    b=subprocess.run(['ffmpeg','-v','error','-i',f'{D}/{n}.mp3','-af',f,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).astype(float)
def koy(h,a,t,g=1,bas=0,son=None,fi=.005,fo=.05):
    a=a[int(bas*R):None if son is None else int(son*R)].copy();n=len(a);i,o=int(fi*R),min(n,int(fo*R));a[:i]*=np.linspace(0,1,i)[:,None];a[-o:]*=np.linspace(1,0,o)[:,None]
    s=int(t*R);a=a[:N-s];h[s:s+len(a)]+=a*g
def t_(d):return np.arange(int(d*R))/R
def st(x):return np.repeat(x[:,None],2,1)
for n,t in dict(m1=1.1,k1=5.3,k2=8.35,k3=16.25,k4=18.35,k5=21.0,k6=24.98,m2=30.8,k7=31.8,m3=36.4,k8=39.25,m4=41.0,k9=43.03).items():
    a=oku(n,'highpass=f=450,lowpass=f=3200,acrusher=bits=9:mix=.25' if n=='m1' else 'highpass=f=80')
    a*=.15/np.sqrt(np.mean(a[np.abs(a).max(1)>.03]**2)); koy(out,a,t); s=int(t*R);m=np.abs(a).max(1)[:N-s];vo[s:s+len(m)]=np.maximum(vo[s:s+len(m)],m)
# telefon zili
x=t_(1.0);z=sum(np.sin(2*np.pi*f*x)*((x>s)*np.exp(-(x-s).clip(0)*9)) for s,f in[(0,1319),(.12,1568),(.24,2093),(.36,1568),(.55,1319),(.67,1568),(.79,2093)]);koy(out,st(z*.13+np.sin(2*np.pi*150*x)*.05*np.sign(np.sin(2*np.pi*25*x))),.02)
def vur(t,f=55,g=.6,d=1.6): # derin vuruş
    x=t_(d);koy(out,st(np.sin(2*np.pi*(f*x+f*.25*(1-np.exp(-x*14))))*np.exp(-x*3.2)*g),t)
vur(7.12);vur(8.35,70,.3,.7);vur(16,60,.5,.6);vur(30.0,48,.5);vur(35.5+.72,50,.6,.8);vur(43.0,62,.6)
def tik(t,g=.12):
    x=t_(.05);koy(out,st(np.sin(2*np.pi*2300*x)*np.exp(-x*110)*g),t)
for t in np.arange(27.1,28.8,.5):tik(t)
E={n:oku(n) for n in 'kos buzluk tak fon mikro patla kapi kalp poset muzik'.split()}
koy(out,E['kalp'],7.2,.6,0,2.3);koy(out,E['kos'],9.6,.8,.1,3.1,fo=.2);koy(out,E['buzluk'],12.85,.9);koy(out,E['tak'],15.93,.9)
for t in(16.75,17.33):koy(out,E['tak'],t,.35,0,.4)
koy(out,E['fon'],18.0,.17,0,3.0,.02,.1);koy(out,E['tak'],21.55,.25,0,.3);koy(out,E['mikro'],21.3,1.3,0,2.5,fo=.03)
koy(out,E['patla'],23.8,.95,fo=.8);x=t_(2.2);koy(out,st(np.sin(2*np.pi*5200*x)*.028*np.exp(-x*1.2)),24.1)
koy(out,E['kapi'],27.25,4.5,fo=.5);koy(out,E['kalp'],30.9,.45,0,1.6)
x=t_(.7);koy(out,st(np.sin(2*np.pi*(900*x-520*x*x))*.09*np.minimum(1,x*8)),35.5,fo=.02);koy(out,E['tak'],36.2,.6)
koy(out,E['poset'],37.0,.6)
for i,f in enumerate((523,659,784,1047)):x=t_(1.1);koy(out,st(np.sin(2*np.pi*f*x)*np.exp(-x*4)*.09),37.55+i*.07)
x=t_(.4);rng=np.random.default_rng(1);koy(out,st(np.convolve(rng.normal(size=len(x)),np.ones(12)/12,'same')*np.sin(np.pi*x/.4)**2*.35),42.82)
M=E['muzik'];koy(mus,M,9.5,.42,0,14.3,.05,.02);koy(mus,M,43.05,.55,10,11.9,.01,.01);koy(mus,M,27.2,.16,0,1.6,.3,.3)
e=vo.copy();k=int(.12*R);e=np.convolve(e,np.ones(k)/k,'same');out+=mus*(1-.6*np.clip(e*9,0,1))[:,None]
rng=np.random.default_rng(2);oda=np.convolve(rng.normal(size=N),np.ones(200)/200,'same')*.03;out+=oda[:,None]
out=np.tanh(out*1.1);out[int(44.95*R):]=0
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(R),'-i','-','-af','loudnorm=I=-14:TP=-1.2:LRA=9','-ar','48000',sys.argv[1]],input=out.astype(np.float32).tobytes())
