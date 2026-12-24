#!/usr/bin/env bash
# Real QEMU + PKJS + Clay DOM save flow, followed by plugin-page/pinning regression.
set -euo pipefail
PLAT=${1:?emery or gabbro}
case "$PLAT" in emery|gabbro) ;; *) exit 2 ;; esac
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
OUT=${OUT_DIR:-/tmp/suunto-chime-save-verify}
PBW=${PBW:-$ROOT/build/suunto-chime-save-preview.pbw}
CDP=${CDP_PORT:-9438}
mkdir -p "$OUT"
# Do not take over an emulator another task may own.
python3 - "$PLAT" <<'PY'
import json, pathlib, sys
p = pathlib.Path('/tmp/pb-emulator.json')
j = json.loads(p.read_text()) if p.exists() else {}
for role in ('qemu', 'pypkjs'):
    pid = j.get(sys.argv[1], {}).get('4.44', {}).get(role, {}).get('pid')
    if pid and pathlib.Path('/proc/%s/cmdline' % pid).exists():
        raise SystemExit('Refusing to reuse live %s %s pid=%s' % (sys.argv[1], role, pid))
PY
FIX="$OUT/fixture-$PLAT.json"
python3 "$ROOT/test/chime-preview-e2e/write_pp_fixture.py" "$FIX" phone 73
cd "$ROOT"
node test/chime-preview-e2e/gen-clay-html.js "$OUT/clay-base.html" > "$OUT/gen-clay.log" 2>&1
SDL_VIDEODRIVER=dummy PYPKJS_PLUGIN_FIXTURES="$FIX" pebble install --emulator "$PLAT" "$PBW" > "$OUT/install-$PLAT.log" 2>&1
LOG="$OUT/logs-$PLAT.txt"
PYTHONUNBUFFERED=1 pebble logs --emulator "$PLAT" > "$LOG" 2>&1 &
PID_LOG=$!
/usr/lib/chromium/chromium --headless=new --no-sandbox --disable-gpu --no-proxy-server --remote-debugging-port="$CDP" --user-data-dir="$OUT/chrome-$PLAT" about:blank > "$OUT/chrome-$PLAT.log" 2>&1 &
PID_CHR=$!
cleanup() {
    kill "$PID_LOG" "$PID_CHR" 2>/dev/null || true
    # Only stop the emulator started for this run, not other platforms.
    python3 - "$PLAT" <<'PY'
import json, os, pathlib, signal, sys
p = pathlib.Path('/tmp/pb-emulator.json')
j = json.loads(p.read_text()) if p.exists() else {}
info = j.get(sys.argv[1], {}).get('4.44', {})
for role, token in [('qemu', 'pebble-' + sys.argv[1]), ('pypkjs', 'pypkjs')]:
    pid = info.get(role, {}).get('pid')
    if pid:
        try:
            cmd = pathlib.Path('/proc/%s/cmdline' % pid).read_bytes().decode().replace('\0', ' ')
            if token in cmd: os.kill(pid, signal.SIGTERM)
        except (OSError, UnicodeError): pass
j.pop(sys.argv[1], None)
p.write_text(json.dumps(j, indent=4))
PY
}
trap cleanup EXIT
sleep 4
PKJS_PORT=$(python3 -c "import json; print(json.load(open('/tmp/pb-emulator.json'))['$PLAT']['4.44']['pypkjs']['port'])")
PLATFORM="$PLAT" PBW="$PBW" LOG_FILE="$LOG" FIXTURE_FILE="$FIX" OUT_DIR="$OUT" \
    node test/chime-preview-e2e/e2e.js "$PKJS_PORT" "$CDP" > "$OUT/e2e-$PLAT.log" 2>&1
printf 'PASS E2E %s; results: %s/e2e-pinfix-results-%s.json\n' "$PLAT" "$OUT" "$PLAT"
