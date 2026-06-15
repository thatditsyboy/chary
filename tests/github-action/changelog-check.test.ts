import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('GitHub Action: Changelog Check', () => {
  it('should have a valid action.yml file', () => {
    const actionPath = join(process.cwd(), '.github/actions/changelog-check/action.yml');
    const content = readFileSync(actionPath, 'utf-8');
    
    expect(content).toContain('name: Changelog Check');
    expect(content).toContain('description:');
    expect(content).toContain('inputs:');
    expect(content).toContain('changelog-path:');
    expect(content).toContain('token:');
    expect(content).toContain('runs:');
    expect(content).toContain('using: composite');
  });

  it('should have changelog-path input with correct default', () => {
    const actionPath = join(process.cwd(), '.github/actions/changelog-check/action.yml');
    const content = readFileSync(actionPath, 'utf-8');
    
    expect(content).toContain('changelog-path:');
    expect(content).toContain('default: CHANGELOG.md');
  });

  it('should not have unused base-branch input', () => {
    const actionPath = join(process.cwd(), '.github/actions/changelog-check/action.yml');
    const content = readFileSync(actionPath, 'utf-8');
    
    expect(content).not.toContain('base-branch:');
  });

  it('should have accurate description', () => {
    const actionPath = join(process.cwd(), '.github/actions/changelog-check/action.yml');
    const content = readFileSync(actionPath, 'utf-8');
    
    expect(content).toContain('Verifies that a Pull Request includes modifications to the configured changelog file');
  });

  it('should warn to stderr when not on pull_request event', () => {
    const actionPath = join(process.cwd(), '.github/actions/changelog-check/action.yml');
    const content = readFileSync(actionPath, 'utf-8');
    
    expect(content).toContain('>&2');
    expect(content).toContain('⚠ Warning: This action only works on pull_request events');
  });

  it('should have a valid sample workflow file', () => {
    const workflowPath = join(process.cwd(), '.github/workflows/changelog-check.yml');
    const content = readFileSync(workflowPath, 'utf-8');
    
    expect(content).toContain('name: Changelog Check');
    expect(content).toContain('on:');
    expect(content).toContain('pull_request:');
    expect(content).toContain('uses: ./.github/actions/changelog-check');
    expect(content).toContain('changelog-path: CHANGELOG.md');
  });

  it('should not pass base-branch to action in sample workflow', () => {
    const workflowPath = join(process.cwd(), '.github/workflows/changelog-check.yml');
    const content = readFileSync(workflowPath, 'utf-8');
    
    expect(content).not.toContain('base-branch:');
  });

  it('should document the action in README', () => {
    const readmePath = join(process.cwd(), 'README.md');
    const content = readFileSync(readmePath, 'utf-8');
    
    expect(content).toContain('GitHub Action: Changelog Check');
    expect(content).toContain('changelog-path');
    expect(content).toContain('token');
  });

  it('should not document base-branch in README', () => {
    const readmePath = join(process.cwd(), 'README.md');
    const content = readFileSync(readmePath, 'utf-8');
    
    expect(content).not.toContain('base-branch');
  });
});
