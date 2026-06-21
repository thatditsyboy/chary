#!/usr/bin/env bash
#
# Self-contained tests for the changelog-check action's enforcement script.
# Creates throwaway git repos and asserts the script's exit codes. No network
# or GitHub Actions runtime required.
#
#   bash tests/github-actions/changelog-check.test.sh
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
CHECK="$REPO_ROOT/.github/actions/changelog-check/check-changelog.sh"

failures=0
pass() { echo "  ok    $1"; }
fail() { echo "  FAIL  $1"; failures=$((failures + 1)); }

# Create an isolated git repo with a base commit on `main`, then branch.
setup_repo() {
  local dir
  dir="$(mktemp -d)"
  git -C "$dir" init -q -b main
  git -C "$dir" config user.email t@example.com
  git -C "$dir" config user.name tester
  echo "# Project" >"$dir/README.md"
  echo "# Changelog" >"$dir/CHANGELOG.md"
  git -C "$dir" add -A
  git -C "$dir" commit -qm "base"
  git -C "$dir" checkout -q -b feature
  echo "$dir"
}

# Run the check inside a repo against base ref `main`. Returns its exit code.
run_check() {
  local repo="$1" path="${2:-CHANGELOG.md}"
  (cd "$repo" && "$CHECK" "$path" main >/dev/null 2>&1)
}

# 1) Untouched changelog -> fails.
r="$(setup_repo)"
echo "code" >>"$r/src.txt"
git -C "$r" add -A
git -C "$r" commit -qm "feat: x"
if run_check "$r"; then fail "untouched changelog should fail"; else pass "untouched changelog fails (exit 1)"; fi

# 2) Modified changelog -> passes.
r="$(setup_repo)"
echo "- entry" >>"$r/CHANGELOG.md"
git -C "$r" add -A
git -C "$r" commit -qm "docs: changelog"
if run_check "$r"; then pass "modified changelog passes (exit 0)"; else fail "modified changelog should pass"; fi

# 3) Custom path modified -> passes.
r="$(setup_repo)"
mkdir -p "$r/docs"
echo "# CL" >"$r/docs/CHANGELOG.md"
git -C "$r" add -A
git -C "$r" commit -qm "add docs changelog"
if run_check "$r" docs/CHANGELOG.md; then pass "custom path modified passes"; else fail "custom path modified should pass"; fi

# 4) Custom path untouched (default changelog modified) -> fails.
r="$(setup_repo)"
echo "- e" >>"$r/CHANGELOG.md"
git -C "$r" add -A
git -C "$r" commit -qm "cl"
if run_check "$r" docs/CHANGELOG.md; then fail "custom path untouched should fail"; else pass "custom path untouched fails (exit 1)"; fi

echo
if [ "$failures" -eq 0 ]; then
  echo "All changelog-check tests passed."
else
  echo "$failures test(s) failed."
  exit 1
fi
