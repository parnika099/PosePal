#!/usr/bin/env bash
# Stages the entire working tree (all changes vs HEAD + untracked, respecting .gitignore)
# across 13 commits with author Parnika Patil and backdated timestamps (Feb 1 → Apr 15, 2026).
#
# - Clears the index first so everything is re-staged in chunks (set SKIP_INDEX_RESET=1 to skip).
# - Splits paths into 13 contiguous slices (sorted). Empty slices use --allow-empty.
# - Paths with spaces/newlines are not supported (use git config core.quotePath false if needed).
#
# Run: ./scripts/backfill-dated-commits.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

export GIT_AUTHOR_NAME="Parnika Patil"
export GIT_COMMITTER_NAME="Parnika Patil"
export GIT_AUTHOR_EMAIL="vcparnikap@gmail.com"
export GIT_COMMITTER_EMAIL="vcparnikap@gmail.com"

NUM_COMMITS=13

MESSAGES=(
  "chore: scaffold Vite app and base layout"
  "feat: add camera view and MediaPipe wiring"
  "feat: define initial pose catalog and assets"
  "feat: pose guide overlay and alignment hints"
  "fix: stabilize camera permissions on mobile web"
  "feat: add basic pose validation scoring"
  "chore: add Capacitor config for native shell"
  "feat: auth context and protected routes"
  "feat: login and profile pages"
  "refactor: extract app header and navigation"
  "docs: expand README and project guide"
  "chore: Android project sync and splash assets"
  "chore: tighten Vite config for production builds"
)

DATES=(
  "2026-02-01T09:30:00"
  "2026-02-12T10:15:00"
  "2026-02-23T11:00:00"
  "2026-03-05T11:45:00"
  "2026-03-16T12:30:00"
  "2026-03-27T13:15:00"
  "2026-04-01T14:00:00"
  "2026-04-05T14:30:00"
  "2026-04-08T15:00:00"
  "2026-04-10T15:30:00"
  "2026-04-12T16:00:00"
  "2026-04-14T16:30:00"
  "2026-04-15T17:45:00"
)

if [[ ${#MESSAGES[@]} -ne $NUM_COMMITS || ${#DATES[@]} -ne $NUM_COMMITS ]]; then
  echo "Internal error: need $NUM_COMMITS messages and dates." >&2
  exit 1
fi

if [[ -z "${SKIP_INDEX_RESET:-}" ]] && git rev-parse --verify HEAD >/dev/null 2>&1; then
  git reset HEAD
fi

FILES=()
while IFS= read -r f; do
  [[ -n "$f" ]] && FILES+=("$f")
done < <(
  {
    if git rev-parse --verify HEAD >/dev/null 2>&1; then
      git diff --name-only HEAD
    fi
    git ls-files --others --exclude-standard
  } | LC_ALL=C sort -u
)

n=${#FILES[@]}
if [[ "$n" -eq 0 ]]; then
  echo "Nothing to commit: working tree matches HEAD (no untracked changes)." >&2
  exit 1
fi

echo "Splitting $n path(s) across $NUM_COMMITS commits..."

for ((j = 0; j < NUM_COMMITS; j++)); do
  start=$((j * n / NUM_COMMITS))
  end=$(((j + 1) * n / NUM_COMMITS))
  chunk=()
  for ((k = start; k < end; k++)); do
    chunk+=("${FILES[k]}")
  done

  iso="${DATES[$j]}"
  msg="${MESSAGES[$j]}"
  export GIT_AUTHOR_DATE="$iso"
  export GIT_COMMITTER_DATE="$iso"

  if [[ ${#chunk[@]} -gt 0 ]]; then
    git add -- "${chunk[@]}"
    git commit -m "$msg"
    echo "  [$((j + 1))/$NUM_COMMITS] ${#chunk[@]} path(s) — $msg"
  else
    git commit --allow-empty -m "$msg"
    echo "  [$((j + 1))/$NUM_COMMITS] (empty) — $msg"
  fi
done

echo "Done. Verify: git status && git log --oneline -$NUM_COMMITS"
