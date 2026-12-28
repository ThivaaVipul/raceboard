#!/usr/bin/env bash
# Installs the app on the virtual phone, plays a little and takes pictures. Chrome is told to trust the site without the signing key.
mkdir -p look
shell() { timeout 40 adb shell "$@"; }
pic() { timeout 20 adb exec-out screencap -p > "look/$1.png" || echo "no picture $1"; }
app() { shell am start -W app.raceboard/com.google.androidbrowserhelper.trusted.LauncherActivity | grep -E 'Status|TotalTime'; }
sleep 30   # a phone that has just started is still busy
adb install out/raceboard.apk
echo 'chrome --disable-fre --no-first-run --no-default-browser-check --disable-digital-asset-link-verification-for-url="https://raceboard.web.app"' > flags
adb push flags /data/local/tmp/chrome-command-line
shell am set-debug-app --persistent com.android.chrome
shell dumpsys package com.android.chrome | grep -m1 versionName
shell am start -W -a android.intent.action.VIEW -d 'https://raceboard.web.app/privacy/' com.android.chrome | grep Status; sleep 15
shell input keyevent KEYCODE_HOME; sleep 2; adb logcat -c
app; sleep 1; pic 1-start; sleep 25; pic 2-open
size=$(shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -n 1); w=${size%x*}; h=${size#*x}
shell input tap $((w / 2)) $((h * 86 / 100)); sleep 12; pic 3-race
shell input keyevent KEYCODE_BACK; sleep 2; shell input keyevent KEYCODE_BACK; sleep 6; pic 4-back
shell dumpsys activity activities | grep -m2 ResumedActivity
timeout 20 adb logcat -d | grep -E 'OriginVerifier|TWALauncher|FATAL|has died|am_crash|WIN DEATH|Force finishing|chromium: .*(Uncaught|ERROR)' | cut -c1-250 | tail -n 40
exit 0
