#!/usr/bin/env bash
# The app on a phone whose browser is Brave. $1: old, new or alone (new, without Chrome)
mkdir -p look; B=com.brave.browser_beta   # the only Brave for this kind of phone
shell() { timeout 40 adb shell "$@"; }
pic() { timeout 20 adb exec-out screencap -p > "look/$1.png" || echo "no picture $1"; }
ui() { shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; timeout 20 adb exec-out cat /sdcard/u.xml > u.xml; python3 - "$1" <<'P'
import re,sys
s=open('u.xml',errors='replace').read(); n=re.findall(r'<node [^>]*>',s); g=lambda t,k:(re.search(k+'="([^"]*)"',t) or [0,''])[1]
seen=[(g(t,'text') or g(t,'content-desc'),g(t,'resource-id').split('/')[-1],g(t,'package'),g(t,'bounds')) for t in n]
if sys.argv[1]=='show':
  for a,i,p,b in seen:
    if a or 'url' in i or 'toolbar' in i: print('UI',p,i,a[:60],b)
else:
  for w in ['Continue','Accept & continue','Accept','No thanks','Not now','Skip','Maybe later','Set up later','Do this later','Continue without','No, thanks','Let\'s go','Finish','Got it','Start browsing','Close','Done','Next']:
    for a,i,p,b in seen:
      if a.strip().lower()==w.lower(): x=list(map(int,re.findall(r'\d+',b))); print((x[0]+x[2])//2,(x[1]+x[3])//2,a); raise SystemExit
P
}
sleep 25
adb install brave.apk; adb install out/raceboard.apk
[ "$1" = alone ] && shell pm disable-user --user 0 com.android.chrome
shell cmd role add-role-holder android.app.role.BROWSER $B 0; sleep 2; echo "DEFAULT $(shell cmd role get-role-holders android.app.role.BROWSER)"
shell dumpsys package $B | grep -m1 versionName; shell dumpsys package $B | grep -iE 'TrustedWebActivities|CustomTabsService' | sort -u | head
echo 'chrome --disable-fre --no-first-run --no-default-browser-check --disable-accelerated-2d-canvas' > flags; adb push flags /data/local/tmp/chrome-command-line
first() { shell am start -W -a android.intent.action.VIEW -d 'https://raceboard.web.app/privacy/' $1 | grep Status; sleep 14
  for i in $(seq 1 9); do t=$(ui tap); if [ -z "$t" ]; then echo "SCREEN $i"; ui show | head -8; shell dumpsys activity activities | grep -m1 -q -i 'ResumedActivity.*\(onboarding\|firstrun\)' || break; sleep 3; continue; fi; echo "TAP $t"; set -- $t; shell input tap $1 $2; sleep 3; done; }
sleep 1; pic 1-browser
[ "$1" = alone ] || { shell am set-debug-app --persistent com.android.chrome; first com.android.chrome; }
shell input keyevent KEYCODE_HOME; sleep 2; adb logcat -c
go() { shell monkey -p app.raceboard -c android.intent.category.LAUNCHER 1 | tail -1; sleep 22; }
go; for i in 1 2 3 4 5 6 7; do t=$(ui tap); [ -z "$t" ] && break; echo "TAP $t"; set -- $t; shell input tap $1 $2; sleep 3; done; sleep 6; pic 2-open; ui show | head -30; shell dumpsys activity activities | grep -m1 ResumedActivity
shell am force-stop app.raceboard; shell am force-stop $B; sleep 2; go; pic 3-again; ui show | head -12; shell dumpsys activity activities | grep -m1 ResumedActivity
timeout 20 adb logcat -d | grep -iE 'OriginVerifier|TWA|assetlink|relationship|FATAL' | cut -c1-250 | tail -n 40
exit 0
