#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
node --check src/pkjs/index.js
node --check src/pkjs/battery_telemetry.js
node test/battery_telemetry.test.js
node test/weather_audit.test.js
node test/plugin_page.test.js
node test/plugin_delivery.test.js
node test/chime_save_preview.test.js
node test/run-main-audit-tests.js
node test/trend_preview_contract.test.js
# Never delete an arbitrary caller-supplied directory; isolate each run.
parent=${1:-/tmp}
mkdir -p "$parent"
work=$(mktemp -d "$parent/suunto-battery-telemetry-host.XXXXXX")
trap 'rm -rf "$work"' EXIT
gcc -std=c11 -Wall -Wextra -Werror -Itest/stubs -Isrc/c \
  test/battery_telemetry_host.c src/c/battery_telemetry.c -o "$work/host-test"
"$work/host-test" exercise "$work"
"$work/host-test" clean_restart "$work"
"$work/host-test" crash "$work"
"$work/host-test" gap_restart "$work"
"$work/host-test" consent_off "$work"
"$work/host-test" consent_cycle "$work"
"$work/host-test" export_abort_edges "$work"
"$work/host-test" migrate_v1 "$work"
node test/battery_telemetry_host_exports.test.js "$work" "${2:-}"
pebble build
