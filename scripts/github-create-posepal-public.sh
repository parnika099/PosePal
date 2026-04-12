#!/usr/bin/env bash
# Creates a new PUBLIC repo named PosePal on the GitHub account that owns the token.
# Use a PAT from the parnika099 account (classic PAT: repo scope; fine-grained: repo create/admin as needed).
#
# Usage (run locally; never commit the token):
#   export GITHUB_TOKEN=ghp_xxxxxxxx
#   ./scripts/github-create-posepal-public.sh
set -euo pipefail

REPO_NAME="${GITHUB_NEW_REPO_NAME:-PosePal}"

if [[ -z "${GITHUB_TOKEN:-}" ]]; then
  echo "Set GITHUB_TOKEN to a PAT for the account that should own ${REPO_NAME}." >&2
  exit 1
fi

# Minimal JSON: repo name is controlled by you / env; must not contain quotes.
if [[ "$REPO_NAME" == *'"'* ]]; then
  echo "Invalid REPO_NAME." >&2
  exit 1
fi

tmp="$(mktemp)"
trap 'rm -f "$tmp"' EXIT

body="$(printf '%s' "{\"name\":\"${REPO_NAME}\",\"description\":\"PosePal — yoga pose coaching app\",\"private\":false,\"auto_init\":false}")"

code="$(
  curl -sS -o "$tmp" -w '%{http_code}' -X POST https://api.github.com/user/repos \
    -H "Accept: application/vnd.github+json" \
    -H "X-GitHub-Api-Version: 2022-11-28" \
    -H "Authorization: Bearer ${GITHUB_TOKEN}" \
    -d "$body"
)"

if [[ "$code" != "201" ]]; then
  echo "GitHub API HTTP $code" >&2
  cat "$tmp" >&2 || true
  exit 1
fi

echo "Created public repo (clone URL should appear in GitHub UI). Response:"
grep -E '"full_name"|"html_url"|"message"' "$tmp" || cat "$tmp"
