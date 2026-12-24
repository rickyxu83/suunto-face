#!/usr/bin/env python3
"""Verify common timing/peak, report spectral differences (not a listening score)."""
import base64,cmath,hashlib,io,json,math,struct,sys,wave
from pathlib import Path
OUT=Path(sys.argv[1]);metadata=json.loads((OUT/'variants.json').read_text())
def fft(x):
 n=2048;a=list(map(complex,x))+[0j]*(n-len(x));j=0
 for i in range(1,n):
  bit=n>>1
  while j&bit:j^=bit;bit>>=1
  j^=bit
  if i<j:a[i],a[j]=a[j],a[i]
 size=2
 while size<=n:
  w0=cmath.exp(-2j*math.pi/size)
  for start in range(0,n,size):
   w=1
   for k in range(size//2):
    u=a[start+k];v=a[start+k+size//2]*w;a[start+k]=u+v;a[start+k+size//2]=u-v;w*=w0
  size*=2
 return a[:n//2]
rows=[];vectors=[]
for m in metadata:
 raw=(OUT/f"v{m['number']:02}.raw").read_bytes();assert len(raw)==6400 and hashlib.sha256(raw).hexdigest()==m['raw_sha256']
 x=list(struct.unpack('6400b',raw));assert max(map(abs,x))==41 and x[:640]==[0]*640
 assert x[2240:3840]==[0]*1600 and x[640:2240]==x[3840:5440]
 assert (m['carrier_hz'],m['tone_ms'],m['gap_ms'],m['attack_ms'],m['release_ms'])==(3950,100,100,5,10)
 tone=x[640:2240];f=fft([v*(.5-.5*math.cos(2*math.pi*i/1599)) for i,v in enumerate(tone)]);mag=list(map(abs,f));energy=sum(v*v for v in mag)
 vec=[v/math.sqrt(energy) for v in mag];vectors.append(vec)
 peaks=[]
 for k in sorted(range(1,len(mag)),key=lambda i:mag[i],reverse=True):
  hz=k*16000/2048
  if all(abs(hz-p['hz'])>60 for p in peaks):peaks.append({'hz':round(hz,2),'db_relative':round(20*math.log10(max(mag[k],1e-12)/max(mag)),2)})
  if len(peaks)==5:break
 assert abs(peaks[0]['hz']-3950)<15,peaks
 bands={}
 for name,lo,hi in [('lower',1200,2500),('carrier',3500,4350),('mid',4350,6800),('high',6800,8000)]:
  bands[name]=round(100*sum(v*v for k,v in enumerate(mag) if lo<=k*16000/2048<hi)/energy,3)
 with wave.open(str(OUT/m['wav'])) as w:assert (w.getnchannels(),w.getframerate(),w.getsampwidth())==(1,16000,2)
 rows.append({'number':m['number'],'model':m['model'],'peak':41,'tone_samples':1600,'gap_samples':1600,'spectrum_peaks':peaks,'band_energy_percent':bands})
pairs=[]
for i in range(10):
 for j in range(i+1,10):pairs.append({'a':i+1,'b':j+1,'normalized_spectral_distance':round(math.sqrt(sum((x-y)**2 for x,y in zip(vectors[i],vectors[j]))),5)})
assert min(p['normalized_spectral_distance'] for p in pairs)>.015,'Near-identical spectra: revise a model, not just its label'
s=(OUT/'LISTEN.html').read_text();items=json.loads(s.split('const items=')[1].split(';const player=')[0]);assert len(items)==12
for x in items:
 b=base64.b64decode(x['src'].split(',',1)[1]);wave.open(io.BytesIO(b)).close()
result={'uniform_timing_peak':'PASS','unique_pcm':10,'embedded_audio':12,'timbres':rows,'pairwise_spectral_distances':pairs,'closest_pair':min(pairs,key=lambda p:p['normalized_spectral_distance']),'note':'Distance verifies different digital spectra, not guaranteed human timbre discrimination.'}
(OUT/'verify/timbre-metrics.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('PASS: 10 distinct spectra, fixed main carrier/100-100-100/peak41, 12 playable WAVs')
print('Closest spectral pair:',result['closest_pair'])
for r in rows:print(r['number'],r['model'],r['band_energy_percent'])
