#!/usr/bin/env bash
# Vercel Ignored Build Step: exit 0 = skip build, exit 1 = build.
# Approved 2026-12-22 to cut Build CPU cost (see vercel-build-cost report).
#
# Skip only when it is provably safe:
#   1. Preview deployments for dependabot/* and cursor/* branches
#      (automated branches nobody reviews as a preview; production
#      is never skipped by branch).
#   2. Commits whose changed files are ALL docs/CI/root-markdown.
# Anything else, any doubt, any git failure: build.
# Note: *.md inside app/, content/, lib/ etc. is site content and
# always builds. Only root-level markdown counts as docs.

set -u

branch="${VERCEL_GIT_COMMIT_REF:-}"
env_name="${VERCEL_ENV:-}"

if [ "$env_name" != "production" ]; then
  case "$branch" in
    dependabot/*|cursor/*)
      echo "Skip: automated preview branch $branch"
      exit 0
      ;;
  esac
fi

# Test mode: file list passed as arguments.
# Production mode: diff of this commit against its first parent.
if [ "$#" -gt 0 ]; then
  files=$(printf '%s\n' "$@")
else
  if ! files=$(git diff --name-only HEAD^ HEAD 2>/dev/null); then
    echo "Build: cannot diff HEAD^..HEAD"
    exit 1
  fi
fi

if [ -z "$files" ]; then
  echo "Build: empty diff"
  exit 1
fi

while IFS= read -r f; do
  [ -z "$f" ] && continue
  case "$f" in
    docs/*) ;;
    .github/*) ;;
    *.md)
      case "$f" in
        */*) echo "Build: non-root markdown $f"; exit 1 ;;
        *) ;;
      esac
      ;;
    LICENSE|LICENSE.*|.gitignore|.editorconfig) ;;
    *)
      echo "Build: site-affecting file $f"
      exit 1
      ;;
  esac
done <<EOF
$files
EOF

echo "Skip: docs/CI-only commit"
exit 0
