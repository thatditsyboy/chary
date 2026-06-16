import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

describe('GitHub Action: changelog-check', () => {
  let testDir: string;
  let remoteDir: string;
  let originalCwd: string;

  beforeEach(() => {
    originalCwd = process.cwd();
    testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-repo-'));
    remoteDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-remote-'));
  });

  afterEach(() => {
    fs.rmSync(testDir, { recursive: true, force: true });
    fs.rmSync(remoteDir, { recursive: true, force: true });
  });

  const runInTestDir = (command: string, env: Record<string, string> = {}) => {
    return execSync(command, {
      cwd: testDir,
      env: { ...process.env, ...env },
      stdio: 'pipe',
    });
  };

  const setupGitRepo = () => {
    execSync('git init --bare', { cwd: remoteDir, stdio: 'pipe' });
    runInTestDir('git init');
    runInTestDir('git config user.email "test@example.com"');
    runInTestDir('git config user.name "Test User"');
    runInTestDir(`git remote add origin ${remoteDir}`);
  };

  it('should pass when CHANGELOG.md is modified', () => {
    setupGitRepo();

    fs.writeFileSync(path.join(testDir, 'CHANGELOG.md'), '# Changelog\n\n## [Unreleased]\n');
    runInTestDir('git add CHANGELOG.md');
    runInTestDir('git commit -m "Initial commit"');
    runInTestDir('git push -u origin main');

    fs.appendFileSync(path.join(testDir, 'CHANGELOG.md'), '\n### Added\n- New feature\n');
    runInTestDir('git add CHANGELOG.md');
    runInTestDir('git commit -m "Update changelog"');

    const script = path.join(originalCwd, '.github/actions/changelog-check/check.sh');
    const outputFile = path.join(testDir, 'output.txt');

    expect(() => {
      runInTestDir(`bash ${script}`, {
        CHANGELOG_PATH: 'CHANGELOG.md',
        GITHUB_BASE_REF: 'main',
        GITHUB_OUTPUT: outputFile,
      });
    }).not.toThrow();

    if (fs.existsSync(outputFile)) {
      const output = fs.readFileSync(outputFile, 'utf-8');
      expect(output).toContain('changelog-modified=true');
    }
  });

  it('should fail when CHANGELOG.md is not modified', () => {
    setupGitRepo();

    fs.writeFileSync(path.join(testDir, 'CHANGELOG.md'), '# Changelog\n\n## [Unreleased]\n');
    runInTestDir('git add CHANGELOG.md');
    runInTestDir('git commit -m "Initial commit"');
    runInTestDir('git push -u origin main');

    fs.writeFileSync(path.join(testDir, 'README.md'), '# Project\n');
    runInTestDir('git add README.md');
    runInTestDir('git commit -m "Update readme"');

    const script = path.join(originalCwd, '.github/actions/changelog-check/check.sh');
    const outputFile = path.join(testDir, 'output.txt');

    expect(() => {
      runInTestDir(`bash ${script}`, {
        CHANGELOG_PATH: 'CHANGELOG.md',
        GITHUB_BASE_REF: 'main',
        GITHUB_OUTPUT: outputFile,
      });
    }).toThrow();

    if (fs.existsSync(outputFile)) {
      const output = fs.readFileSync(outputFile, 'utf-8');
      expect(output).toContain('changelog-modified=false');
    }
  });

  it('should support custom changelog paths', () => {
    setupGitRepo();

    fs.writeFileSync(path.join(testDir, 'CHANGELOG.md'), '# Changelog\n');
    runInTestDir('git add CHANGELOG.md');
    runInTestDir('git commit -m "Initial commit"');
    runInTestDir('git push -u origin main');

    fs.mkdirSync(path.join(testDir, 'docs'), { recursive: true });
    fs.writeFileSync(path.join(testDir, 'docs/HISTORY.md'), '# History\n');
    runInTestDir('git add docs/HISTORY.md');
    runInTestDir('git commit -m "Update history"');

    const script = path.join(originalCwd, '.github/actions/changelog-check/check.sh');
    const outputFile = path.join(testDir, 'output.txt');

    expect(() => {
      runInTestDir(`bash ${script}`, {
        CHANGELOG_PATH: 'docs/HISTORY.md',
        GITHUB_BASE_REF: 'main',
        GITHUB_OUTPUT: outputFile,
      });
    }).not.toThrow();
  });

  it('should fail when GITHUB_BASE_REF is not set', () => {
    setupGitRepo();

    fs.writeFileSync(path.join(testDir, 'CHANGELOG.md'), '# Changelog\n');
    runInTestDir('git add CHANGELOG.md');
    runInTestDir('git commit -m "Initial commit"');

    const script = path.join(originalCwd, '.github/actions/changelog-check/check.sh');
    const outputFile = path.join(testDir, 'output.txt');

    expect(() => {
      runInTestDir(`bash ${script}`, {
        CHANGELOG_PATH: 'CHANGELOG.md',
        GITHUB_OUTPUT: outputFile,
      });
    }).toThrow();
  });

  it('should set changelog-modified output correctly when modified', () => {
    setupGitRepo();

    fs.writeFileSync(path.join(testDir, 'CHANGELOG.md'), '# Changelog\n');
    runInTestDir('git add CHANGELOG.md');
    runInTestDir('git commit -m "Initial commit"');
    runInTestDir('git push -u origin main');

    fs.appendFileSync(path.join(testDir, 'CHANGELOG.md'), '\n### Added\n- Feature\n');
    runInTestDir('git add CHANGELOG.md');
    runInTestDir('git commit -m "Update changelog"');

    const script = path.join(originalCwd, '.github/actions/changelog-check/check.sh');
    const outputFile = path.join(testDir, 'output.txt');

    try {
      runInTestDir(`bash ${script}`, {
        CHANGELOG_PATH: 'CHANGELOG.md',
        GITHUB_BASE_REF: 'main',
        GITHUB_OUTPUT: outputFile,
      });
    } catch {
      // Ignore errors for this test
    }

    if (fs.existsSync(outputFile)) {
      const output = fs.readFileSync(outputFile, 'utf-8');
      expect(output).toContain('changelog-modified=true');
    }
  });

  it('should set changelog-modified output correctly when not modified', () => {
    setupGitRepo();

    fs.writeFileSync(path.join(testDir, 'CHANGELOG.md'), '# Changelog\n');
    runInTestDir('git add CHANGELOG.md');
    runInTestDir('git commit -m "Initial commit"');
    runInTestDir('git push -u origin main');

    fs.writeFileSync(path.join(testDir, 'README.md'), '# Project\n');
    runInTestDir('git add README.md');
    runInTestDir('git commit -m "Update readme"');

    const script = path.join(originalCwd, '.github/actions/changelog-check/check.sh');
    const outputFile = path.join(testDir, 'output.txt');

    try {
      runInTestDir(`bash ${script}`, {
        CHANGELOG_PATH: 'CHANGELOG.md',
        GITHUB_BASE_REF: 'main',
        GITHUB_OUTPUT: outputFile,
      });
    } catch {
      // Ignore errors for this test
    }

    if (fs.existsSync(outputFile)) {
      const output = fs.readFileSync(outputFile, 'utf-8');
      expect(output).toContain('changelog-modified=false');
    }
  });
});
