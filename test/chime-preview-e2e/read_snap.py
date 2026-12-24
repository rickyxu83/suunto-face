import json, re, subprocess, sys, time
from pathlib import Path
plat = sys.argv[1]
LS = '/home/xu/.local/share/pebble-sdk/4.44/%s/localstorage/68177000-678c-495b-98e7-c4190cf592a4.dat' % plat
m = re.search(r'var COUNTER_NAMES = \[(.*?)\];', (Path(__file__).resolve().parents[2] / 'src/pkjs/battery_telemetry.js').read_text(), re.S)
NAMES = re.findall(r"'([^']+)'", m.group(1))

def hist():
    raw = open(LS, 'rb').read().decode('utf-8', errors='ignore')
    dec = json.JSONDecoder()
    best = None
    for mm in re.finditer(r'\{"schema":1,"records":\[', raw):
        try:
            obj, _ = dec.raw_decode(raw[mm.start():])
            # dbm.dumb can reuse an earlier slot for a smaller value. Physical
            # file order is not chronology; stale JSON may remain later in .dat.
            stamp = obj['records'][-1]['received_at_ms'] if obj['records'] else -1
            best_stamp = best['records'][-1]['received_at_ms'] if best and best['records'] else -1
            if stamp > best_stamp:
                best = obj
        except Exception:
            pass
    return best

h0 = hist()
known = set(r['values'][1] for r in h0['records']) if h0 else set()
subprocess.run(['pebble', 'send-app-message', '--emulator', plat, '--uint', '10044=1'], capture_output=True, timeout=30)
t0 = time.time()
while time.time() - t0 < 30:
    time.sleep(0.5)
    try:
        h = hist()
    except Exception:
        continue
    if not h: continue
    new = [r for r in h['records'] if r['values'][1] not in known]
    if new:
        vals = new[-1]['values']
        print(json.dumps({NAMES[i]: vals[16+i] for i in range(len(NAMES)) if 16+i < len(vals)}))
        sys.exit(0)
sys.stderr.write('snapshot timeout\n')
sys.exit(1)
