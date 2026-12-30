# Gemi: sesleri zaman çizgisine dizer (python3 miks.py çıktı.wav)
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
for n,t in dict(v1=1.9,c1=6.3,v2=10.8,v3=23.4,v4=32.0,v5=41.55,v6=51.95,v7=57.95).items():
    a=oku(n,'highpass=f=80');a=a*(.27 if n=='v7' else .2)/np.sqrt(np.mean(a[np.abs(a).max(1)>.03]**2));koy(out,a,t);s=int(t*R);m=np.abs(a).max(1)[:N-s];vo[s:s+len(m)]=np.maximum(vo[s:s+len(m)],m)
def vur(t,f=50,g=.6,d=1.8):
    x=np.arange(int(d*R))/R;koy(out,st(np.sin(2*np.pi*(f*x+f*.3*(1-np.exp(-x*12))))*np.exp(-x*2.8)*g),t)
for t,g in[(1.53,.8),(4.1,.5),(21.02,.5),(27.15,.5),(33.65,.7),(35.57,.5),(40.6,.8),(49.02,1),(57.6,.6)]:vur(t,g=g)
K=oku('kosu');KH=oku('kosu','lowpass=f=900');SK=oku('sukos')
koy(out,K,3.1,.5,0,6.9);koy(out,K,11.7,.5,1,2.3);koy(out,SK,13.8,.75,0,13.9,.2,.3);koy(out,oku('merdiven'),27.8,2.6,0,1.9);koy(out,KH,30.1,.6,0,1.8);koy(out,KH,34.3,.8,1,3.3);koy(out,K,37.7,.42,0,5.9)
NF=oku('nefes');koy(out,NF,3.2,.5,0,6.8);koy(out,NF,13,.55,1,15.5);koy(out,NF,34.2,.5,0,8.6);koy(out,NF,45.4,.35,0,6,.1,1)
SR=oku('siren','lowpass=f=3200');SU=oku('siren','lowpass=f=700')
koy(out,SR,1.95,.13,0,11.8,.1,.8);koy(out,SU,13.6,.16,0,24,.6,.3);koy(out,SR,37.6,.07,0,7.2,.1,.3)
koy(out,oku('yirtil'),1.45,.85);F=oku('fiskir');koy(out,F,3,.32,0,2.8,.6,1.2);koy(out,F,4.0,.2,0,1.4,.01,.6);koy(out,F,14.5,.13,0,12,1,1);koy(out,F,21,.5,0,2.8,.01,1.2)
koy(out,oku('kivilcim'),22.2,.42,0,3,.4,.6);GC=oku('gicir');koy(out,GC,14.4,.7,0,6);koy(out,GC,29.8,.6,0,6);koy(out,GC,37.8,.5,1,4)
koy(out,oku('kapak'),24.6,.6);koy(out,oku('piyano'),31.7,.9);koy(out,oku('avize'),35.0,.75);koy(out,oku('guverte'),37.55,.55,0,7.4,.1,.3);koy(out,oku('baca'),39.4,.7)
koy(out,oku('atla'),44.75,.9);koy(out,oku('sandal'),45,2.2,0,14.95,.5,.05);koy(out,oku('batis'),48.8,.9,fo=2);koy(out,oku('sizinti'),55.1,1.6,0,4.85,.4,.05)
x=np.arange(int(.07*R))/R
for t in list(np.arange(46,49,1))+[57.6]:koy(out,st(np.sin(2*np.pi*1900*x)*np.exp(-x*60)*.35),t)
M=oku('muzik');koy(mus,M,0,1,0,60,.3,.05);z=np.arange(N)/R
gm=np.interp(z,[0,1.4,1.6,28,29.7,30.2,31.6,44.6,45.2,48.6,49,53,55,57.9,58.05,60],[.22,.22,.5,.46,.46,.25,.5,.52,.22,.3,.4,.18,.18,.2,.24,.5]);k=int(.12*R);e=np.convolve(vo,np.ones(k)/k,'same')
out+=mus*(gm*(1-.55*np.clip(e*8,0,1)))[:,None]
out=np.tanh(out*1.05);out[int(59.93*R):]=0
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(R),'-i','-','-af','loudnorm=I=-14:TP=-1.2:LRA=11','-ar','48000',sys.argv[1]],input=out.astype(np.float32).tobytes())
