#!/usr/bin/env bash
# Raise-window + chime-volume e2e on one platform (QEMU).
set -euo pipefail
PLAT=${1:?emery or gabbro}
case "$PLAT" in emery|gabbro) ;; *) exit 2 ;; esac
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
OUT=${OUT_DIR:-/tmp/suunto-tap-window-verify}
PBW=${PBW:-$ROOT/build/$(basename "$ROOT").pbw}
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
cd "$ROOT"
SDL_VIDEODRIVER=dummy pebble install --emulator "$PLAT" "$PBW" > "$OUT/install-$PLAT.log" 2>&1
LOG="$OUT/logs-$PLAT.txt"
PYTHONUNBUFFERED=1 pebble logs --emulator "$PLAT" > "$LOG" 2>&1 &
PID_LOG=$!
cleanup() {
    kill "$PID_LOG" 2>/dev/null || true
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
PLATFORM="$PLAT" PBW="$PBW" LOG_FILE="$LOG" OUT_DIR="$OUT" \
    node test/tap-window-e2e/e2e.js "$PKJS_PORT" > "$OUT/e2e-$PLAT.log" 2>&1 || {
        tail -30 "$OUT/e2e-$PLAT.log"; exit 1; }
tail -20 "$OUT/e2e-$PLAT.log"
printf 'PASS E2E %s; evidence: %s\n' "$PLAT" "$OUT"
