#!/usr/bin/env python3
"""Telemetry snapshot for the raise-window + chime-volume e2e.
Adapted from test/chime-preview-e2e/read_snap.py: TelRequest key id is read
from build/appinfo.json instead of hardcoded (key ids shift between builds).
"""
import json, re, subprocess, sys, time
from pathlib import Path

plat = sys.argv[1]
ROOT = Path(__file__).resolve().parents[2]
LS = '/home/xu/.local/share/pebble-sdk/4.44/%s/localstorage/68177000-678c-495b-98e7-c4190cf592a4' % plat
LS = LS + '.dat'
m = re.search(r'var COUNTER_NAMES = \[(.*?)\];', (ROOT / 'src/pkjs/battery_telemetry.js').read_text(), re.S)
NAMES = re.findall(r"'([^']+)'", m.group(1))
APP_KEYS = json.load(open(ROOT / 'build/appinfo.json'))['appKeys']
TEL_REQUEST = int(APP_KEYS['TelRequest'])

def hist():
    raw = open(LS, 'rb').read().decode('utf-8', errors='ignore')
    dec = json.JSONDecoder()
    best = None
    for mm in re.finditer(r'\{"schema":1,"records":\[', raw):
        try:
            obj, _ = dec.raw_decode(raw[mm.start():])
            stamp = obj['records'][-1]['received_at_ms'] if obj['records'] else -1
            best_stamp = best['records'][-1]['received_at_ms'] if best and best['records'] else -1
            if stamp > best_stamp:
                best = obj
        except Exception:
            pass
    return best

h0 = hist()
known = set(r['values'][1] for r in h0['records']) if h0 else set()
subprocess.run(['pebble', 'send-app-message', '--emulator', plat, '--uint', '%d=1' % TEL_REQUEST],
               capture_output=True, timeout=30)
t0 = time.time()
while time.time() - t0 < 30:
    time.sleep(0.5)
    try:
        h = hist()
    except Exception:
        continue
    if not h:
        continue
    new = [r for r in h['records'] if r['values'][1] not in known]
    if new:
        vals = new[-1]['values']
        print(json.dumps({NAMES[i]: vals[16 + i] for i in range(len(NAMES)) if 16 + i < len(vals)}))
        sys.exit(0)
sys.stderr.write('snapshot timeout\n')
sys.exit(1)
