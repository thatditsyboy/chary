#!/bin/bash

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
TEST_HELPER="$SCRIPT_DIR/test-helper.sh"
CHECK_SCRIPT="$PROJECT_ROOT/.github/actions/changelog-check/check-changelog.sh"

source "$TEST_HELPER"

TESTS_PASSED=0
TESTS_FAILED=0

run_test() {
  local test_name="$1"
  local test_func="$2"
  
  echo ""
  echo "Running: $test_name"
  
  local test_dir=$(mktemp -d)
  local original_dir=$(pwd)
  
  if $test_func "$test_dir"; then
    echo "✓ PASSED: $test_name"
    ((TESTS_PASSED++))
  else
    echo "✗ FAILED: $test_name"
    ((TESTS_FAILED++))
  fi
  
  cd "$original_dir"
  rm -rf "$test_dir"
}

test_changelog_modified() {
  local test_dir="$1"
  
  setup_test_repo "$test_dir"
  
  create_branch "feature/test"
  create_file "CHANGELOG.md" "# Changelog\n\n## [Unreleased]\n- Test entry"
  
  cd "$test_dir"
  CHANGELOG_PATH="CHANGELOG.md" BASE_REF="main" bash "$CHECK_SCRIPT" > /dev/null 2>&1
  local exit_code=$?
  
  assert_exit_code 0 "$exit_code" "Should pass when CHANGELOG.md is modified"
}

test_changelog_not_modified() {
  local test_dir="$1"
  
  setup_test_repo "$test_dir"
  
  create_branch "feature/test"
  create_file "src/feature.ts" "export const feature = () => {};"
  
  cd "$test_dir"
  CHANGELOG_PATH="CHANGELOG.md" BASE_REF="main" bash "$CHECK_SCRIPT" > /dev/null 2>&1
  local exit_code=$?
  
  assert_exit_code 1 "$exit_code" "Should fail when CHANGELOG.md is not modified"
}

test_custom_changelog_path() {
  local test_dir="$1"
  
  setup_test_repo "$test_dir"
  
  create_branch "feature/test"
  create_file "docs/HISTORY.md" "# History\n\n## v1.0.0\n- Initial release"
  
  cd "$test_dir"
  CHANGELOG_PATH="docs/HISTORY.md" BASE_REF="main" bash "$CHECK_SCRIPT" > /dev/null 2>&1
  local exit_code=$?
  
  assert_exit_code 0 "$exit_code" "Should pass with custom changelog path"
}

test_custom_changelog_path_not_modified() {
  local test_dir="$1"
  
  setup_test_repo "$test_dir"
  
  create_branch "feature/test"
  create_file "src/feature.ts" "export const feature = () => {};"
  
  cd "$test_dir"
  CHANGELOG_PATH="docs/HISTORY.md" BASE_REF="main" bash "$CHECK_SCRIPT" > /dev/null 2>&1
  local exit_code=$?
  
  assert_exit_code 1 "$exit_code" "Should fail when custom changelog path is not modified"
}

test_error_message_contains_instructions() {
  local test_dir="$1"
  
  setup_test_repo "$test_dir"
  
  create_branch "feature/test"
  create_file "src/feature.ts" "export const feature = () => {};"
  
  cd "$test_dir"
  output=$(CHANGELOG_PATH="CHANGELOG.md" BASE_REF="main" bash "$CHECK_SCRIPT" 2>&1 || true)
  
  if echo "$output" | grep -q "chary gen"; then
    echo "✓ Error message contains 'chary gen' instruction"
    return 0
  else
    echo "✗ Error message does not contain 'chary gen' instruction"
    return 1
  fi
}

main() {
  echo "=========================================="
  echo "GitHub Actions Changelog Check Tests"
  echo "=========================================="
  
  run_test "Changelog modified" test_changelog_modified
  run_test "Changelog not modified" test_changelog_not_modified
  run_test "Custom changelog path" test_custom_changelog_path
  run_test "Custom changelog path not modified" test_custom_changelog_path_not_modified
  run_test "Error message contains instructions" test_error_message_contains_instructions
  
  echo ""
  echo "=========================================="
  echo "Test Results: $TESTS_PASSED passed, $TESTS_FAILED failed"
  echo "=========================================="
  
  if [ $TESTS_FAILED -eq 0 ]; then
    exit 0
  else
    exit 1
  fi
}

main
