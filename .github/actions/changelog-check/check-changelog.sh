#!/bin/bash

set -e

CHANGELOG_PATH="${CHANGELOG_PATH:-CHANGELOG.md}"
BASE_REF="${BASE_REF:-main}"

echo "Checking for changes to: $CHANGELOG_PATH"
echo "Base reference: $BASE_REF"

CHANGED_FILES=$(git diff --name-only "$BASE_REF"...HEAD 2>/dev/null || echo "")

if [ -z "$CHANGED_FILES" ]; then
  echo "❌ Error: No files changed detected. Unable to verify changelog."
  exit 1
fi

if echo "$CHANGED_FILES" | grep -q "^${CHANGELOG_PATH}$"; then
  echo "✅ Changelog entry found: $CHANGELOG_PATH has been modified."
  exit 0
else
  echo "❌ Error: Changelog entry missing."
  echo ""
  echo "The changelog file ($CHANGELOG_PATH) was not modified in this PR."
  echo "Please run 'chary gen' locally and push the updated $CHANGELOG_PATH"
  echo ""
  echo "Changed files in this PR:"
  echo "$CHANGED_FILES"
  exit 1
fi
