import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

const ACTION_SCRIPT = path.join(
  __dirname,
  '../../.github/actions/changelog-check/action.yml'
);

describe('Changelog Check GitHub Action', () => {
  beforeEach(() => {
    if (!fs.existsSync(ACTION_SCRIPT)) {
      throw new Error(
        `Action script not found at ${ACTION_SCRIPT}. Please ensure the action is created.`
      );
    }
  });

  it('action.yml exists and is valid YAML', () => {
    expect(fs.existsSync(ACTION_SCRIPT)).toBe(true);
    const content = fs.readFileSync(ACTION_SCRIPT, 'utf-8');
    expect(content).toContain('name:');
    expect(content).toContain('description:');
    expect(content).toContain('inputs:');
    expect(content).toContain('outputs:');
    expect(content).toContain('runs:');
  });

  it('action.yml defines changelog-path input with default', () => {
    const content = fs.readFileSync(ACTION_SCRIPT, 'utf-8');
    expect(content).toContain('changelog-path:');
    expect(content).toContain('default:');
    expect(content).toContain('CHANGELOG.md');
  });

  it('action.yml defines base-ref and head-ref inputs', () => {
    const content = fs.readFileSync(ACTION_SCRIPT, 'utf-8');
    expect(content).toContain('base-ref:');
    expect(content).toContain('head-ref:');
  });

  it('action.yml defines changelog-modified output', () => {
    const content = fs.readFileSync(ACTION_SCRIPT, 'utf-8');
    expect(content).toContain('changelog-modified:');
    expect(content).toContain('outputs:');
  });

  it('action.yml uses composite run type', () => {
    const content = fs.readFileSync(ACTION_SCRIPT, 'utf-8');
    expect(content).toContain("using: 'composite'");
  });

  it('action script checks for changelog modification', () => {
    const content = fs.readFileSync(ACTION_SCRIPT, 'utf-8');
    expect(content).toContain('git diff --name-only');
    expect(content).toContain('grep');
  });

  it('action script prints error message when changelog is missing', () => {
    const content = fs.readFileSync(ACTION_SCRIPT, 'utf-8');
    expect(content).toContain('Changelog entry missing');
    expect(content).toContain('chary gen');
  });

  it('action script exits with code 1 on failure', () => {
    const content = fs.readFileSync(ACTION_SCRIPT, 'utf-8');
    expect(content).toContain('exit 1');
  });

  it('action script exits with code 0 on success', () => {
    const content = fs.readFileSync(ACTION_SCRIPT, 'utf-8');
    expect(content).toContain('exit 0');
  });

  it('action script sets GITHUB_OUTPUT for modified status', () => {
    const content = fs.readFileSync(ACTION_SCRIPT, 'utf-8');
    expect(content).toContain('GITHUB_OUTPUT');
    expect(content).toContain('modified=true');
    expect(content).toContain('modified=false');
  });
});

describe('Changelog Check Workflow', () => {
  const WORKFLOW_FILE = path.join(
    __dirname,
    '../../.github/workflows/changelog-check.yml'
  );

  it('workflow file exists', () => {
    expect(fs.existsSync(WORKFLOW_FILE)).toBe(true);
  });

  it('workflow triggers on pull_request events', () => {
    const content = fs.readFileSync(WORKFLOW_FILE, 'utf-8');
    expect(content).toContain('pull_request:');
    expect(content).toContain('opened');
    expect(content).toContain('synchronize');
  });

  it('workflow uses the changelog-check action', () => {
    const content = fs.readFileSync(WORKFLOW_FILE, 'utf-8');
    expect(content).toContain('uses: ./.github/actions/changelog-check');
  });

  it('workflow checks out code with fetch-depth 0', () => {
    const content = fs.readFileSync(WORKFLOW_FILE, 'utf-8');
    expect(content).toContain('actions/checkout@v4');
    expect(content).toContain('fetch-depth: 0');
  });
});
