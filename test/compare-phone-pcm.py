#!/usr/bin/env python3
"""Compare baseline C synthesis and exported QEMU PCM to actual phone WebAudio.
Uses only Python stdlib; no ideal-oscillator mock and no numpy dependency.
"""
import cmath, hashlib, json, math, re, struct, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
REF = Path(sys.argv[1])
DUMP = Path(sys.argv[2]) if len(sys.argv) > 2 else None
presets = json.loads((ROOT / 'src/common/chime-presets.json').read_text())
ids = [0,4,5,6,7,8,2]
old = subprocess.check_output(['git','show','2901b41:src/c/main.c'],cwd=ROOT).decode()
def func(name):
    m = re.search(r'^static [^;\n]*\b'+name+r'\([^;]*?\)\s*\{', old, re.M)
    assert m, name
    a = old.index('{',m.start()); depth=1
    for b in range(a+1,len(old)):
        depth += (old[b]=='{')-(old[b]=='}')
        if not depth:return old[m.start():b+1]
    raise ValueError(name)
code = '#include <stdint.h>\n#include <stdio.h>\n#include <stdlib.h>\n#include <math.h>\n'
code += '#include "'+str(ROOT/'src/c/chime_presets_gen.h')+'"\n'
code += '#include "'+str(ROOT/'src/c/chime_sin512.h')+'"\n'
code += 'static uint32_t s_seg_idx,s_seg_pos,s_nsegs;static int s_pcm_sound;\n'
code += '\n'.join(func(n) for n in ['chime_sin_q15','chime_phase','chime_polyblep','chime_next_sample'])
code += '\nint main(int argc,char**argv){int id=atoi(argv[1]);s_pcm_sound=id;s_nsegs=CHIME_PRESET_NSEGS[id];for(unsigned i=0;i<s_nsegs;i++){unsigned n=(CHIME_PRESET_SEGS[id][i].ms+CHIME_PRESET_SEGS[id][i].gap)*16;for(unsigned j=0;j<n;j++){int8_t v=(int8_t)chime_next_sample();fwrite(&v,1,1,stdout);}}return 0;}\n'
(REF/'baseline-exact.c').write_text(code)
subprocess.run(['gcc','-O2',str(REF/'baseline-exact.c'),'-lm','-o',str(REF/'baseline-exact')],check=True)
def fft(x):
    n=1
    while n<len(x):n*=2
    a=[complex(v) for v in x]+[0j]*(n-len(x));j=0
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
                u=a[start+k];v=a[start+k+size//2]*w
                a[start+k]=u+v;a[start+k+size//2]=u-v;w*=w0
        size*=2
    return a

def spectrum(x):
    # Hann over the entire clip; report strongest bins, not fake SPL.
    v=[a*(.5-.5*math.cos(2*math.pi*i/(len(x)-1))) for i,a in enumerate(x)]
    f=fft(v);n=len(f);bins=sorted(range(1,n//2),key=lambda i:abs(f[i]),reverse=True)
    chosen=[]
    for i in bins:
        hz=i*16000/n
        if all(abs(hz-c['hz'])>35 for c in chosen):chosen.append({'hz':round(hz,2),'relative_db':round(20*math.log10(max(abs(f[i]),1e-12)/max(abs(f[bins[0]]),1e-12)),2)})
        if len(chosen)==4:break
    return chosen

def metrics(x,ref):
    errors=[a-b for a,b in zip(x,ref)];rmse=math.sqrt(sum(e*e for e in errors)/len(errors))
    rms=math.sqrt(sum(v*v for v in ref)/len(ref))
    env=[]
    for start in range(0,len(x),16):
        a=x[start:start+16];b=ref[start:start+16]
        env.append(abs(math.sqrt(sum(v*v for v in a)/len(a))-math.sqrt(sum(v*v for v in b)/len(b))))
    window=[.5-.5*math.cos(2*math.pi*i/(len(x)-1)) for i in range(len(x))]
    fx=fft([a*w for a,w in zip(x,window)]);fr=fft([a*w for a,w in zip(ref,window)])
    spectral_error=math.sqrt(sum((abs(a)-abs(b))**2 for a,b in zip(fx,fr))/sum(abs(b)**2 for b in fr))
    actual_rms=math.sqrt(sum(v*v for v in x)/len(x))
    return {'spectral_magnitude_relative_error_percent':round(100*spectral_error,4),
            'rms_level_difference_db':round(20*math.log10(actual_rms/rms),4),
            'sample_rmse_int8_units':round(rmse,6),'relative_rmse_percent':round(100*rmse/rms,4),
            'snr_db':round(20*math.log10(rms/max(rmse,1e-12)),3),
            'max_sample_error':round(max(map(abs,errors)),6),'mean_1ms_rms_envelope_error':round(sum(env)/len(env),6),
            'max_1ms_rms_envelope_error':round(max(env),6),'peak':max(map(abs,x)),'spectrum_peaks':spectrum(x)}
results=[]
for sid in ids:
    raw=subprocess.check_output([str(REF/'baseline-exact'),str(sid)])
    (REF/f'baseline-{sid}.raw').write_bytes(raw)
    baseline=list(struct.unpack(f'{len(raw)}b',raw))
    floats=(REF/f'phone-16k-{sid}.f32').read_bytes()
    target=[v*120/presets['previewGain'] for v in struct.unpack(f'{len(floats)//4}f',floats)]
    data=(REF/f'phone-{sid}.raw').read_bytes();quant=list(struct.unpack(f'{len(data)}b',data))
    assert len(baseline)==len(target)==len(quant)
    row={'id':sid,'samples':len(quant),'baseline_vs_phone':metrics(baseline,target),'new_vs_phone':metrics(quant,target),
         'target_spectrum_peaks':spectrum(target),'vol':[s['vol'] for s in presets['sounds'][sid]['segs']]}
    if DUMP:
        actual=(DUMP/f'qemu-{sid}.raw').read_bytes()
        assert actual==data, f'QEMU PCM differs from phone resource id={sid}'
        row['qemu_pcm_exact_match']=True;row['qemu_sha256']=hashlib.sha256(actual).hexdigest()
    assert row['new_vs_phone']['max_sample_error']<=1.000001
    results.append(row)
(REF/'comparison.json').write_text(json.dumps(results,indent=2)+'\n')
for r in results:print(r['id'],'RMSE% old/new',r['baseline_vs_phone']['relative_rmse_percent'],r['new_vs_phone']['relative_rmse_percent'],'envelope mean old/new',r['baseline_vs_phone']['mean_1ms_rms_envelope_error'],r['new_vs_phone']['mean_1ms_rms_envelope_error'])
