# Konuşma ve efektleri ElevenLabs'ten üretir (anahtar vekil sunucudan gelir). Var olan dosyayı yeniden üretmez.
import json,subprocess,os,sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ses'))
A='TASY7VCrU29rEMoYFTGG' if 0 else 'bqaNYmxFgK1TN7CL95PZ'; K='TA7RCSTD5b2z14h1TDTX'
L={'m1':(A,'[warm] Kuzum, on dakikaya evdeyim. Tavuğu buzluktan çıkardın, değil mi?'),
'k1':(K,'[nervous] Çıkardım anne, çıkardım!'),
'k2':(K,'[panicked] Hangi tavuk?!'),
'k3':(K,'[shocked] Bu taş gibi!'),
'k4':(K,'[desperate] Hadi be tavuğum, çözül!'),
'k5':(K,'[excited] Mikrodalga!'),
'k6':(K,'[coughs] Bence oldu.'),
'm2':(A,'[suspicious] Tavuk nerede?'),
'k7':(K,'[nervous] Tavuk... iyi. Selamı var.'),
'm3':(A,'[sighs] Unutursun diye hazır aldım zaten.'),
'k8':(K,'[relieved sigh] Oh be...'),
'm4':(A,'[curious] Çamaşırları astın, değil mi?'),
'k9':(K,'[shouting, panicked] Çamaşır mı?!')}
S={'kos':('Fast panicked running footsteps in slippers on wooden apartment floor, close, first person',4),
'buzluk':('Freezer door yanked open, frost cracking, cold air hiss',2.5),
'tak':('Heavy frozen block slammed on kitchen counter, hard icy thud',1.2),
'fon':('Hair dryer turning on and blowing continuously at full power',3.5),
'mikro':('Microwave oven beep, humming loudly, electric sparks crackling getting intense',3),
'patla':('Comedic big explosion inside a kitchen, metal door blown off, debris falling, clattering pan lid',3.5),
'kapi':('Keys jingling, key turning in apartment door lock, door slowly creaking open',3),
'kalp':('Tense slow heartbeat, close, suspense',3),
'poset':('Plastic grocery bag rustling, placed on table',1.5),
'muzik':('Cinematic suspense action music, fast ticking clock, driving staccato strings and pulsing drums, building tension, instrumental',22)}
def post(u,b,o):
  if os.path.exists(o): return
  c=subprocess.run(['curl','-s','-m','120','-o',o,'-w','%{http_code}','https://api.elevenlabs.io/v1/'+u,'-H','content-type: application/json','-d',json.dumps(b)],capture_output=True,text=True).stdout
  if c!='200': print(o,c,open(o,'rb').read(300)); os.remove(o)
for k,(v,t) in L.items(): post(f'text-to-speech/{v}?output_format=mp3_44100_128',{'text':t,'model_id':'eleven_v3','language_code':'tr'},k+'.mp3')
for k,(t,d) in S.items(): post('sound-generation',{'text':t,'duration_seconds':d,'prompt_influence':.5},k+'.mp3')
