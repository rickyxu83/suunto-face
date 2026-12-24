#!/usr/bin/env python3
"""Ten audition candidates, not a final watchface tuning. Standard library only."""
import argparse, base64, cmath, hashlib, html, json, math, shutil, struct, subprocess, wave
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('out');p.add_argument('--write-resources',action='store_true');p.add_argument('--watch-recording');p.add_argument('--casio-recording');args=p.parse_args()
ROOT=Path(__file__).resolve().parents[1];OUT=Path(args.out).resolve();OUT.mkdir(parents=True,exist_ok=True);(OUT/'verify').mkdir(exist_ok=True)
SR=16000;VOL=35;PREFIX_MS=40;TAIL_MS=60
profiles=[
 (1,'当前滴滴基准',3950,2,3,60,100,0,'当前手机参考PCM/64点包络'),
 (2,'拉开一点',3950,4,8,85,100,7500,'线性圆角'),
 (3,'清晰不紧促',3950,6,12,90,125,7000,'余弦圆角'),
 (4,'真表节奏基准',3950,5,10,100,100,6500,'余弦圆角'),
 (5,'同音高更圆',3950,10,20,110,145,6000,'余弦圆角'),
 (6,'轻柔哔哔',3800,10,20,115,115,5500,'余弦圆角'),
 (7,'温润一点',3650,12,24,120,120,5000,'余弦圆角'),
 (8,'柔软中低',3450,14,28,125,125,4500,'余弦圆角'),
 (9,'柔哔低尖度',3200,16,32,130,130,4200,'余弦圆角'),
 (10,'最圆润候选',2900,18,36,135,135,3800,'余弦圆角')]

def biquad(fc):
 w=2*math.pi*fc/SR;c=math.cos(w);a=math.sin(w)/(2/math.sqrt(2));den=1+a
 return ((1-c)/2/den,(1-c)/den,(1-c)/2/den,-2*c/den,(1-a)/den)
def response(co,f):
 b0,b1,b2,a1,a2=co;z=cmath.exp(-2j*math.pi*f/SR)
 return (b0+b1*z+b2*z*z)/(1+a1*z+a2*z*z)
def filt(x,co):
 b0,b1,b2,a1,a2=co;x1=x2=y1=y2=0.;out=[]
 for v in x:
  y=b0*v+b1*x1+b2*x2-a1*y1-a2*y2;out.append(y);x2,x1=x1,v;y2,y1=y1,y
 return out

