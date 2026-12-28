#!/usr/bin/env bash
# Installs the app on the virtual phone, opens it and takes pictures. Chrome is told to trust the site without the signing key.
mkdir -p look
pic() { timeout 20 adb exec-out screencap -p > "look/$1.png" || echo "no picture $1"; }
sleep 40   # a phone that has just started is still busy
adb install out/raceboard.apk
echo 'chrome --disable-fre --no-first-run --no-default-browser-check --disable-digital-asset-link-verification-for-url="https://raceboard.web.app"' > flags
adb push flags /data/local/tmp/chrome-command-line
adb shell am set-debug-app --persistent com.android.chrome
adb shell dumpsys package com.android.chrome | grep -m1 versionName | tee look/chrome.txt
adb logcat -c
timeout 30 adb shell am start -W -a android.intent.action.MAIN -c android.intent.category.LAUNCHER -n app.raceboard/com.google.androidbrowserhelper.trusted.LauncherActivity
sleep 2; pic 1-start; sleep 25; pic 2-open; sleep 15; pic 3-later
adb shell input keyevent KEYCODE_BACK; sleep 3; pic 4-back
timeout 30 adb shell am start -W -a android.intent.action.VIEW -d 'https://raceboard.web.app/#sky-18.4-clear' app.raceboard; sleep 12; pic 5-link
timeout 20 adb shell dumpsys activity activities | grep -m4 -E 'topResumedActivity|ResumedActivity' | tee look/top.txt
timeout 20 adb logcat -d | grep -iE 'AndroidRuntime|raceboard|TWA|OriginVerifier|digital' | tail -n 60 | tee look/log.txt
exit 0
