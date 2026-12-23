#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
node --check src/pkjs/index.js
node --check src/pkjs/battery_telemetry.js
node test/battery_telemetry.test.js
work=${1:-/tmp/suunto-battery-telemetry-host}
rm -rf "$work"
mkdir -p "$work"
gcc -std=c11 -Wall -Wextra -Werror -Itest/stubs -Isrc/c \
  test/battery_telemetry_host.c src/c/battery_telemetry.c -o "$work/host-test"
"$work/host-test" exercise "$work"
"$work/host-test" clean_restart "$work"
"$work/host-test" crash "$work"
"$work/host-test" gap_restart "$work"
node test/battery_telemetry_host_exports.test.js "$work" "${2:-}"
pebble build
