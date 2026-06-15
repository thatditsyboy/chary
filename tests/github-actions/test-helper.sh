#!/bin/bash

TESTS_PASSED=0
TESTS_FAILED=0

assert_exit_code() {
  local expected=$1
  local actual=$2
  local test_name=$3

  if [ "$actual" -eq "$expected" ]; then
    echo "✅ PASS: $test_name (exit code: $actual)"
    ((TESTS_PASSED++))
  else
    echo "❌ FAIL: $test_name (expected exit code: $expected, got: $actual)"
    ((TESTS_FAILED++))
  fi
}

assert_output_contains() {
  local expected=$1
  local actual=$2
  local test_name=$3

  if echo "$actual" | grep -q "$expected"; then
    echo "✅ PASS: $test_name (output contains: '$expected')"
    ((TESTS_PASSED++))
  else
    echo "❌ FAIL: $test_name (output does not contain: '$expected')"
    echo "Actual output: $actual"
    ((TESTS_FAILED++))
  fi
}

mock_git_diff() {
  local files=$1
  echo "$files"
}

print_test_summary() {
  echo ""
  echo "================================"
  echo "Test Summary"
  echo "================================"
  echo "Passed: $TESTS_PASSED"
  echo "Failed: $TESTS_FAILED"
  echo "Total:  $((TESTS_PASSED + TESTS_FAILED))"
  echo "================================"

  if [ "$TESTS_FAILED" -gt 0 ]; then
    return 1
  fi
  return 0
}
