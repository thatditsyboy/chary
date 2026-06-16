#!/bin/bash

setup_test_repo() {
  local test_dir="$1"
  mkdir -p "$test_dir"
  cd "$test_dir"
  
  git init -b main
  git config user.email "test@example.com"
  git config user.name "Test User"
  
  echo "# Test Repo" > README.md
  git add README.md
  git commit -m "Initial commit"
}

create_branch() {
  local branch_name="$1"
  git checkout -b "$branch_name"
}

switch_branch() {
  local branch_name="$1"
  git checkout "$branch_name"
}

modify_file() {
  local file_path="$1"
  local content="$2"
  echo "$content" >> "$file_path"
  git add "$file_path"
  git commit -m "Modify $file_path"
}

create_file() {
  local file_path="$1"
  local content="$2"
  mkdir -p "$(dirname "$file_path")"
  echo "$content" > "$file_path"
  git add "$file_path"
  git commit -m "Create $file_path"
}

assert_exit_code() {
  local expected="$1"
  local actual="$2"
  local message="$3"
  
  if [ "$actual" -eq "$expected" ]; then
    echo "✓ $message"
    return 0
  else
    echo "✗ $message (expected: $expected, got: $actual)"
    return 1
  fi
}

cleanup_test_repo() {
  local test_dir="$1"
  rm -rf "$test_dir"
}
