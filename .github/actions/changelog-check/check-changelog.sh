#!/bin/bash
set -e

CHANGELOG_PATH="${CHANGELOG_PATH:-CHANGELOG.md}"
BASE_REF="${BASE_REF:-main}"

echo "Checking for changes to $CHANGELOG_PATH..."
echo "Base reference: $BASE_REF"

if git diff --name-only "$BASE_REF"...HEAD | grep -q "^$CHANGELOG_PATH$"; then
  echo "✓ Changelog has been updated."
  exit 0
else
  echo "✗ Changelog entry missing."
  echo ""
  echo "Please run 'chary gen' locally and push the updated $CHANGELOG_PATH"
  echo ""
  echo "Steps to fix:"
  echo "  1. Run: chary gen"
  echo "  2. Commit the changes: git add $CHANGELOG_PATH && git commit -m 'chore: update changelog'"
  echo "  3. Push: git push"
  exit 1
fi
