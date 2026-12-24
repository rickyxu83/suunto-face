'use strict';
// Execute the UNMODIFIED Clay WebAudio functions in Chromium OfflineAudioContext.
// Export the phone reference at 48kHz, then browser-resample to watch 16kHz.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const {spawn} = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || '/tmp/suunto-phone-reference');
const WRITE = process.argv.includes('--write-resources');
const presets = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/common/chime-presets.json'), 'utf8'));
const source = fs.readFileSync(path.join(ROOT, 'src/pkjs/index.js'), 'utf8');
const start = source.indexOf('      function envAt(seg, ms) {');
const end = source.indexOf("      var csItem = clayConfig.getItemByMessageKey('ChimeSound');", start);
if (start < 0 || end < 0) throw new Error('Clay audio functions not found');
const functions = source.slice(start, end);
const hash = b => crypto.createHash('sha256').update(b).digest('hex');
const ids = [0,4,5,6,7,8,2];
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, {recursive:true});
(async () => {
  const port = 9459;
  const child = spawn('/usr/lib/chromium/chromium', ['--headless=new','--no-sandbox','--disable-gpu','--no-proxy-server',
    '--remote-debugging-port='+port,'--user-data-dir='+path.join(OUT,'chromium-profile'),'about:blank'], {stdio:'ignore'});
  let ws;
  try {
    let targets;
    for(let i=0;i<50;i++) { try {targets=await (await fetch('http://127.0.0.1:'+port+'/json')).json();break;} catch(e){await sleep(200);} }
    if (!targets) throw new Error('Chromium CDP did not start');
    ws = new WebSocket(targets.find(x=>x.type==='page').webSocketDebuggerUrl);
    await new Promise((res,rej)=>{ws.addEventListener('open',res);ws.addEventListener('error',rej);});
    let seq=0;const pending=new Map();
    ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}});
    function evaluate(expression) {const id=++seq;ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression,awaitPromise:true,returnByValue:true}}));return new Promise(r=>pending.set(id,r));}
    const manifest = {source:'unmodified Clay WebAudio, Chromium OfflineAudioContext 48kHz -> 16kHz',
      presets_sha256:hash(JSON.stringify(presets)),clay_audio_sha256:hash(functions),
      phone_sample_rate:48000,watch_sample_rate:16000,watch_format:'signed int8',
      global_scale:120/presets.previewGain,vol_policy:'presets unchanged; no per-sound normalization',sounds:[]};
    for(const id of ids) {
      const totalMs=presets.sounds[id].segs.reduce((a,s)=>a+s.ms+s.gap,0);
      const expression=`(async function(){
        var CHIME_PRESETS=${JSON.stringify(presets)};
        var AC=OfflineAudioContext,ctx=null,liveOscs=[],GAIN_SCALE=CHIME_PRESETS.previewGain;
        ${functions}
        ctx=new OfflineAudioContext(1,${Math.round((totalMs+30)*48)},48000);
        // Offline contexts do not resume; keep the real scheduling code otherwise intact.
        ctx.resume=undefined;
        playPhonePreview('${id}');
        var rendered=await ctx.startRendering();
        var phone=rendered.getChannelData(0).slice(1440);
        var down=new OfflineAudioContext(1,${totalMs*16},16000);
        var buffer=down.createBuffer(1,phone.length,48000);buffer.copyToChannel(phone,0);
        var src=down.createBufferSource();src.buffer=buffer;src.connect(down.destination);src.start(0);
        var watch=(await down.startRendering()).getChannelData(0);
        function b64(a){var u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength),s='';for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s);}
        return {phone:b64(phone),watch:b64(watch)};
      })()`;
      const r=await evaluate(expression);
      if(r.error || r.result.exceptionDetails) throw new Error(JSON.stringify(r));
      const data=r.result.result.value;
      const phone=Buffer.from(data.phone,'base64'), target=Buffer.from(data.watch,'base64');
      const pcm=Buffer.alloc(totalMs*16);let clipped=0,peak=0;
      for(let i=0;i<pcm.length;i++) {
        const v=target.readFloatLE(i*4)*manifest.global_scale;
        if(Math.abs(v)>120)clipped++;
        const q=Math.max(-120,Math.min(120,Math.trunc(v)));pcm.writeInt8(q,i);peak=Math.max(peak,Math.abs(q));
      }
      fs.writeFileSync(path.join(OUT,`phone-48k-${id}.f32`),phone);
      fs.writeFileSync(path.join(OUT,`phone-16k-${id}.f32`),target);
      fs.writeFileSync(path.join(OUT,`phone-${id}.raw`),pcm);
      manifest.sounds.push({id,total_ms:totalMs,samples:pcm.length,sha256:hash(pcm),peak,clipped_samples:clipped});
      console.log('Rendered',id,totalMs+'ms',pcm.length+' samples', 'peak='+peak,'clipped='+clipped);
    }
    if(manifest.sounds.some(s=>s.clipped_samples)) throw new Error('Reference exceeds common 120 scale; do not silently clip or normalize individual sounds');
    fs.writeFileSync(path.join(OUT,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
    if(WRITE) {
      const dir=path.join(ROOT,'resources/chime-phone');fs.mkdirSync(dir,{recursive:true});
      for(const id of ids)fs.copyFileSync(path.join(OUT,`phone-${id}.raw`),path.join(dir,`phone-${id}.raw`));
      fs.copyFileSync(path.join(OUT,'manifest.json'),path.join(dir,'manifest.json'));
    }
  } finally {if(ws)ws.close();child.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
