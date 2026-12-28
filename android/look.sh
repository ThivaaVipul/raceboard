#!/usr/bin/env bash
# Installs the app on the virtual phone, plays a little and takes pictures. Chrome is told to trust the site without the signing key.
mkdir -p look
shell() { timeout 40 adb shell "$@"; }
pic() { timeout 20 adb exec-out screencap -p > "look/$1.png" || echo "no picture $1"; }
app() { shell am start -W app.raceboard/com.google.androidbrowserhelper.trusted.LauncherActivity | grep -E 'Status|TotalTime'; }
sleep 30   # a phone that has just started is still busy
adb install out/raceboard.apk
echo 'chrome --disable-fre --no-first-run --no-default-browser-check --disable-accelerated-2d-canvas --disable-digital-asset-link-verification-for-url="https://raceboard.web.app"' > flags
adb push flags /data/local/tmp/chrome-command-line
shell am set-debug-app --persistent com.android.chrome
shell dumpsys package com.android.chrome | grep -m1 versionName
shell am start -W -a android.intent.action.VIEW -d 'https://raceboard.web.app/privacy/' com.android.chrome | grep Status; sleep 15
shell input keyevent KEYCODE_HOME; sleep 2; adb logcat -c
app; sleep 1; pic 1-start; sleep 25; pic 2-open
adb forward tcp:9222 localabstract:chrome_devtools_remote
state() { node android/ask.mjs '({view: document.body.dataset.view, app: matchMedia("(display-mode: standalone)").matches, getApp: !document.getElementById("install").hidden, inner: innerHeight, seen: visualViewport.height, down: visualViewport.offsetTop, scroll: scrollY, stage: document.getElementById("stage").getBoundingClientRect().toJSON(), text: document.getElementById("lines").getBoundingClientRect().toJSON(), typed: document.querySelectorAll("#text .done").length, ratio: devicePixelRatio})'; }
state
size=$(shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -n 1); w=${size%x*}; h=${size#*x}
shell input tap $((w / 2)) $((h * 86 / 100)); sleep 14; pic 3-race; state
for i in $(seq 1 12); do k=$(node android/ask.mjs 'document.querySelector("#text .now")?.textContent' | sed 's/^ASK "\(.*\)"$/\1/'); [ "$k" = ' ' ] && k=%s; shell input text "$k"; done; pic 4-typed; state
shell input keyevent KEYCODE_BACK; sleep 3; shell input keyevent KEYCODE_BACK; sleep 6; pic 5-back; state
shell dumpsys activity activities | grep -m2 ResumedActivity
timeout 20 adb logcat -d | grep -E 'OriginVerifier|TWALauncher|FATAL|has died|am_crash|WIN DEATH|Force finishing|Uncaught' | cut -c1-250 | tail -n 40
exit 0
