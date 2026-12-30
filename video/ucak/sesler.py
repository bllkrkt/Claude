# Uçak: konuşma, efekt ve müzik (ElevenLabs). Var olan dosyayı yeniden üretmez.
import json,subprocess,os
from concurrent.futures import ThreadPoolExecutor as P
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ses'))
B='nBnvrVUbHrIrA5DpT4vp';D='yLicw52DLpAN2Snhr13z'
L={'v1':(B,'[shouting, shocked] Motor yanıyor!'),'v2':(B,'[screaming] Çekil! Çekil!'),
'c1':(D,'[shouting, panicked] Pilotlar cevap vermiyor!'),'v3':(B,'[panting, dismissive, hurried] Gerek yok, gerek yok!'),
'v4':(B,'[shouting, confused] O kimin arabası?!'),'v5':(B,'[screaming in terror] Dağ! Dağ!!'),'v6':(B,'[screaming, desperate] Dur! Dur! Dur!'),
'v7':(B,'[exhausted, relieved] İndik...'),'v8':(B,'[shouting, in disbelief] Yine mi on dakika?!')}
S={'motor':('Jet engine exploding on airplane wing heard from inside cabin, huge bang then roaring fire',4),
'kabin':('Airplane cabin in heavy turbulence emergency dive, passengers screaming, rattling, wind roar',10),
'alarm':('Airplane cockpit master warning alarm, repeating urgent cockpit beeps, no voice',8),
'kosu':('Fast running footsteps of shoes on airplane carpet floor, close first person',5),
'araba':('Metal airline service cart rolling fast and crashing, bottles and cutlery rattling',2.5),
'maske':('Many plastic oxygen masks dropping from ceiling panels, clicks and hiss',2),
'yumruk':('Fist banging three times on locked metal door',1.5),
'yirtil':('Airplane fuselage ripping open, explosive decompression, violent wind suction',4),
'ruzgar':('Extremely strong howling wind through hole in airplane hull, constant roar',8),
'otomobil':('Car straps snapping, tires screeching on metal floor, car falling out into the wind',3),
'merdiven':('Fast climbing metal ladder, hands and boots clanging on rungs',2.5),
'dalis':('Airplane in steep dive, engine whine rising, wind roar, intense',9),
'siyir':('Airplane belly scraping over rocks, metal grinding, huge impact shaking',3),
'inis':('Airplane crash landing on belly, long metal scraping skid on runway, debris hitting, slowly stopping',7),
'sessiz':('Quiet mountain night wind, light, calm, distant',10),
'gicir':('Huge metal airplane slowly tipping on cliff edge, deep creaking and groaning',5)}
def post(u,b,o):
  if os.path.exists(o): return
  c=subprocess.run(['curl','-s','-m','280','-o',o,'-w','%{http_code}','https://api.elevenlabs.io/v1/'+u,'-H','content-type: application/json','-d',json.dumps(b)],capture_output=True,text=True).stdout
  if c!='200': print(o,c,open(o,'rb').read(300)); os.remove(o)
J=[(f'text-to-speech/{v}?output_format=mp3_44100_128',{'text':t,'model_id':'eleven_v3','language_code':'tr'},k+'.mp3') for k,(v,t) in L.items()]
J+=[('sound-generation',{'text':t,'duration_seconds':d,'prompt_influence':.5},k+'.mp3') for k,(t,d) in S.items()]
J+=[('music',{'prompt':'Instrumental cinematic aviation disaster score, 150 bpm, urgent pulsing synth bass and relentless ostinato strings, taiko drums, brass braams, tension from the very first second, no intro silence, biggest peak from 33 to 44 seconds, then sudden drop to a dark quiet sustained drone for the last 15 seconds. No vocals.','music_length_ms':60000,'force_instrumental':True},'muzik.mp3')]
with P(3) as p: list(p.map(lambda a:post(*a),J))
