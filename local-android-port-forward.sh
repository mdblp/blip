#!/usr/bin/env bash
# Opens the local YourLoops stack on an Android phone plugged in over USB.
# Usage: ./local-android-port-forward.sh [up|down|status]
# Before the first run, in Chrome on the phone: chrome://flags, enable
# "Enable command line on non-rooted devices", then relaunch Chrome.
set -euo pipefail

PORTS=(3000 3001 3043)
CHROME_CMDLINE=/data/local/tmp/chrome-command-line
CHROME_FLAGS='_ --host-resolver-rules="MAP api-public 127.0.0.1,MAP mockauth0 127.0.0.1" --ignore-certificate-errors'

check_device() {
  if ! adb get-state >/dev/null 2>&1; then
    echo "No authorized device: plug the phone and accept the USB debugging prompt." >&2
    exit 1
  fi
}

up() {
  check_device
  for port in "${PORTS[@]}"; do
    nc -z -w2 127.0.0.1 "$port" || echo "Warning: nothing listens on localhost:$port"
    adb reverse "tcp:$port" "tcp:$port"
  done
  adb shell "echo '$CHROME_FLAGS' > $CHROME_CMDLINE"
  # Chrome reads the command line file only at startup
  adb shell am force-stop com.android.chrome
  status
  echo
  echo "On the phone, open http://localhost:3001"
  echo "DevTools: chrome://inspect/#devices in desktop Chrome"
}

down() {
  check_device
  adb reverse --remove-all
  adb shell rm -f "$CHROME_CMDLINE"
  adb shell am force-stop com.android.chrome
  echo "Removed port forwarding and Chrome command line. You can set the Chrome flag back to Default."
}

status() {
  check_device
  echo "Forwarded ports:"
  adb reverse --list
  echo "Chrome command line:"
  adb shell "cat $CHROME_CMDLINE 2>/dev/null || echo '(none)'"
}

case "${1:-up}" in
  up) up ;;
  down) down ;;
  status) status ;;
  *) echo "Usage: $0 [up|down|status]" >&2; exit 1 ;;
esac
