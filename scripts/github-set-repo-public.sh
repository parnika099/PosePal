#!/usr/bin/env bash
# Makes https://github.com/parnika099/remix-of-posepal public.
# Requires a personal access token for an account that can admin the repo (e.g. parnika099).
# Usage: GITHUB_TOKEN=ghp_xxx ./scripts/github-set-repo-public.sh
set -euo pipefail

OWNER="${GITHUB_REPO_OWNER:-parnika099}"
REPO="${GITHUB_REPO_NAME:-remix-of-posepal}"

if [[ -z "${GITHUB_TOKEN:-}" ]]; then
  echo "Set GITHUB_TOKEN to a PAT with repo scope for ${OWNER}/${REPO}." >&2
  exit 1
fi

code="$(
  curl -sS -o /tmp/gh-patch-body.json -w '%{http_code}' -X PATCH \
    "https://api.github.com/repos/${OWNER}/${REPO}" \
    -H "Accept: application/vnd.github+json" \
    -H "X-GitHub-Api-Version: 2022-11-28" \
    -H "Authorization: Bearer ${GITHUB_TOKEN}" \
    -d '{"private":false}'
)"

if [[ "$code" != "200" ]]; then
  echo "GitHub API HTTP $code" >&2
  cat /tmp/gh-patch-body.json >&2 || true
  exit 1
fi

echo "Repository ${OWNER}/${REPO} is now public."
rm -f /tmp/gh-patch-body.json
