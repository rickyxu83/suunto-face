'use strict';
const assert=require('assert'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const dir=path.join(root,'resources/chime-phone');
const presets=JSON.parse(fs.readFileSync(path.join(root,'src/common/chime-presets.json'),'utf8'));
const source=fs.readFileSync(path.join(root,'src/pkjs/index.js'),'utf8');
const start=source.indexOf('      function envAt(seg, ms) {');
const end=source.indexOf("      var csItem = clayConfig.getItemByMessageKey('ChimeSound');",start);
assert(start>=0&&end>start);
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8'));
assert.strictEqual(manifest.presets_sha256,hash(JSON.stringify(presets)),'presets changed: rerender phone PCM resources');
assert.strictEqual(manifest.clay_audio_sha256,hash(source.slice(start,end)),'Clay WebAudio changed: rerender phone PCM resources');
assert.strictEqual(manifest.global_scale,120/presets.previewGain);
assert.strictEqual(manifest.watch_sample_rate,16000);
assert.deepStrictEqual(manifest.sounds.map(s=>s.id),[0,4,5,6,7,8,2]);
for(const s of manifest.sounds){
 const bytes=fs.readFileSync(path.join(dir,`phone-${s.id}.raw`));
 assert.strictEqual(hash(bytes),s.sha256);assert.strictEqual(bytes.length,s.samples);
 assert.strictEqual(s.samples,presets.sounds[s.id].segs.reduce((a,s)=>a+s.ms+s.gap,0)*16);
 assert(s.samples<=8192);assert.strictEqual(s.clipped_samples,0);
 assert.strictEqual(s.peak,Math.max(...Array.from(bytes,(b)=>Math.abs(b>127?b-256:b))));
}
console.log('phone_chime_resources: PASS (actual WebAudio provenance, no clipping, unchanged relative vols, sizes, SHA)');
