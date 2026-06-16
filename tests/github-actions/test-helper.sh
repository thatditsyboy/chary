#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
export ACTION_DIR="$ROOT_DIR/.github/actions/changelog-check"
export CHECK_SCRIPT="$ACTION_DIR/check-changelog.sh"

setup_repo() {
  local repo
  repo=$(mktemp -d)
  cd "$repo"
  git init -q
  git config user.email "ci-test@example.com"
  git config user.name "CI Test"
  echo "# project" > README.md
  git add README.md
  git checkout -q -b main
  git commit -q -m "initial"
  git checkout -q -b feature
  echo "$repo"
}

run_check() {
  local base_ref="${1:-main}"
  local changelog_path="${2:-CHANGELOG.md}"
  INPUT_BASE_REF="$base_ref" INPUT_CHANGELOG_PATH="$changelog_path" bash "$CHECK_SCRIPT"
}
