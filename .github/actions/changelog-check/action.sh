#!/bin/bash
set -e

CHANGELOG_PATH="${CHANGELOG_PATH:-CHANGELOG.md}"
BASE_BRANCH="${BASE_BRANCH:-$PR_BASE_REF}"

if [ -z "$BASE_BRANCH" ]; then
  echo "Error: Could not determine base branch. Set base-branch input or ensure this runs in a pull_request context."
  exit 1
fi

if [ -z "$PR_HEAD_REF" ]; then
  echo "Error: Could not determine head branch. This action must run in a pull_request context."
  exit 1
fi

echo "Checking for changes to $CHANGELOG_PATH between $BASE_BRANCH and $PR_HEAD_REF..."

DIFF_OUTPUT=$(git diff --name-status "$BASE_BRANCH"..."$PR_HEAD_REF" 2>&1 || true)

if [ -z "$DIFF_OUTPUT" ]; then
  echo "Error: No changes detected. This may indicate a git configuration issue."
  exit 1
fi

CHANGELOG_MODIFIED=false

while IFS= read -r line; do
  if [ -z "$line" ]; then
    continue
  fi
  
  STATUS=$(echo "$line" | cut -f1)
  FILE_PATH=$(echo "$line" | cut -f2)
  
  if [ "$STATUS" = "R" ] || [ "$STATUS" = "C" ]; then
    FILE_PATH=$(echo "$line" | cut -f3)
  fi
  
  if [ "$FILE_PATH" = "$CHANGELOG_PATH" ]; then
    CHANGELOG_MODIFIED=true
    break
  fi
done <<< "$DIFF_OUTPUT"

if [ "$CHANGELOG_MODIFIED" = true ]; then
  echo "✓ Changelog file ($CHANGELOG_PATH) has been modified."
  exit 0
else
  echo "✗ Changelog file ($CHANGELOG_PATH) has not been modified."
  echo ""
  echo "Please update the changelog by running:"
  echo "  chary gen"
  echo ""
  echo "Then commit and push the updated $CHANGELOG_PATH file."
  exit 1
fi
