#!/usr/bin/env bash
set -euo pipefail

source "$(dirname "${BASH_SOURCE[0]}")/test-helper.sh"

pass=0
fail=0

assert_eq() {
  local actual="$1"
  local expected="$2"
  local message="$3"
  if [ "$actual" -eq "$expected" ]; then
    pass=$((pass + 1))
    echo "PASS: $message"
  else
    fail=$((fail + 1))
    echo "FAIL: $message (expected $expected, got $actual)" >&2
  fi
}

assert_contains() {
  local output="$1"
  local needle="$2"
  local message="$3"
  if echo "$output" | grep -q "$needle"; then
    pass=$((pass + 1))
    echo "PASS: $message"
  else
    fail=$((fail + 1))
    echo "FAIL: $message (output missing '$needle')" >&2
  fi
}

# Test 1: changelog modified => pass
setup_repo >/dev/null
printf 'change\n' >> CHANGELOG.md
git add CHANGELOG.md
git commit -q -m "update changelog"
set +e
run_check
status=$?
set -e
assert_eq "$status" 0 "changelog modified passes"

# Test 2: changelog not modified => fail with chary gen instruction
setup_repo >/dev/null
printf 'feat\n' >> src.ts
git add src.ts
git commit -q -m "feature"
set +e
output=$(run_check 2>&1)
status=$?
set -e
assert_eq "$status" 1 "changelog untouched fails"
assert_contains "$output" "chary gen" "failure output mentions chary gen"

# Test 3: custom changelog path modified => pass
setup_repo >/dev/null
mkdir -p docs
printf 'custom\n' >> docs/CHANGELOG.md
git add docs/CHANGELOG.md
git commit -q -m "custom changelog"
set +e
run_check main docs/CHANGELOG.md
status=$?
set -e
assert_eq "$status" 0 "custom changelog path modified passes"

# Test 4: custom changelog path not modified => fail
setup_repo >/dev/null
printf 'feat\n' >> src.ts
git add src.ts
git commit -q -m "feature"
set +e
output=$(run_check main docs/CHANGELOG.md 2>&1)
status=$?
set -e
assert_eq "$status" 1 "custom changelog path untouched fails"
assert_contains "$output" "chary gen" "custom path failure output mentions chary gen"

echo ""
echo "Results: $pass passed, $fail failed"
exit "$fail"
