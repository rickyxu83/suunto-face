#!/usr/bin/env python3
"""Ten structurally different timbres, common carrier/timing/peak. Not final tuning."""
import argparse,base64,cmath,hashlib,json,math,random,shutil,struct,subprocess,wave
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('out');p.add_argument('--casio-recording',required=True);p.add_argument('--watch-recording');p.add_argument('--write-resources',action='store_true');args=p.parse_args()
ROOT=Path(__file__).resolve().parents[1];OUT=Path(args.out).resolve();OUT.mkdir(parents=True,exist_ok=True);(OUT/'verify').mkdir(exist_ok=True)
SR=16000;F=3950;N=1600;PEAK=41;PREFIX=640;GAP=1600;TAIL=960

def decode(file):
 b=subprocess.check_output(['ffmpeg','-v','error','-i',file,'-ac','1','-ar','48000','-f','f32le','-'])
 return list(struct.unpack(str(len(b)//4)+'f',b))
real=decode(args.casio_recording)
# A clean real Casio note, not the watch recording. Resample without changing pitch.
clip=real[round(2.445*48000):round(2.545*48000)]
b=subprocess.check_output(['ffmpeg','-v','error','-f','f32le','-ar','48000','-ac','1','-i','pipe:0',
 '-af','highpass=f=500,lowpass=f=7800','-ar','16000','-f','f32le','-'],input=struct.pack(str(len(clip))+'f',*clip))
real_note=list(struct.unpack(str(len(b)//4)+'f',b));assert len(real_note)==N
# Measure the clean central 60ms; one shared f0, 2f ratio/phase from the recording.
core=real[round(2.475*48000):round(2.535*48000)]
win=[.5-.5*math.cos(2*math.pi*i/(len(core)-1)) for i in range(len(core))]
z=[]
for f in [F,2*F]:z.append(sum(v*w*cmath.exp(-2j*math.pi*f*i/48000) for i,(v,w) in enumerate(zip(core,win))))
h2ratio=abs(z[1])/abs(z[0]);relative_phase=cmath.phase(z[1])-2*cmath.phase(z[0])
h2phase=relative_phase-math.pi/2  # align the measured cosine phases to sine carrier phase zero

def lowpass(x,fc):
 w=2*math.pi*fc/SR;c=math.cos(w);a=math.sin(w)/math.sqrt(2);d=1+a
 b0=(1-c)/2/d;b1=(1-c)/d;b2=b0;a1=-2*c/d;a2=(1-a)/d;x1=x2=y1=y2=0.;o=[]
 for v in x:
  y=b0*v+b1*x1+b2*x2-a1*y1-a2*y2;o.append(y);x2,x1=x1,v;y2,y1=y1,y
 return o

def band_noise(seed,center,width):
 rng=random.Random(seed);white=[rng.uniform(-1,1) for _ in range(N)]
 w=2*math.pi*center/SR;c=math.cos(w);a=math.sin(w)/(2*(center/width));d=1+a
 b0=a/d;b2=-b0;a1=-2*c/d;a2=(1-a)/d;x1=x2=y1=y2=0.;o=[]
 for v in white:
  y=b0*v+b2*x2-a1*y1-a2*y2;o.append(y);x2,x1=x1,v;y2,y1=y1,y
 rms=math.sqrt(sum(v*v for v in o)/len(o));return [v/rms/math.sqrt(2) for v in o]
noise=band_noise(42,F,160)
sin=lambda f,t,phase=0:math.sin(2*math.pi*f*t+phase)

def body(kind):
 if kind==1:return real_note[:]
 x=[]
 for i in range(N):
  t=i/SR;c=sin(F,t)
  if kind==2:v=c*(.8+.2*math.exp(-t/.025))+.18*noise[i]+.25*sin(2*F,t)+.35*sin(F+60,t)+.20*sin(F-60,t)
  elif kind==3:
   # 25% duty pulse Fourier series, only harmonics within the 16kHz passband.
   v=sum(2*math.sin(n*math.pi*.25)/(n*math.pi)*math.cos(2*math.pi*n*F*t-n*math.pi*.25) for n in (1,2))
  elif kind==4:v=c+.35*(sin(F/2,t)-sin(3*F/2,t)/9)+.06*sin(2*F,t)
  elif kind==5:v=c+.20*sin(3*F/2,t)+.35*sin(2*F,t)
  elif kind==6:v=c+h2ratio*sin(2*F,t,h2phase)+.25*math.exp(-t/.080)*sin(F/2,t)
  elif kind==7:v=c+.60*math.exp(-t/.070)*sin(4700,t)+.40*math.exp(-t/.060)*sin(6120,t)+.12*math.exp(-t/.010)*noise[i]
  elif kind==8:v=c*(1+.55*math.sin(2*math.pi*160*t))
  elif kind==9:v=math.exp(-t/.045)*c+.55*math.exp(-t/.032)*sin(5451,t)+.12*math.exp(-t/.070)*sin(F/2,t)
  else:
   # Low-band FM bell expansion beta=0.9, omit only components >=Nyquist.
   beta=.9;j0=1-beta**2/4+beta**4/64-beta**6/2304;j1=beta/2-beta**3/16+beta**5/384;j2=beta**2/8-beta**4/96+beta**6/3072
   v=math.exp(-t/.070)*(j0*c-j1*sin(F/2,t)+j1*sin(3*F/2,t)+j2*sin(2*F,t))
  x.append(v)
 return lowpass(x,7900) if kind==3 else x

models=[
 ('真卡西欧实录采样','REAL CASIO','真实录音100ms声段，500Hz高通/7800Hz低通去背景；保留实录非稳态音色，不变调。'),
 ('压电蜂鸣共振','PIEZO RES','3950主振荡＋±60Hz窄共振/160Hz带宽噪声＋7900分量，模拟压电共振，可能偏刺；不宣称是真机物理模型。'),
 ('方波过低通','PULSE LP','25%占空比非对称脉冲的带内傅里叶合成（3950/7900）过7900Hz二阶低通；偏硬电子对照。'),
 ('三角波＋低八度','TRIANGLE','3950主音＋1975三角底层（含5925）＋少量7900；低八度底色明确，不是只调低主音。'),
 ('正弦＋泛音列','HARMONICS','3950:5925:7900权重1:.20:.35，无改变主音或节奏；更饱满/明亮。'),
 ('卡西欧谱匹配共振版','CASIO MATCH','3950与7900比例/相位取自真录音中心窗，额外25%衰减低八度底层作音色实验；不是纯复刻。'),
 ('机械表短哔','MECH BEEP','3950主音＋4700/6120非整数分音、短噪声瞬态；机械/金属共振感。'),
 ('经典电子表哔','CLASSIC AM','3950载波55%深度160Hz AM，形成3790/4110边带；固定100ms声段，非改变双响速度。'),
 ('柔和木琴感','SOFT WOOD','3950主音＋5451非整数泛音＋1975低层，分量不同衰减；自然木质瞬态，名义声段仍100ms。'),
 ('圆润FM钟音','FM BELL','3950载波/1975调制、beta0.9的带内FM展开，钟状非平顶尾音；主音和双响节奏不变。')]

def wavfile(p,values,sr):
 with wave.open(str(p),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes(struct.pack('<'+'h'*len(values),*values))
metadata=[];items=[]
for no,(name,short,how) in enumerate(models,1):
 x=body(no)
 # Common gate for all models; model-specific resonant/wood decay is the timbre.
 for i in range(N):
  ms=i/16;g=1
  if ms<5:g=.5-.5*math.cos(math.pi*ms/5)
  if ms>90:g=min(g,.5-.5*math.cos(math.pi*(100-ms)/10))
  x[i]*=g
 mx=max(map(abs,x));q=[int(round(v/mx*PEAK)) for v in x];assert max(map(abs,q))==PEAK
 raw=struct.pack('6400b',*([0]*PREFIX+q+[0]*GAP+q+[0]*TAIL));assert len(raw)==6400
 (OUT/f'v{no:02}.raw').write_bytes(raw)
 audio=[]
 for j in range(3):audio.extend(v*256 for v in struct.unpack('6400b',raw));audio.extend([0]*(11200 if j<2 else 0))
 file=OUT/f'{no:02}-{short.replace(" ","-")}.wav';wavfile(file,audio,SR)
 row={'number':no,'name':name,'model':short,'method':how,'carrier_hz':F,'tone_ms':100,'gap_ms':100,'attack_ms':5,'release_ms':10,
      'peak_int8':PEAK,'source_lower_octave_hz':1975 if no in (4,6,9,10) else None,
      'samples':6400,'wav':file.name,'raw_sha256':hashlib.sha256(raw).hexdigest(),
      'tone_rms_int8':round(math.sqrt(sum(v*v for v in q)/len(q)),4)}
 metadata.append(row);items.append({'label':f'{no:02} {name}','params':how+' 主音3950Hz；100/100/100ms；峰值41。',
 'src':'data:audio/wav;base64,'+base64.b64encode(file.read_bytes()).decode()})
assert len({r['raw_sha256'] for r in metadata})==10
(OUT/'variants.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+'\n')
(OUT/'verify/casio-match-input.json').write_text(json.dumps({'measured_h2_ratio':h2ratio,'measured_h2_db':20*math.log10(h2ratio),'relative_h2_phase_rad':relative_phase,'sine_aligned_h2_phase_rad':h2phase,'source_window_s':[2.475,2.535]},indent=2)+'\n')
if args.write_resources:
 d=ROOT/'audition-app/resources/double-variants';d.mkdir(parents=True,exist_ok=True)
 for no in range(1,11):shutil.copyfile(OUT/f'v{no:02}.raw',d/f'v{no:02}.raw')
 shutil.copyfile(OUT/'variants.json',d/'variants.json')
 header='#pragma once\n#define N_VARIANTS 10\nstatic const uint32_t VARIANT_IDS[N_VARIANTS] = {'+','.join('RESOURCE_ID_DOUBLE_%02d'%r['number'] for r in metadata)+'};\n'
 header+='static const uint32_t VARIANT_SAMPLES[N_VARIANTS] = {'+','.join('6400' for r in metadata)+'};\n'
 header+='static const char *const VARIANT_PARAMS[N_VARIANTS] = {'+','.join(json.dumps('3950Hz 100/100/100ms\\n'+r['model']).replace('\\\\n','\\n') for r in metadata)+'};\n'
 (ROOT/'audition-app/src/c/double_variants.h').write_text(header)
# Reference excerpts only: gain-compensated for comparison, no pitch/time changes.
refs=[]
for name,file,a,b in [('真卡西欧参考',args.casio_recording,2.42,2.79),('手表录音参考',args.watch_recording,2.15,2.53)]:
 if not file:continue
 source=real if file==args.casio_recording else decode(file);excerpt=source[round(a*48000):round(b*48000)];gain=.32/max(map(abs,excerpt));audio=[]
 for j in range(3):audio.extend(int(v*gain*32767) for v in excerpt);audio.extend([0]*(33600 if j<2 else 0))
 out=OUT/('reference-casio.wav' if '卡西欧' in name else 'reference-watch.wav');wavfile(out,audio,48000)
 refs.append({'name':name,'gain':gain,'window_s':[a,b]});items.append({'label':name+'（仅播放增益补偿）','params':'原录音片段，仅补偿响度方便比较，不代表真实SPL。','src':'data:audio/wav;base64,'+base64.b64encode(out.read_bytes()).decode()})
(OUT/'verify/reference-excerpts.json').write_text(json.dumps(refs,ensure_ascii=False,indent=2)+'\n')
page='''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>10种双响音色</title><style>body{font-family:system-ui;background:#141414;color:#eee;max-width:850px;margin:auto;padding:18px}button{font-size:18px;padding:12px;background:#2972ac;color:white;border:0;border-radius:8px}article{border:1px solid #555;padding:12px;margin:12px 0;border-radius:9px}small{display:block;margin:8px 0;color:#ccc}audio{width:100%;position:sticky;top:0;background:#222}</style><h1>10种真正不同的双响音色</h1><p>统一主音3950Hz、100/100/100ms、5ms起/10ms收、峰值41。不是高低快慢梯度；低八度/非整数分音/AM/FM与自然衰减明确标注。每次点击播放3组；手机与手表用同一8-bit音源。选择编号后再定版，不宣称每项都是原卡西欧。</p><audio id="player" controls></audio><div id="list"></div><script>const items=ITEMS;const player=document.getElementById('player');items.forEach(x=>{const a=document.createElement('article'),b=document.createElement('button'),s=document.createElement('small');b.textContent='▶ '+x.label;s.textContent=x.params;b.onclick=()=>{player.src=x.src;player.play();document.title=x.label};a.append(b,s);document.getElementById('list').append(a)});</script>'''.replace('ITEMS',json.dumps(items,ensure_ascii=False))
(OUT/'LISTEN.html').write_text(page)
print('Ten timbres generated; common carrier/timing/peak; choose before final tuning:',OUT)
for r in metadata:print(r['number'],r['model'],r['tone_rms_int8'])
