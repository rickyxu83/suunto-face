#!/usr/bin/env python3
"""Export the REAL running QEMU app's buffer through SDK GDB, then byte-compare."""
import hashlib, json, subprocess, sys
from pathlib import Path
platform, sid, out = sys.argv[1], int(sys.argv[2]), Path(sys.argv[3])
root = Path(__file__).resolve().parents[2]
expected = (root / 'resources/chime-phone' / ('phone-%d.raw' % sid)).read_bytes()
p = out / ('qemu-%d.raw' % sid)
commands = ('p s_pcm_sample_count\n'
            'dump binary memory %s &s_pcm_all[0] &s_pcm_all[%d]\n'
            'detach\nquit\n') % (p, len(expected))
r = subprocess.run(['pebble','gdb','--emulator',platform],cwd=root,input=commands,text=True,
                   stdout=subprocess.PIPE,stderr=subprocess.STDOUT,timeout=45)
(out / ('qemu-%d-gdb.log' % sid)).write_text(r.stdout)
assert r.returncode == 0, r.stdout
assert p.is_file(), r.stdout
actual = p.read_bytes()
assert actual == expected, 'QEMU data differs from reference id=%d' % sid
print(json.dumps({'qemu_pcm_exact_match':True,'samples':len(actual),
                  'sha256':hashlib.sha256(actual).hexdigest(),'file':str(p)}))
