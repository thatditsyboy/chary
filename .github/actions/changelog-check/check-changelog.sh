#!/usr/bin/env bash
set -euo pipefail

CHANGELOG_PATH="${CHANGELOG_PATH:-CHANGELOG.md}"
BASE_REF="${BASE_REF:-main}"

resolve_base_ref() {
  local ref="$1"

  if git show-ref --verify --quiet "refs/heads/${ref}" 2>/dev/null; then
    echo "refs/heads/${ref}"
    return 0
  fi

  if git show-ref --verify --quiet "refs/remotes/origin/${ref}" 2>/dev/null; then
    echo "refs/remotes/origin/${ref}"
    return 0
  fi

  if git rev-parse --verify --quiet "${ref}" >/dev/null 2>&1; then
    echo "${ref}"
    return 0
  fi

  echo ""
}

resolved_base=$(resolve_base_ref "${BASE_REF}")

if [ -z "${resolved_base}" ]; then
  echo "::error::Base ref '${BASE_REF}' not found. Ensure the repository is checked out with fetch-depth: 0."
  exit 1
fi

changed_files=$(git diff --name-only "${resolved_base}"...HEAD || true)

if ! echo "${changed_files}" | grep -qxF "${CHANGELOG_PATH}"; then
  echo "::error::Changelog entry missing. '${CHANGELOG_PATH}' was not modified."
  echo "::error::Please run \`chary gen\` locally and push the updated ${CHANGELOG_PATH}."
  exit 1
fi

echo "::notice::Changelog '${CHANGELOG_PATH}' is included in the changed files."
