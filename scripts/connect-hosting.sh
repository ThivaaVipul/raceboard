#!/usr/bin/env bash
# Lets this repository's GitHub workflow publish to Firebase Hosting. Run it once, in Google Cloud Shell:
#   curl -sL https://raw.githubusercontent.com/ThivaaVipul/raceboard/main/scripts/connect-hosting.sh | bash
# There is no key to keep: Google trusts the main branch of this one repository, and only for Hosting. Running it again does no harm.
main() {
  set -uo pipefail
  local site=raceboard repo=1510428243 pool=raceboard-github account=raceboard-deploy project='' number token p i mail role
  say() { printf '%s\n' "$*"; }
  stop() { printf '\nIt stopped: %s\nSend a screenshot of this. You can safely run it again.\n' "$1"; exit 1; }
  # Google needs a moment before it knows something that was just made
  again() { for i in 1 2 3 4 5 6; do out=$("$@" 2>&1) && return 0; sleep "${PAUSE:-10}"; done; printf '%s\n' "$out" | tail -n 5; return 1; }

  say "1/5 Looking for the project that holds $site.web.app"
  token=$(gcloud auth print-access-token --quiet </dev/null) || stop 'you are not signed in. Press Authorize when Google asks.'
  for p in $(gcloud projects list --format='value(projectId)' --quiet </dev/null); do
    if curl -sf -o /dev/null -H "Authorization: Bearer $token" -H "X-Goog-User-Project: $p" "https://firebasehosting.googleapis.com/v1beta1/projects/$p/sites/$site"; then project=$p; break; fi
  done
  [ -n "$project" ] || stop "none of your projects has the site $site. Is this the same Google account?"
  number=$(gcloud projects describe "$project" --format='value(projectNumber)' --quiet </dev/null) || stop 'the project could not be read.'
  say "    Found it: $project"

  say '2/5 Turning on what is needed (free)'
  again gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com cloudresourcemanager.googleapis.com firebasehosting.googleapis.com --project="$project" --quiet || stop 'a service could not be turned on.'

  say '3/5 Making an account that may only publish the site'
  mail="$account@$project.iam.gserviceaccount.com"
  gcloud iam service-accounts describe "$mail" --project="$project" --quiet >/dev/null 2>&1 </dev/null || again gcloud iam service-accounts create "$account" --display-name='Publishes Raceboard' --project="$project" --quiet || stop 'the account could not be made.'
  for role in roles/firebasehosting.admin roles/serviceusage.serviceUsageConsumer roles/serviceusage.apiKeysViewer; do
    again gcloud projects add-iam-policy-binding "$project" --member="serviceAccount:$mail" --role="$role" --condition=None --quiet || stop "the account did not get $role."
  done

  say '4/5 Trusting the main branch of your repository, and nothing else'
  gcloud iam workload-identity-pools describe "$pool" --location=global --project="$project" --quiet >/dev/null 2>&1 </dev/null || again gcloud iam workload-identity-pools create "$pool" --location=global --display-name='Raceboard on GitHub' --project="$project" --quiet || stop 'the pool could not be made.'
  gcloud iam workload-identity-pools providers describe github --workload-identity-pool="$pool" --location=global --project="$project" --quiet >/dev/null 2>&1 </dev/null || again gcloud iam workload-identity-pools providers create-oidc github \
    --workload-identity-pool="$pool" --location=global --project="$project" --issuer-uri='https://token.actions.githubusercontent.com' \
    --attribute-mapping='google.subject=assertion.sub,attribute.repository_id=assertion.repository_id' \
    --attribute-condition="assertion.repository_id == '$repo' && assertion.ref == 'refs/heads/main'" --quiet || stop 'GitHub could not be added.'

  say '5/5 Connecting the two'
  again gcloud iam service-accounts add-iam-policy-binding "$mail" --project="$project" --role=roles/iam.workloadIdentityUser \
    --member="principalSet://iam.googleapis.com/projects/$number/locations/global/workloadIdentityPools/$pool/attribute.repository_id/$repo" --quiet || stop 'the two could not be connected.'

  printf '\nDone. Copy these two lines, they are not secret:\n\nproject: %s\nnumber: %s\n\n' "$project" "$number"
}
main "$@"
