# Gemi: konuşma, efekt ve müzik (ElevenLabs). Var olan dosyayı yeniden üretmez.
import json,subprocess,os
from concurrent.futures import ThreadPoolExecutor as P
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ses'))
B='nBnvrVUbHrIrA5DpT4vp';D='MuOq11XzQTthwLhmGZ2V'
L={'v1':(B,'[shouting, shocked] Yok artık!'),'c1':(D,'[shouting, panicked] Pompalar çalışmıyor! Kaç!'),
'v2':(B,'[panting, panicked] Vakit yok, vakit yok!'),'v3':(B,'[panicked, frustrated] Bir bu eksikti!'),
'v4':(B,'[screaming] Piyano! Piyano!!'),'v5':(B,'[shouting, angry] Dalga mı geçiyorsunuz?!'),
'v6':(B,'[exhausted, relieved, exhales] Kurtulduk...'),'v7':(B,'[shouting, in disbelief] Bunun da mı sayacı var?!')}
S={'yirtil':('Huge ship hull ripping open, deafening metal tear and impact, then violent water bursting in',4),
'siren':('Ship emergency alarm klaxon, repeating loud, inside metal engine room',8),
'kosu':('Fast running footsteps of boots on metal floor grating, close first person, no music',6),
'nefes':('Man panting heavily while running in panic, close first person breathing',8),
'sukos':('Man running through knee deep water in a corridor, fast splashing footsteps, close',8),
'fiskir':('High pressure water jet spraying from burst pipe',5),
'kivilcim':('Live electrical cable sparking and zapping loudly in water',2.5),
'gicir':('Deep sinking ship metal hull groaning and creaking, ominous, huge',6),
'kapak':('Heavy steel watertight door grinding shut and slamming closed',2.5),
'merdiven':('Fast climbing metal ladder, hands and boots clanging on rungs',2.5),
'piyano':('Grand piano sliding fast across wooden floor then smashing violently through wall, strings crashing',3.5),
'avize':('Large crystal chandelier falling and shattering on floor',2),
'guverte':('Stormy ocean at night on ship deck, wind, waves, distant people screaming',9),
'baca':('Giant steel funnel snapping and crashing down on ship deck, massive metal impact',3.5),
'atla':('Body lands hard in wooden lifeboat, thud, water splash, boat rocking',2),
'batis':('Massive ship explosion at distance over ocean, deep boom, then ship sinking, huge water roar and metal groans',8),
'sandal':('Small lifeboat on calm sea, water lapping, light wind, quiet',10),
'sizinti':('Small water leak squirting fountain inside a boat, gurgling',3)}
def post(u,b,o):
  if os.path.exists(o): return
  c=subprocess.run(['curl','-s','-m','280','-o',o,'-w','%{http_code}','https://api.elevenlabs.io/v1/'+u,'-H','content-type: application/json','-d',json.dumps(b)],capture_output=True,text=True).stdout
  if c!='200': print(o,c,open(o,'rb').read(300)); os.remove(o)
J=[(f'text-to-speech/{v}?output_format=mp3_44100_128',{'text':t,'model_id':'eleven_v3','language_code':'tr'},k+'.mp3') for k,(v,t) in L.items()]
J+=[('sound-generation',{'text':t,'duration_seconds':d,'prompt_influence':.5},k+'.mp3') for k,(t,d) in S.items()]
J+=[('music',{'prompt':'Instrumental cinematic disaster escape score, 140 bpm, relentless ticking clock, pounding taiko drums, aggressive low staccato strings, brass braams, rising tension from the first second, no intro silence, peak intensity at 45 seconds, then a dark sustained low drone for the last 12 seconds. No vocals.','music_length_ms':60000,'force_instrumental':True},'muzik.mp3')]
with P(3) as p: list(p.map(lambda a:post(*a),J))
