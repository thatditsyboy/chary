#!/bin/bash
set -e

CHANGELOG_PATH="${CHANGELOG_PATH:-CHANGELOG.md}"
BASE_BRANCH="${BASE_BRANCH:-main}"

if [ -z "$CHANGELOG_PATH" ]; then
  echo "Error: CHANGELOG_PATH is empty"
  exit 1
fi

echo "Checking for changelog modifications..."
echo "Changelog path: $CHANGELOG_PATH"
echo "Base branch: $BASE_BRANCH"

CHANGED_FILES=$(git diff --name-status "$BASE_BRANCH...HEAD" | awk '{print $NF}' | tr '\n' ' ')

echo "changed-files=$CHANGED_FILES" >> "$GITHUB_OUTPUT"

if echo "$CHANGED_FILES" | grep -qF "$CHANGELOG_PATH"; then
  echo "✓ Changelog file found in changed files"
  exit 0
else
  echo "✗ Changelog entry missing. Please run \`chary gen\` locally and push the updated $CHANGELOG_PATH"
  exit 1
fi