def wavfile(file,values,sr):
 with wave.open(str(file),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes(struct.pack('<'+'h'*len(values),*values))
metadata=[]
for no,title,f,atk,rel,gap,dur,fc,shape in profiles:
 if no==1:
  original=(ROOT/'resources/chime-phone/phone-0.raw').read_bytes();q=list(struct.unpack(str(len(original))+'b',original));q=[0]*(PREFIX_MS*16)+q+[0]*((TAIL_MS-30)*16)
 else:
  n=(PREFIX_MS+dur*2+gap+TAIL_MS)*16;x=[0.]*n
  for begin in [PREFIX_MS,PREFIX_MS+dur+gap]:
   for i in range(dur*16):
    ms=i/16;env=1.
    if ms<atk:env=(ms/atk if shape=='线性圆角' else .5-.5*math.cos(math.pi*ms/atk))
    if ms>dur-rel:
     r=(dur-ms)/rel;env=min(env,r if shape=='线性圆角' else .5-.5*math.cos(math.pi*r))
    x[begin*16+i]=120*VOL/100*env*math.sin(2*math.pi*f*i/SR)
  co=biquad(fc);gain=abs(response(co,f));x=filt([v/gain for v in x],co)
  assert max(map(abs,x))<120,'Do not clip/normalize candidates individually'
  q=[int(v) for v in x]
 raw=struct.pack(str(len(q))+'b',*q);assert len(raw)<=8192
 (OUT/f'v{no:02}.raw').write_bytes(raw)
 # One click plays three pairs; each pair is the exact 8-bit watch candidate.
 audio=[]
 for j in range(3):audio.extend(v*256 for v in q);audio.extend([0]*(SR*7//10 if j<2 else 0))
 file=OUT/f'{no:02}-{f}Hz-{gap}ms.wav';wavfile(file,audio,SR)
 co=biquad(fc) if fc else None
 h2=(20*math.log10(max(abs(response(co,2*f)),1e-12)/abs(response(co,f))) if co else 0)
 row={'number':no,'title':title,'frequency_hz':f,'waveform':'pure sine (no added square/high harmonic)',
      'rounding':shape,'attack_ms':atk,'release_ms':rel,'gap_ms':gap,'tone_ms':dur,'decay':'flat plateau / no exponential',
      'lowpass_hz':fc or None,'filter_order':2 if fc else 0,'filter_h2_relative_attenuation_db':round(h2,2),
      'source_h2':'none','vol':VOL,'leading_silence_ms':PREFIX_MS,'tail_silence_ms':TAIL_MS,'samples':len(q),
      'peak_int8':max(map(abs,q)),'rms_int8':round(math.sqrt(sum(v*v for v in q)/len(q)),4),
      'wav':file.name,'raw_sha256':hashlib.sha256(raw).hexdigest()}
 metadata.append(row)
assert len(set(x['raw_sha256'] for x in metadata))==10
(OUT/'variants.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+'\n')
if args.write_resources:
 d=ROOT/'audition-app/resources/double-variants';d.mkdir(parents=True,exist_ok=True)
 for row in metadata:shutil.copyfile(OUT/f"v{row['number']:02}.raw",d/f"v{row['number']:02}.raw")
 shutil.copyfile(OUT/'variants.json',d/'variants.json')
 header='#pragma once\n#define N_VARIANTS 10\n'
 header+='static const uint32_t VARIANT_IDS[N_VARIANTS] = {'+','.join('RESOURCE_ID_DOUBLE_%02d'%r['number'] for r in metadata)+'};\n'
 header+='static const uint32_t VARIANT_SAMPLES[N_VARIANTS] = {'+','.join(str(r['samples']) for r in metadata)+'};\n'
 header+='static const char *const VARIANT_PARAMS[N_VARIANTS] = {'+','.join(json.dumps(f"{r['frequency_hz']}Hz  {r['tone_ms']}/{r['gap_ms']}/{r['tone_ms']}ms\\nA{r['attack_ms']} R{r['release_ms']}  LP{r['lowpass_hz'] or 0}").replace('\\\\n','\\n') for r in metadata)+'};\n'
 (ROOT/'audition-app/src/c/double_variants.h').write_text(header)

# Reference excerpts only: compensate playback level for listening, never claim SPL.
refs=[]
for name,input_file,start,end in [('手表录音参考',args.watch_recording,2.15,2.53),('真卡西欧参考',args.casio_recording,2.42,2.79)]:
 if not input_file:continue
 data=subprocess.check_output(['ffmpeg','-v','error','-i',input_file,'-ac','1','-ar','48000','-f','f32le','-'])
 x=struct.unpack(str(len(data)//4)+'f',data);excerpt=x[int(start*48000):int(end*48000)];gain=.32/max(map(abs,excerpt))
 a=[]
 for j in range(3):a.extend(max(-32767,min(32767,int(v*gain*32767))) for v in excerpt);a.extend([0]*(33600 if j<2 else 0))
 file=OUT/('reference-watch.wav' if '手表' in name else 'reference-casio.wav');wavfile(file,a,48000)
 refs.append({'name':name+'（仅参考播放增益补偿）','file':file.name,'gain':gain,'source_start_s':start,'source_end_s':end})
(OUT/'verify/reference-excerpts.json').write_text(json.dumps(refs,ensure_ascii=False,indent=2)+'\n')

items=[]
for row in metadata:
 audio='data:audio/wav;base64,'+base64.b64encode((OUT/row['wav']).read_bytes()).decode()
 desc=f"{row['frequency_hz']}Hz · {row['rounding']} · 起{row['attack_ms']}/收{row['release_ms']}ms · {row['tone_ms']}/{row['gap_ms']}/{row['tone_ms']}ms · LP {row['lowpass_hz'] or '无'} · vol35"
 items.append({'label':f"{row['number']:02} {row['title']}",'params':desc,'src':audio})
for r in refs:items.append({'label':r['name'],'params':'录音片段，增益补偿仅用于比较，不代表原声压；保留原音高/节奏','src':'data:audio/wav;base64,'+base64.b64encode((OUT/r['file']).read_bytes()).decode()})
page='''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>10个双响候选</title>
<style>body{font-family:system-ui;background:#141414;color:#eee;max-width:800px;margin:auto;padding:18px}button{font-size:18px;padding:12px;background:#2972ac;color:white;border:0;border-radius:8px}article{border:1px solid #555;padding:12px;margin:12px 0;border-radius:9px}small{display:block;margin:8px 0;color:#ccc}audio{width:100%;position:sticky;top:0;background:#222}h1{font-size:24px}</style>
<h1>10个双响：从紧促到圆润</h1><p>每次点击播3组。同一手机音量听，不用等整点。01为当前基准；04为真表3950Hz、100/100/100ms节奏对照，05同音高延长声段；后几号降低音高，供绕开手表谐振试听，不冒称完全复刻卡西欧。请选择编号再定版。</p><audio id="player" controls></audio><div id="list"></div><script>
const items=ITEMS;const player=document.getElementById('player');items.forEach((x,i)=>{let a=document.createElement('article'),b=document.createElement('button'),s=document.createElement('small');b.textContent='▶ '+x.label;s.textContent=x.params;b.onclick=()=>{player.src=x.src;player.play();document.title=x.label};a.append(b,s);document.getElementById('list').append(a)});
</script>'''.replace('ITEMS',json.dumps(items,ensure_ascii=False))
(OUT/'LISTEN.html').write_text(page)
print('Generated 10 distinct candidates, self-contained LISTEN.html, WAV group and audition resources:',OUT)
for r in metadata:print(r['number'],r['frequency_hz'],r['attack_ms'],r['release_ms'],r['gap_ms'],r['tone_ms'],r['lowpass_hz'],r['rms_int8'])
