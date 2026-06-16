#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');

const changelogPath = process.argv[2] || 'CHANGELOG.md';
const baseBranch = process.argv[3] || 'main';

function getChangedFiles() {
  try {
    const output = execSync(
      `git diff --name-only ${baseBranch}...HEAD`,
      { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }
    );
    return output
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);
  } catch (error) {
    console.error(`Error running git diff: ${error.message}`);
    process.exit(1);
  }
}

function checkChangelogModified(changedFiles, changelogPath) {
  const normalizedChangelogPath = changelogPath.replace(/\\/g, '/');
  return changedFiles.some(file => {
    const normalizedFile = file.replace(/\\/g, '/');
    return normalizedFile === normalizedChangelogPath;
  });
}

const changedFiles = getChangedFiles();
const isModified = checkChangelogModified(changedFiles, changelogPath);

if (isModified) {
  console.log(`✓ Changelog file '${changelogPath}' was modified.`);
  console.log('::set-output name=changelog-modified::true');
  process.exit(0);
} else {
  console.error(`✗ Changelog entry missing. Please run \`chary gen\` locally and push the updated ${changelogPath}`);
  console.log('::set-output name=changelog-modified::false');
  process.exit(1);
}
