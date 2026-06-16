#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
CHECK_SCRIPT="${REPO_ROOT}/.github/actions/changelog-check/check-changelog.sh"

run_check() {
  local base_ref="$1"
  local changelog_path="$2"
  (
    export BASE_REF="${base_ref}"
    export CHANGELOG_PATH="${changelog_path}"
    bash "${CHECK_SCRIPT}"
  )
}

setup_repo_with_commits() {
  local repo="$1"
  local base_ref="$2"
  local changelog_path="$3"

  rm -rf "${repo}"
  mkdir -p "${repo}"
  cd "${repo}"
  git init -b "${base_ref}"
  git config user.email "ci@example.com"
  git config user.name "CI"

  mkdir -p "$(dirname "${changelog_path}")"
  echo "# Changelog" > "${changelog_path}"
  echo "initial" > other.txt
  git add .
  git commit -m "initial"
  git checkout -b feature
}
