# Uçak: sesleri zaman çizgisine dizer (python3 miks.py çıktı.wav)
import numpy as np,subprocess,os,sys
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'ses');R=44100;S=60;N=S*R;out=np.zeros((N,2));vo=np.zeros(N);mus=np.zeros((N,2))
def oku(n,f='anull'):
    b=subprocess.run(['ffmpeg','-v','error','-i',f'{D}/{n}.mp3','-af',f,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).astype(float)
def koy(h,a,t,g=1,bas=0,sure=None,fi=.01,fo=.08):
    a=a[int(bas*R):]
    if sure: a=np.tile(a,(int(np.ceil(sure*R/len(a))),1))[:int(sure*R)]
    a=a.copy();n=len(a);i,o=min(n,int(fi*R)),min(n,int(fo*R));a[:i]*=np.linspace(0,1,i)[:,None];a[-o:]*=np.linspace(1,0,o)[:,None]
    s=int(t*R);a=a[:N-s];h[s:s+len(a)]+=a*g
def st(x):return np.repeat(x[:,None],2,1)
for n,t in dict(v1=1.85,v2=5.4,c1=10.05,v3=11.55,v4=22.6,v5=33.45,v6=42.2,v7=46.45,v8=57.95).items():
    a=oku(n,'highpass=f=80');a=a*(.27 if n=='v8' else .2)/np.sqrt(np.mean(a[np.abs(a).max(1)>.03]**2));koy(out,a,t);s=int(t*R);m=np.abs(a).max(1)[:N-s];vo[s:s+len(m)]=np.maximum(vo[s:s+len(m)],m)
def vur(t,f=50,g=.6,d=1.8):
    x=np.arange(int(d*R))/R;koy(out,st(np.sin(2*np.pi*(f*x+f*.3*(1-np.exp(-x*12))))*np.exp(-x*2.8)*g),t)
for t,g in[(1.5,1),(6.35,.4),(9.15,.8),(15.3,.7),(20.6,1),(24.3,.5),(36.4,1),(40.5,1),(41.1,.5),(41.55,.5),(42.62,.9),(44.9,1),(56.4,.6)]:vur(t,g=g)
K=oku('kosu');KM=oku('kosu','lowpass=f=1500,aecho=.8:.6:60:.35')
koy(out,K,3.3,.5,0,4.4);koy(out,K,9.6,.5,1,1.8);koy(out,K,12.8,.45,0,.8);koy(out,KM,15.6,.7,0,6.9);koy(out,KM,24.4,.7,1,3.3);koy(out,oku('merdiven'),27.8,2.6,0,1.9)
koy(out,oku('motor'),1.48,.75,fo=1.5);KA=oku('kabin');koy(out,KA,1.9,.5,0,9.9,.4,.6);koy(out,KA,11.5,.32,1,3.7,.4,.1);koy(out,oku('maske'),2.65,2.6);koy(out,oku('araba'),5.0,.9);koy(out,oku('yumruk'),13.65,1.2)
AL=oku('alarm','lowpass=f=3000');AU=oku('alarm','lowpass=f=600');koy(out,AL,1.9,.05,0,13.3,.1,.1);koy(out,AU,15.3,.12,0,14.3,.1,.1);koy(out,AL,29.7,.1,0,15,.05,.1)
RU=oku('ruzgar');koy(out,oku('ruzgar','lowpass=f=500'),15.3,.35,0,5.4,.1,.1);koy(out,oku('yirtil'),20.55,.85);koy(out,RU,21,.5,0,6.6,.5,1.6);koy(out,oku('otomobil'),22.7,.8)
koy(out,oku('dalis'),29.7,.36,0,11,.2,.6);koy(out,oku('siyir'),36.2,.75);koy(out,oku('inis'),40.4,.85,0,4.8,.01,.35)
koy(out,oku('sessiz'),44.9,1.6,0,15,.8,.05);koy(out,oku('gicir'),44.95,.35,2,2,.05,1);koy(out,oku('gicir'),54.4,1.1,0,5.5,.2,.05)
x=np.arange(int(.07*R))/R
for t in list([56.42,57.42,58.6,59.5]):koy(out,st(np.sin(2*np.pi*1900*x)*np.exp(-x*60)*.35),t)
M=oku('muzik');koy(mus,M,0,1,0,60,.3,.05);z=np.arange(N)/R
gm=np.interp(z,[0,1.4,1.6,15,15.3,20.4,20.7,29.4,30,33,44.6,45,46.2,54.3,56.4,57.9,58.05,60],[.24,.24,.5,.46,.36,.42,.5,.46,.36,.5,.52,.14,.16,.18,.26,.18,.2,.4]);k=int(.12*R);e=np.convolve(vo,np.ones(k)/k,'same')
out+=mus*(gm*(1-.55*np.clip(e*8,0,1)))[:,None]
out=np.tanh(out*1.05);out[int(59.93*R):]=0
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(R),'-i','-','-af','loudnorm=I=-14:TP=-1.2:LRA=11','-ar','48000',sys.argv[1]],input=out.astype(np.float32).tobytes())
