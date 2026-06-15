#!/bin/bash

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ACTION_DIR="$(cd "$SCRIPT_DIR/../../.github/actions/changelog-check" && pwd)"
TEST_HELPER="$SCRIPT_DIR/test-helper.sh"

source "$TEST_HELPER"

TEMP_DIR=$(mktemp -d)
trap "rm -rf $TEMP_DIR" EXIT

setup_test_repo() {
  local repo_dir=$1
  cd "$repo_dir"
  git init -q
  git config user.email "test@example.com"
  git config user.name "Test User"
  
  echo "Initial content" > README.md
  git add README.md
  git commit -q -m "Initial commit"
  git branch -M main
}

test_changelog_modified() {
  local test_name="changelog-modified-should-pass"
  local repo_dir="$TEMP_DIR/test_changelog_modified"
  mkdir -p "$repo_dir"
  
  setup_test_repo "$repo_dir"
  
  git checkout -q -b feature/add-changelog
  echo "# Changelog" > CHANGELOG.md
  git add CHANGELOG.md
  git commit -q -m "Add changelog"
  
  cd "$repo_dir"
  CHANGELOG_PATH="CHANGELOG.md" BASE_REF="main" bash "$ACTION_DIR/check-changelog.sh" > /tmp/test_output.txt 2>&1
  local exit_code=$?
  local output=$(cat /tmp/test_output.txt)
  
  assert_exit_code 0 "$exit_code" "$test_name"
  assert_output_contains "Changelog entry found" "$output" "$test_name - output message"
}

test_changelog_not_modified() {
  local test_name="changelog-not-modified-should-fail"
  local repo_dir="$TEMP_DIR/test_changelog_not_modified"
  mkdir -p "$repo_dir"
  
  setup_test_repo "$repo_dir"
  
  echo "# Changelog" > CHANGELOG.md
  git add CHANGELOG.md
  git commit -q -m "Add changelog"
  
  git checkout -q -b feature/add-code
  mkdir -p src
  echo "New feature" > src/feature.ts
  git add src/feature.ts
  git commit -q -m "Add feature"
  
  cd "$repo_dir"
  CHANGELOG_PATH="CHANGELOG.md" BASE_REF="main" bash "$ACTION_DIR/check-changelog.sh" > /tmp/test_output.txt 2>&1
  local exit_code=$?
  local output=$(cat /tmp/test_output.txt)
  
  assert_exit_code 1 "$exit_code" "$test_name"
  assert_output_contains "Changelog entry missing" "$output" "$test_name - error message"
  assert_output_contains "chary gen" "$output" "$test_name - help message"
}

test_custom_changelog_path() {
  local test_name="custom-changelog-path-should-work"
  local repo_dir="$TEMP_DIR/test_custom_path"
  mkdir -p "$repo_dir"
  
  setup_test_repo "$repo_dir"
  
  git checkout -q -b feature/custom-changelog
  mkdir -p docs
  echo "# Changelog" > docs/CHANGES.md
  git add docs/CHANGES.md
  git commit -q -m "Add custom changelog"
  
  cd "$repo_dir"
  CHANGELOG_PATH="docs/CHANGES.md" BASE_REF="main" bash "$ACTION_DIR/check-changelog.sh" > /tmp/test_output.txt 2>&1
  local exit_code=$?
  local output=$(cat /tmp/test_output.txt)
  
  assert_exit_code 0 "$exit_code" "$test_name"
  assert_output_contains "docs/CHANGES.md" "$output" "$test_name - custom path in output"
}

test_custom_changelog_path_not_modified() {
  local test_name="custom-changelog-path-not-modified-should-fail"
  local repo_dir="$TEMP_DIR/test_custom_path_not_modified"
  mkdir -p "$repo_dir"
  
  setup_test_repo "$repo_dir"
  
  mkdir -p docs
  echo "# Changelog" > docs/CHANGES.md
  git add docs/CHANGES.md
  git commit -q -m "Add custom changelog"
  
  git checkout -q -b feature/code-only
  mkdir -p src
  echo "New feature" > src/feature.ts
  git add src/feature.ts
  git commit -q -m "Add feature"
  
  cd "$repo_dir"
  CHANGELOG_PATH="docs/CHANGES.md" BASE_REF="main" bash "$ACTION_DIR/check-changelog.sh" > /tmp/test_output.txt 2>&1
  local exit_code=$?
  local output=$(cat /tmp/test_output.txt)
  
  assert_exit_code 1 "$exit_code" "$test_name"
  assert_output_contains "Changelog entry missing" "$output" "$test_name - error message"
}

