# Arkana Bakma: konuşma, efekt ve müzik (ElevenLabs). Var olan dosyayı yeniden üretmez.
import json,subprocess,os
from concurrent.futures import ThreadPoolExecutor as P
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ses'))
B='nBnvrVUbHrIrA5DpT4vp';G='X8kg9aHZlrCXqYAgvBfx'
L={'p1':(B,'[annoyed, tired sigh] Hadi ya... Şimdi mi?'),'p2':(B,'[tired, calling out] Alo? Asansörde kaldım.'),
'g1':(G,'[calm, bored] Güvenlik. Kameradan görüyorum sizi.'),'g2':(G,'[calm, reassuring] İkiniz de sakin olun.'),
'p3':(B,'[confused, quiet] İkimiz mi?'),'p4':(B,'[nervous, whispering] Ben... yalnızım.'),
'g3':(G,'[whispers] [scared] Abi... sakın arkana bakma.'),
'g4':(G,'[shouting, panicked] Kapı açıldı! Koş! Güvenlik odasına, koş!'),'g5':(G,'[screaming, panicked] Dönme! Dönme! Hemen arkanda!'),
'g6':(G,'[shouting, urgent] Kapıyı kilitle! Kilitle!'),'p5':(B,'[panting, out of breath, terrified] Kilitledim... Kilitledim.'),
'p6':(B,'[panting, relieved] Abi sağ ol. Sen seslenmesen ölmüştüm.'),
'r1':(G,'[sleepy, confused] Kardeşim ben kimseye seslenmedim.'),'r2':(G,'[sleepy, serious] O hoparlör üç aydır bozuk.'),
'g7':(G,'[calm, slow, sinister] Kilitledin mi?'),'g8':(G,'[calm, slow, sinister] Güzel... Çok güzel.'),
'g9':(G,'[whispers] [slow, sinister] Şimdi bakabilirsin.')}
S={'muzak':('Cheesy soft bossa nova elevator music, small tinny speaker, loopable',8),
'asansor':('Inside old elevator cabin moving down, low motor hum and soft rattle',6),
'dur':('Elevator suddenly jolts to a stop, heavy metal clunk, cable groan, lights buzzing and power down',3),
'zil':('Intercom button press then electronic buzz and radio static crackle opening',1.5),
'nefes':('Slow deep raspy monster breathing very close behind the ear, creepy, isolated',7),
'kemik':('Slow creepy bone cracking and joints popping, horror creature moving, isolated',3),
'kapi':('Elevator metal doors forced open, screeching scrape and slam',2.5),
'kosu':('One man running fast on hard floor in empty hallway, shoes, close, echo',6),
'kovala':('Large creature running on all fours fast in hallway, heavy uneven thuds and claws scraping, getting closer',7),
'lamba':('Fluorescent light tube burst, electric pop and short glass crackle',1),
'kapan':('Heavy metal door slam shut then deadbolt lock clack',2),
'darbe':('Huge fist pounding violently on metal door from outside, three hits',2),
'oda':('Quiet security room at night, computer fan hum, CRT monitor buzz',8),
'vurgu':('Horror movie jump scare stinger, screeching violins hit, short',3)}
def post(u,b,o):
  if os.path.exists(o): return
  c=subprocess.run(['curl','-s','-m','280','-o',o,'-w','%{http_code}','https://api.elevenlabs.io/v1/'+u,'-H','content-type: application/json','-d',json.dumps(b)],capture_output=True,text=True).stdout
  if c!='200': print(o,c,open(o,'rb').read(300)); os.remove(o)
J=[(f'text-to-speech/{v}?output_format=mp3_44100_128',{'text':t,'model_id':'eleven_v3','language_code':'tr'},k+'.mp3') for k,(v,t) in L.items()]
J+=[('sound-generation',{'text':t,'duration_seconds':d,'prompt_influence':.5},k+'.mp3') for k,(t,d) in S.items()]
J+=[('music',{'prompt':'Instrumental horror film score. First 20 seconds: near silent, deep sub drone with faint high dissonant strings slowly rising. From 20 to 34 seconds: frantic chase, pounding low drums, shrieking staccato strings, relentless. From 34 seconds: sudden stop, quiet cold uneasy drone with a lonely detuned music box, slowly swelling into a rising dissonant string cluster at the very end. No vocals.','music_length_ms':58000,'force_instrumental':True},'muzik.mp3')]
if __name__=='__main__':
  with P(3) as p: list(p.map(lambda a:post(*a),J))
