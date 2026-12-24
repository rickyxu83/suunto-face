#!/usr/bin/env bash
set -euo pipefail
ROOT=$(cd "$(dirname "$0")" && pwd)
OUT=${OUT_DIR:-/tmp/suunto-double-10-test}
mkdir -p "$OUT"
python3 - <<'PY'
import json,pathlib
p=pathlib.Path('/tmp/pb-emulator.json');j=json.loads(p.read_text()) if p.exists() else {}
for role in ['qemu','pypkjs']:
 pid=j.get('emery',{}).get('4.44',{}).get(role,{}).get('pid')
 if pid and pathlib.Path('/proc/%s/cmdline'%pid).exists():raise SystemExit('emery emulator already owned; refusing takeover')
PY
cd "$ROOT"
SDL_VIDEODRIVER=dummy pebble install --emulator emery build/audition-app.pbw > "$OUT/install.log" 2>&1
PYTHONUNBUFFERED=1 pebble logs --emulator emery > "$OUT/audition.log" 2>&1 &
LOG_PID=$!
cleanup() {
 kill "$LOG_PID" 2>/dev/null || true
 python3 - <<'PY'
import json,os,pathlib,signal
p=pathlib.Path('/tmp/pb-emulator.json');j=json.loads(p.read_text()) if p.exists() else {}
info=j.get('emery',{}).get('4.44',{})
for role,token in [('qemu','pebble-emery'),('pypkjs','pypkjs')]:
 pid=info.get(role,{}).get('pid')
 if pid:
  try:
   if token in pathlib.Path('/proc/%s/cmdline'%pid).read_bytes().decode():os.kill(pid,signal.SIGTERM)
  except OSError:pass
j.pop('emery',None);p.write_text(json.dumps(j,indent=4))
PY
}
trap cleanup EXIT
sleep 2
for no in $(seq 1 10); do
 pebble emu-button --emulator emery click select > /dev/null 2>&1
 sleep 1
 if [[ "$no" != 10 ]]; then pebble emu-button --emulator emery click down > /dev/null 2>&1; fi
done
sleep 1
python3 - "$OUT" <<'PY'
import json,re,sys,pathlib
out=pathlib.Path(sys.argv[1]);text=(out/'audition.log').read_text();rows=[]
for no in range(1,11):
 m=re.search(r'double10: version=%02d PCM (\d+)/(\d+)'%no,text)
 rows.append({'number':no,'pass':bool(m and m[1]==m[2]),'written':int(m[1]) if m else None,'expected':int(m[2]) if m else None})
(out/'emery-ten-results.json').write_text(json.dumps(rows,indent=2)+'\n')
assert all(r['pass'] for r in rows),rows
print('emery audition: 10/10 Select full PCM writes PASS')
PY
