#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${SCRIPT_DIR}/test-helper.sh"

TMP_DIR=$(mktemp -d)
trap 'rm -rf "${TMP_DIR}"' EXIT

REPO="${TMP_DIR}/repo"
CHANGELOG_PATH="CHANGELOG.md"
BASE_REF="main"
CUSTOM_PATH="docs/HISTORY.md"

setup_repo_with_commits "${REPO}" "${BASE_REF}" "${CHANGELOG_PATH}"

# Add the custom changelog file to the base branch so we can test
# an untouched existing custom path.
mkdir -p "$(dirname "${CUSTOM_PATH}")"
echo "# History" > "${CUSTOM_PATH}"
git add "${CUSTOM_PATH}"
git commit -m "seed custom changelog on base"
git checkout "${BASE_REF}"
git merge --ff-only feature

# Recreate the feature branch from the updated base.
git checkout -B feature "${BASE_REF}"

# Case 1: default changelog not modified -> should fail
if run_check "${BASE_REF}" "${CHANGELOG_PATH}"; then
  echo "FAIL: expected check to fail when default changelog is untouched"
  exit 1
else
  echo "PASS: check fails when default changelog is untouched"
fi

# Case 2: default changelog modified -> should pass
echo "- change" >> "${CHANGELOG_PATH}"
git add "${CHANGELOG_PATH}"
git commit -m "update changelog"

if run_check "${BASE_REF}" "${CHANGELOG_PATH}"; then
  echo "PASS: check passes when default changelog is modified"
else
  echo "FAIL: expected check to pass when default changelog is modified"
  exit 1
fi

# Reset default changelog and switch to custom path tests.
git checkout "${BASE_REF}" -- "${CHANGELOG_PATH}"
git commit -am "revert default changelog"

# Case 3: custom changelog path not modified -> should fail
echo "other stuff" > docs/other.txt
git add docs/other.txt
git commit -m "touch unrelated doc file"

if run_check "${BASE_REF}" "${CUSTOM_PATH}"; then
  echo "FAIL: expected check to fail for untouched custom changelog path"
  exit 1
else
  echo "PASS: check fails for untouched custom changelog path"
fi

# Case 4: custom changelog path modified -> should pass
echo "- custom change" >> "${CUSTOM_PATH}"
git add "${CUSTOM_PATH}"
git commit -m "update custom changelog"

if run_check "${BASE_REF}" "${CUSTOM_PATH}"; then
  echo "PASS: check passes for modified custom changelog path"
else
  echo "FAIL: expected check to pass for modified custom changelog path"
  exit 1
fi

# Case 5: missing base ref -> should fail with a clear error
if run_check "nonexistent" "${CHANGELOG_PATH}"; then
  echo "FAIL: expected check to fail when base ref is missing"
  exit 1
else
  echo "PASS: check fails when base ref is missing"
fi
