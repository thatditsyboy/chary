#!/bin/bash
set -e

CHANGELOG_PATH="${CHANGELOG_PATH:-CHANGELOG.md}"

if [ -z "$GITHUB_BASE_REF" ]; then
  echo "Error: This action must be run in a Pull Request context"
  exit 1
fi

if [ -z "$GITHUB_OUTPUT" ]; then
  echo "Error: GITHUB_OUTPUT environment variable is not set"
  exit 1
fi

CHANGED_FILES=$(git diff --name-only origin/$GITHUB_BASE_REF...HEAD 2>/dev/null || git diff --name-only HEAD~1...HEAD)

if echo "$CHANGED_FILES" | grep -q "^${CHANGELOG_PATH}$"; then
  echo "changelog-modified=true" >> "$GITHUB_OUTPUT"
  echo "✓ Changelog file ($CHANGELOG_PATH) was modified"
  exit 0
else
  echo "changelog-modified=false" >> "$GITHUB_OUTPUT"
  echo "✗ Changelog entry missing. Please run 'chary gen' locally and push the updated $CHANGELOG_PATH"
  exit 1
fi
