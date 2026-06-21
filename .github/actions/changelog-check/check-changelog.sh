#!/usr/bin/env bash
#
# Fail (exit 1) when the changelog file was not modified in the current
# PR / commit range, printing an instructional message. Used by the
# composite action in this directory.
#
# Usage: check-changelog.sh [changelog-path] [base-ref]
#   changelog-path  Path that must be modified (default: CHANGELOG.md)
#   base-ref        Git ref to diff against. If empty, derived from
#                   GITHUB_BASE_REF (PR base) or falls back to HEAD~1.
set -euo pipefail

CHANGELOG_PATH="${1:-CHANGELOG.md}"
BASE_REF="${2:-}"

if [ -z "$BASE_REF" ]; then
  if [ -n "${GITHUB_BASE_REF:-}" ]; then
    # On pull_request events, diff against the PR's base branch.
    git fetch --no-tags origin "$GITHUB_BASE_REF" >/dev/null 2>&1 || true
    BASE_REF="origin/${GITHUB_BASE_REF}"
  else
    BASE_REF="HEAD~1"
  fi
fi

# `A...B` diffs B against the merge base of A and B — the set of files the
# branch actually changed, ignoring unrelated commits on the base.
changed_files="$(git diff --name-only "${BASE_REF}...HEAD")"

if printf '%s\n' "$changed_files" | grep -qxF -- "$CHANGELOG_PATH"; then
  echo "✓ Changelog '${CHANGELOG_PATH}' was updated in this change."
  exit 0
fi

{
  echo "✗ Changelog entry missing: '${CHANGELOG_PATH}' was not modified in this PR."
  echo "  Please run \`chary gen\` locally and push the updated ${CHANGELOG_PATH}."
} >&2
exit 1
