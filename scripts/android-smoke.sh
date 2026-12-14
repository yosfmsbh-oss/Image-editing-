#!/usr/bin/env bash
set -euo pipefail
mkdir -p android-test-results
trap 'adb logcat -d > android-test-results/logcat.txt || true; adb shell dumpsys meminfo com.textonimage.app > android-test-results/memory-final.txt || true' EXIT
apk=$(find extracted -type f -name '*.apk' -path '*/build/outputs/apk/*' -print -quit)
test -n "$apk"
adb install -r "$apk"
adb shell svc wifi disable
adb shell svc data disable
adb logcat -c
for i in 1 2 3; do
  adb shell am force-stop com.textonimage.app
  adb shell am start -W -n com.textonimage.app/.MainActivity | tee "android-test-results/start-$i.txt"
  grep -q 'Status: ok' "android-test-results/start-$i.txt"
  sleep 3
  adb shell pidof com.textonimage.app
  adb shell input keyevent KEYCODE_HOME
  adb shell am start -W -n com.textonimage.app/.MainActivity
  sleep 2
  adb shell pidof com.textonimage.app
done
adb shell uiautomator dump /sdcard/editor.xml
adb pull /sdcard/editor.xml android-test-results/editor.xml
grep -q 'com.textonimage.app' android-test-results/editor.xml
adb exec-out screencap -p > android-test-results/screen.png
adb shell dumpsys meminfo com.textonimage.app > android-test-results/memory.txt
adb logcat -d -b crash > android-test-results/crashes.txt
if grep -q 'Process: com.textonimage.app' android-test-results/crashes.txt; then exit 1; fi
echo 'PASS: installation, offline startup, three cold launches, background/foreground and crash check'
