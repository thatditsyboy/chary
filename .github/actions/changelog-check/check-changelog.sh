#!/usr/bin/env bash
set -euo pipefail

CHANGELOG_PATH="${INPUT_CHANGELOG_PATH:-CHANGELOG.md}"
BASE_REF="${INPUT_BASE_REF:-main}"

if ! git rev-parse --verify "$BASE_REF" >/dev/null 2>&1; then
  origin_ref="origin/$BASE_REF"
  if ! git rev-parse --verify "$origin_ref" >/dev/null 2>&1; then
    git fetch origin "$BASE_REF" >/dev/null 2>&1 || true
  fi
  if git rev-parse --verify "$origin_ref" >/dev/null 2>&1; then
    BASE_REF="$origin_ref"
  fi
fi

changed_files=$(git diff --name-only "$BASE_REF"...HEAD || true)

if echo "$changed_files" | grep -qxF "$CHANGELOG_PATH"; then
  echo "Changelog entry found: $CHANGELOG_PATH"
  exit 0
else
  echo "Changelog entry missing. Please run \`chary gen\` locally and push the updated $CHANGELOG_PATH"
  exit 1
fi