test_no_files_changed() {
  local test_name="no-files-changed-should-fail"
  local repo_dir="$TEMP_DIR/test_no_changes"
  mkdir -p "$repo_dir"
  
  setup_test_repo "$repo_dir"
  
  git checkout -q -b feature/empty
  
  cd "$repo_dir"
  CHANGELOG_PATH="CHANGELOG.md" BASE_REF="main" bash "$ACTION_DIR/check-changelog.sh" > /tmp/test_output.txt 2>&1
  local exit_code=$?
  local output=$(cat /tmp/test_output.txt)
  
  assert_exit_code 1 "$exit_code" "$test_name"
  assert_output_contains "No files changed" "$output" "$test_name - no changes message"
}

test_multiple_files_with_changelog() {
  local test_name="multiple-files-with-changelog-should-pass"
  local repo_dir="$TEMP_DIR/test_multiple_files"
  mkdir -p "$repo_dir"
  
  setup_test_repo "$repo_dir"
  
  git checkout -q -b feature/multi-with-changelog
  echo "# Changelog" > CHANGELOG.md
  mkdir -p src tests
  echo "New feature" > src/feature.ts
  echo "New test" > tests/feature.test.ts
  git add CHANGELOG.md src/feature.ts tests/feature.test.ts
  git commit -q -m "Add feature with changelog"
  
  cd "$repo_dir"
  CHANGELOG_PATH="CHANGELOG.md" BASE_REF="main" bash "$ACTION_DIR/check-changelog.sh" > /tmp/test_output.txt 2>&1
  local exit_code=$?
  local output=$(cat /tmp/test_output.txt)
  
  assert_exit_code 0 "$exit_code" "$test_name"
  assert_output_contains "Changelog entry found" "$output" "$test_name - output message"
}

test_multiple_files_without_changelog() {
  local test_name="multiple-files-without-changelog-should-fail"
  local repo_dir="$TEMP_DIR/test_multiple_no_changelog"
  mkdir -p "$repo_dir"
  
  setup_test_repo "$repo_dir"
  
  echo "# Changelog" > CHANGELOG.md
  git add CHANGELOG.md
  git commit -q -m "Add changelog"
  
  git checkout -q -b feature/multi-no-changelog
  mkdir -p src tests
  echo "New feature" > src/feature.ts
  echo "New test" > tests/feature.test.ts
  git add src/feature.ts tests/feature.test.ts
  git commit -q -m "Add feature without changelog"
  
  cd "$repo_dir"
  CHANGELOG_PATH="CHANGELOG.md" BASE_REF="main" bash "$ACTION_DIR/check-changelog.sh" > /tmp/test_output.txt 2>&1
  local exit_code=$?
  local output=$(cat /tmp/test_output.txt)
  
  assert_exit_code 1 "$exit_code" "$test_name"
  assert_output_contains "Changelog entry missing" "$output" "$test_name - error message"
}

test_default_changelog_path() {
  local test_name="default-changelog-path-should-work"
  local repo_dir="$TEMP_DIR/test_default_path"
  mkdir -p "$repo_dir"
  
  setup_test_repo "$repo_dir"
  
  git checkout -q -b feature/default-path
  echo "# Changelog" > CHANGELOG.md
  git add CHANGELOG.md
  git commit -q -m "Add changelog"
  
  cd "$repo_dir"
  bash "$ACTION_DIR/check-changelog.sh" > /tmp/test_output.txt 2>&1
  local exit_code=$?
  local output=$(cat /tmp/test_output.txt)
  
  assert_exit_code 0 "$exit_code" "$test_name"
  assert_output_contains "CHANGELOG.md" "$output" "$test_name - default path in output"
}

echo "Running GitHub Action changelog check tests..."
echo ""

test_changelog_modified
test_changelog_not_modified
test_custom_changelog_path
test_custom_changelog_path_not_modified
test_no_files_changed
test_multiple_files_with_changelog
test_multiple_files_without_changelog
test_default_changelog_path

print_test_summary
