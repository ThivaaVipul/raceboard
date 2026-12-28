#!/usr/bin/env bash
# Makes the key that signs the Android app and hands it to this repository's secrets. Run it once, in Google Cloud Shell:
#   curl -sL https://raw.githubusercontent.com/ThivaaVipul/raceboard/main/scripts/android-key.sh | bash
# The key goes to two places only: GitHub's secrets, which nobody can read back, and a backup for you. Neither the key nor its
# password is shown. If a key is there already it stops, so running it again does no harm.
main() {
  set -uo pipefail
  umask 077
  local repo=ThivaaVipul/raceboard dir="$HOME/raceboard-signing" gh=gh mine='' names tmp have print
  say() { printf '%s\n' "$*"; }
  stop() { [ -n "$mine" ] && "$gh" auth logout -h github.com </dev/null >/dev/null 2>&1; printf '\nIt stopped: %s\nSend a screenshot of this.\n' "$1"; exit 1; }
  command -v keytool >/dev/null || stop 'keytool is missing here. Google Cloud Shell has it.'

  say '1/4 Signing in to GitHub'
  if ! command -v gh >/dev/null; then
    tmp=$(mktemp -d); have=2.108.0
    curl -sfL "https://github.com/cli/cli/releases/download/v$have/gh_${have}_linux_amd64.tar.gz" | tar xz -C "$tmp" || stop "GitHub's own tool could not be downloaded."
    gh="$tmp/gh_${have}_linux_amd64/bin/gh"
  fi
  if ! "$gh" auth status -h github.com </dev/null >/dev/null 2>&1; then
    say '    Open the link it shows, and type the code there.'
    "$gh" auth login -h github.com -p https -w --skip-ssh-key </dev/tty || stop 'the sign-in did not finish.'
    mine=1
  fi
  names=$("$gh" secret list -R "$repo" --json name --jq '.[].name' </dev/null) || stop "this GitHub account may not change the secrets of $repo."
  if grep -q '^ANDROID_KEYSTORE_BASE64$' <<<"$names"; then stop 'there is a signing key already. Keep using that one: Google Play accepts no other.'; fi

  say '2/4 Making the key'
  mkdir -p "$dir"
  if [ ! -s "$dir/upload.jks" ] || [ ! -s "$dir/password.txt" ]; then
    [ -e "$dir/upload.jks" ] && stop "$dir has a key but no password. Rename that folder and run this again."
    openssl rand -hex 24 > "$dir/password.txt" || stop "no password could be made."
    PASS=$(cat "$dir/password.txt") keytool -genkeypair -keystore "$dir/upload.jks" -storetype PKCS12 -alias upload -keyalg RSA -keysize 4096 -validity 10000 \
      -dname 'CN=Raceboard' -storepass:env PASS -keypass:env PASS >/dev/null 2>&1 </dev/null || { rm -f "$dir/upload.jks"; stop 'the key could not be made.'; }
  fi
  print=$(PASS=$(cat "$dir/password.txt") keytool -list -v -keystore "$dir/upload.jks" -alias upload -storepass:env PASS 2>/dev/null </dev/null | sed -n 's/.*SHA256: *//p' | head -n 1)
  [ -n "$print" ] || stop 'the key could not be read back.'

  say '3/4 Giving it to GitHub'
  base64 -w0 "$dir/upload.jks" | "$gh" secret set ANDROID_KEYSTORE_BASE64 -R "$repo" >/dev/null &&
    tr -d '\n' < "$dir/password.txt" | "$gh" secret set ANDROID_KEYSTORE_PASSWORD -R "$repo" >/dev/null &&
    tr -d '\n' < "$dir/password.txt" | "$gh" secret set ANDROID_KEY_PASSWORD -R "$repo" >/dev/null &&
    printf upload | "$gh" secret set ANDROID_KEY_ALIAS -R "$repo" >/dev/null || stop 'GitHub did not take the key.'
  "$gh" workflow run android.yml -R "$repo" </dev/null >/dev/null 2>&1 || say '    (The build did not start by itself. That is fine.)'
  if [ -n "$mine" ]; then "$gh" auth logout -h github.com </dev/null >/dev/null 2>&1; fi

  say '4/4 Your backup'
  tar czf "$HOME/raceboard-signing.tar.gz" -C "$HOME" raceboard-signing
  if command -v cloudshell >/dev/null; then cloudshell download "$HOME/raceboard-signing.tar.gz" </dev/null; fi
  say "    Keep raceboard-signing.tar.gz somewhere private, such as your password manager. Never post or send it."
  printf '\nDone. This line is not a secret. Send it, so that the site can trust the app:\n%s\n' "$print"
}
main
