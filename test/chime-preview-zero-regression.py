#!/usr/bin/env python3
"""Whitelist only the phone-reference chime block; P0/A/B, UI, telemetry unchanged."""
import json, re, subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
BASE='2901b41'
def original(path):return subprocess.check_output(['git','show',BASE+':'+path],cwd=ROOT)
old=original('src/c/main.c').decode();new=(ROOT/'src/c/main.c').read_text()
a=old.index('// ---------------- Hourly chime (speaker PCM');b=old.index('static void maybe_hourly_chime(void)',a)
c=new.index('// ---------------- Phone-reference chime');d=new.index('static void maybe_hourly_chime(void)',c)
assert new[:c]+old[a:b]+new[d:]==old
print('main.c ALL bytes outside phone-reference chime block IDENTICAL to',BASE)
print('P0/A/B, RTW, tap verification, page/pinning, inbox save command, hourly gate: IDENTICAL')
paths=subprocess.check_output(['git','ls-tree','-r','--name-only',BASE,'src'],cwd=ROOT).decode().splitlines()
for p in paths:
 if p=='src/c/main.c':continue
 assert (ROOT/p).read_bytes()==original(p),p
 print(p+': IDENTICAL')
bp=json.loads(original('package.json'));np=json.loads((ROOT/'package.json').read_text())
media=np['pebble']['resources']['media']
assert len(media)==7 and all(m['type']=='raw' and m['name'].startswith('CHIME_PHONE_') for m in media)
np['pebble']['resources']=bp['pebble']['resources'];assert np==bp
print('package.json: ONLY raw resources appended; all key IDs/UUID/version/permissions unchanged')
wb=(ROOT/'wscript').read_text();added='''    # Never ship stale phone-reference PCM after presets/WebAudio are edited.
    check = os.path.join(ctx.path.abspath(), 'test', 'phone_chime_resources.test.js')
    if ctx.exec_command(['node', check]) != 0:
        ctx.fatal('Phone PCM reference is stale; rerun scripts/render-phone-chime.js')
'''
assert wb.replace(added,'').encode()==original('wscript')
print('wscript: only provenance build gate added')
print('OVERALL ZERO REGRESSION PASS; vols/presets and phone WebAudio are unchanged')
