import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execSync } from 'child_process';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

describe('changelog-check action', () => {
  let tempDir: string;
  let originalCwd: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(process.cwd(), 'test-repo-'));
    originalCwd = process.cwd();

    execSync('git init', { cwd: tempDir, stdio: 'pipe' });
    execSync('git config user.email "test@example.com"', { cwd: tempDir, stdio: 'pipe' });
    execSync('git config user.name "Test User"', { cwd: tempDir, stdio: 'pipe' });

    writeFileSync(join(tempDir, 'README.md'), '# Test Repo\n');
    execSync('git add README.md', { cwd: tempDir, stdio: 'pipe' });
    execSync('git commit -m "Initial commit"', { cwd: tempDir, stdio: 'pipe' });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('should pass when changelog is modified', () => {
    writeFileSync(join(tempDir, 'CHANGELOG.md'), '# Changelog\n\n## [0.1.0]\n- Initial release\n');
    execSync('git add CHANGELOG.md', { cwd: tempDir, stdio: 'pipe' });
    execSync('git commit -m "feat: add changelog"', { cwd: tempDir, stdio: 'pipe' });

    mkdirSync(join(tempDir, 'src'), { recursive: true });
    writeFileSync(join(tempDir, 'src/index.ts'), 'export const version = "0.1.0";\n');
    execSync('git add src/index.ts', { cwd: tempDir, stdio: 'pipe' });
    execSync('git commit -m "feat: add version"', { cwd: tempDir, stdio: 'pipe' });

    execSync('git checkout -b feature/test', { cwd: tempDir, stdio: 'pipe' });
    writeFileSync(join(tempDir, 'CHANGELOG.md'), '# Changelog\n\n## [0.2.0]\n- New feature\n\n## [0.1.0]\n- Initial release\n');
    execSync('git add CHANGELOG.md', { cwd: tempDir, stdio: 'pipe' });
    execSync('git commit -m "chore: update changelog"', { cwd: tempDir, stdio: 'pipe' });

    const checkScript = join(originalCwd, '.github/actions/changelog-check/check.js');
    const result = execSync(`node "${checkScript}" CHANGELOG.md main`, {
      cwd: tempDir,
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    expect(result).toContain('Changelog file');
    expect(result).toContain('was modified');
  });

  it('should fail when changelog is not modified', () => {
    writeFileSync(join(tempDir, 'CHANGELOG.md'), '# Changelog\n\n## [0.1.0]\n- Initial release\n');
    execSync('git add CHANGELOG.md', { cwd: tempDir, stdio: 'pipe' });
    execSync('git commit -m "feat: add changelog"', { cwd: tempDir, stdio: 'pipe' });

    execSync('git checkout -b feature/test', { cwd: tempDir, stdio: 'pipe' });
    mkdirSync(join(tempDir, 'src'), { recursive: true });
    writeFileSync(join(tempDir, 'src/index.ts'), 'export const version = "0.1.0";\n');
    execSync('git add src/index.ts', { cwd: tempDir, stdio: 'pipe' });
    execSync('git commit -m "feat: add version"', { cwd: tempDir, stdio: 'pipe' });

    const checkScript = join(originalCwd, '.github/actions/changelog-check/check.js');

    let exitCode = 0;
    try {
      execSync(`node "${checkScript}" CHANGELOG.md main`, {
        cwd: tempDir,
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'pipe'],
      });
    } catch (error: any) {
      exitCode = error.status;
    }

    expect(exitCode).toBe(1);
  });

  it('should support custom changelog paths', () => {
    mkdirSync(join(tempDir, 'docs'), { recursive: true });
    writeFileSync(join(tempDir, 'docs/HISTORY.md'), '# History\n\n## [0.1.0]\n- Initial release\n');
    execSync('git add docs/HISTORY.md', { cwd: tempDir, stdio: 'pipe' });
    execSync('git commit -m "feat: add history"', { cwd: tempDir, stdio: 'pipe' });

    execSync('git checkout -b feature/test', { cwd: tempDir, stdio: 'pipe' });
    writeFileSync(join(tempDir, 'docs/HISTORY.md'), '# History\n\n## [0.2.0]\n- New feature\n\n## [0.1.0]\n- Initial release\n');
    execSync('git add docs/HISTORY.md', { cwd: tempDir, stdio: 'pipe' });
    execSync('git commit -m "chore: update history"', { cwd: tempDir, stdio: 'pipe' });

    const checkScript = join(originalCwd, '.github/actions/changelog-check/check.js');
    const result = execSync(`node "${checkScript}" docs/HISTORY.md main`, {
      cwd: tempDir,
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    expect(result).toContain('docs/HISTORY.md');
    expect(result).toContain('was modified');
  });

  it('should fail with custom changelog path when file is not modified', () => {
    mkdirSync(join(tempDir, 'docs'), { recursive: true });
    writeFileSync(join(tempDir, 'docs/HISTORY.md'), '# History\n\n## [0.1.0]\n- Initial release\n');
    execSync('git add docs/HISTORY.md', { cwd: tempDir, stdio: 'pipe' });
    execSync('git commit -m "feat: add history"', { cwd: tempDir, stdio: 'pipe' });

    execSync('git checkout -b feature/test', { cwd: tempDir, stdio: 'pipe' });
    mkdirSync(join(tempDir, 'src'), { recursive: true });
    writeFileSync(join(tempDir, 'src/index.ts'), 'export const version = "0.1.0";\n');
    execSync('git add src/index.ts', { cwd: tempDir, stdio: 'pipe' });
    execSync('git commit -m "feat: add version"', { cwd: tempDir, stdio: 'pipe' });

    const checkScript = join(originalCwd, '.github/actions/changelog-check/check.js');

    let exitCode = 0;
    try {
      execSync(`node "${checkScript}" docs/HISTORY.md main`, {
        cwd: tempDir,
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'pipe'],
      });
    } catch (error: any) {
      exitCode = error.status;
    }

    expect(exitCode).toBe(1);
  });

  it('should print clear error message with custom changelog path', () => {
    mkdirSync(join(tempDir, 'docs'), { recursive: true });
    writeFileSync(join(tempDir, 'docs/HISTORY.md'), '# History\n\n## [0.1.0]\n- Initial release\n');
    execSync('git add docs/HISTORY.md', { cwd: tempDir, stdio: 'pipe' });
    execSync('git commit -m "feat: add history"', { cwd: tempDir, stdio: 'pipe' });

    execSync('git checkout -b feature/test', { cwd: tempDir, stdio: 'pipe' });
    mkdirSync(join(tempDir, 'src'), { recursive: true });
    writeFileSync(join(tempDir, 'src/index.ts'), 'export const version = "0.1.0";\n');
    execSync('git add src/index.ts', { cwd: tempDir, stdio: 'pipe' });
    execSync('git commit -m "feat: add version"', { cwd: tempDir, stdio: 'pipe' });

    const checkScript = join(originalCwd, '.github/actions/changelog-check/check.js');

    let stderr = '';
    try {
      execSync(`node "${checkScript}" docs/HISTORY.md main`, {
        cwd: tempDir,
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'pipe'],
      });
    } catch (error: any) {
      stderr = error.stderr || error.stdout || error.message;
    }

    expect(stderr).toContain('Changelog entry missing');
    expect(stderr).toContain('chary gen');
    expect(stderr).toContain('docs/HISTORY.md');
  });
});
