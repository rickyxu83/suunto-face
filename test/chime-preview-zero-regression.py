#!/usr/bin/env python3
"""Assert every baseline production byte stays unchanged outside the save hook.
P0/A/B, telemetry, plugin page/pinfix and all chime waveform/volume math included.
"""
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = '842303a'

def original(path):
    return subprocess.check_output(['git', 'show', BASE + ':' + path], cwd=ROOT)

def function_span(text, name):
    # Mask comments/string literals without changing byte offsets, then match
    # the actual definition (not a prototype or call).
    masked = re.sub(r'/\*.*?\*/|//[^\n]*|"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'',
                    lambda m: ' ' * len(m[0]), text, flags=re.S)
    match = re.search(r'^static [^;\n]*\b' + re.escape(name) + r'\([^;]*?\)\s*\{', masked, re.M)
    assert match, name
    start = match.start()
    pos = masked.index('{', start)
    depth = 1
    for end in range(pos + 1, len(masked)):
        depth += (masked[end] == '{') - (masked[end] == '}')
        if not depth:
            return start, end + 1
    raise AssertionError('unterminated ' + name)

base_main = original('src/c/main.c').decode()
new_main = (ROOT / 'src/c/main.c').read_text()
bs, be = function_span(base_main, 'inbox_received')
ns, ne = function_span(new_main, 'inbox_received')
assert new_main[:ns] + base_main[bs:be] + new_main[ne:] == base_main
print('main.c: ALL bytes outside inbox_received IDENTICAL to', BASE)
for name in ['health_handler', 'hr_is_visible_now', 'accel_data_handler',
             'rate_change_cb', 'boost_end_cb', 'tap_handler', 'apply_tap_settings',
             'bezel_tap_verified', 'chime_play_sound', 'chime_next_sample',
             'maybe_hourly_chime', 'effective_home_page', 'rebuild_active_pages']:
    a, b = function_span(base_main, name)
    c, d = function_span(new_main, name)
    assert base_main[a:b] == new_main[c:d], name
    print(name + ': IDENTICAL (P0/A/B, page pinning, chime chain)')

toggle = '''      },
      {
        type: 'toggle',
        messageKey: 'ChimePreview',
        defaultValue: false,
        label: '保存后在手表试听',
        description: '仅本次保存试听所选音效，同音也可重听；再次打开默认关闭。整点报时关闭也可试听，系统静音或勿扰仍可能阻止发声。'
'''
new_js = (ROOT / 'src/pkjs/index.js').read_text()
base_js = original('src/pkjs/index.js').decode()
assert new_js.count(toggle) == 1
normalized = new_js.replace(toggle, '')
start = normalized.index('// One token per explicit audition;')
end = normalized.index('\n});', start) + len('\n});')
bs = base_js.index("Pebble.addEventListener('webviewclosed', function(e) {")
be = base_js.index('\n});', bs) + len('\n});')
normalized = normalized[:start] + base_js[bs:be] + normalized[end:]
assert normalized == base_js
print('PKJS index: ALL bytes outside checkbox and one-shot webviewclosed hook IDENTICAL')
paths = subprocess.check_output(['git', 'ls-tree', '-r', '--name-only', BASE, 'src'], cwd=ROOT).decode().splitlines()
for path in paths:
    if path in ['src/c/main.c', 'src/pkjs/index.js']:
        continue
    assert (ROOT / path).read_bytes() == original(path), path
    print(path + ': IDENTICAL')
base_package = json.loads(original('package.json'))
new_package = json.loads((ROOT / 'package.json').read_text())
assert new_package['pebble']['messageKeys'][-1] == 'ChimePreview'
new_package['pebble']['messageKeys'].pop()
assert new_package == base_package, 'metadata or existing key IDs changed'
print('package.json: only APPENDED ChimePreview; original IDs/UUID/version/permissions unchanged')
print('OVERALL ZERO REGRESSION: PASS (including unchanged vol35 presets and telemetry)')
