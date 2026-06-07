import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { runGen, GenServiceError } from './gen-service';
import { Commit } from '../git/types';

// Mock the modules
vi.mock('../config', () => ({
  loadConfig: vi.fn(),
}));

vi.mock('../git', () => ({
  getCommits: vi.fn(),
}));

vi.mock('../injector', () => ({
  injectEntry: vi.fn(),
}));

import { loadConfig } from '../config';
import { getCommits } from '../git';
import { injectEntry } from '../injector';

describe('runGen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Set up default mock for injectEntry to do nothing
    vi.mocked(injectEntry).mockImplementation(() => {});
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('no-changes path', () => {
    it('returns no-changes when commits array is empty', async () => {
      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue([]);

      const result = await runGen();

      expect(result.status).toBe('no-changes');
      expect(result.entry).toBe('');
      expect(result.message).toBe('No commits found');
      expect(vi.mocked(injectEntry)).not.toHaveBeenCalled();
    });

    it('applies default baseBranch when not provided', async () => {
      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue([]);

      await runGen();

      expect(vi.mocked(getCommits)).toHaveBeenCalledWith('main');
    });

    it('applies default changelogPath when not provided', async () => {
      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue([]);

      const result = await runGen();

      expect(result.status).toBe('no-changes');
    });

    it('uses provided baseBranch option', async () => {
      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue([]);

      await runGen({ baseBranch: 'develop' });

      expect(vi.mocked(getCommits)).toHaveBeenCalledWith('develop');
    });

    it('uses provided changelogPath option', async () => {
      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue([]);

      await runGen({ changelogPath: 'HISTORY.md' });

      // Should not call injectEntry since there are no commits
      expect(vi.mocked(injectEntry)).not.toHaveBeenCalled();
    });
  });

  describe('happy path', () => {
    it('generates and injects changelog entry with mocked git output', async () => {
      const mockCommits: Commit[] = [
        {
          sha: 'abc1234567890',
          message: 'feat: add new feature',
          author: 'Alice',
          date: '2024-01-15',
        },
        {
          sha: 'def2345678901',
          message: 'fix: correct typo',
          author: 'Bob',
          date: '2024-01-14',
        },
      ];

      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue(mockCommits);

      const result = await runGen();

      expect(result.status).toBe('updated');
      expect(result.entry).toBeTruthy();
      expect(result.entry).toContain('## Features');
      expect(result.entry).toContain('## Bug Fixes');
      expect(result.entry).toContain('add new feature');
      expect(result.entry).toContain('correct typo');
      expect(result.message).toContain('Changelog updated');

      expect(vi.mocked(injectEntry)).toHaveBeenCalledWith('CHANGELOG.md', result.entry);
    });

    it('parses commits correctly using ConventionalCommitGenerator', async () => {
      const mockCommits: Commit[] = [
        {
          sha: 'abc1234567890',
          message: 'feat(auth): add login page',
          author: 'Alice Smith',
          date: '2024-01-15',
        },
      ];

      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue(mockCommits);

      const result = await runGen();

      expect(result.status).toBe('updated');
      expect(result.entry).toContain('## Features');
      expect(result.entry).toContain('add login page');
      expect(result.entry).toContain('abc1234'); // short hash
      expect(result.entry).toContain('Alice Smith');
    });

    it('respects default generator config (ignores chore and ci by default)', async () => {
      const mockCommits: Commit[] = [
        {
          sha: 'abc1234567890',
          message: 'feat: add feature',
          author: 'Alice',
          date: '2024-01-15',
        },
        {
          sha: 'def2345678901',
          message: 'chore: update deps',
          author: 'Bob',
          date: '2024-01-14',
        },
        {
          sha: 'ghi3456789012',
          message: 'ci: update workflow',
          author: 'Carol',
          date: '2024-01-13',
        },
      ];

      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue(mockCommits);

      const result = await runGen();

      expect(result.status).toBe('updated');
      expect(result.entry).toContain('## Features');
      // Default config ignores chore and ci
      expect(result.entry).not.toContain('## Chores');
      expect(result.entry).not.toContain('## CI/CD');
      expect(result.entry).not.toContain('update deps');
      expect(result.entry).not.toContain('update workflow');
    });

    it('handles multiple commits of the same type', async () => {
      const mockCommits: Commit[] = [
        {
          sha: 'aaa1111111111',
          message: 'feat: add feature A',
          author: 'Alice',
          date: '2024-01-15',
        },
        {
          sha: 'bbb2222222222',
          message: 'feat: add feature B',
          author: 'Bob',
          date: '2024-01-14',
        },
      ];

      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue(mockCommits);

      const result = await runGen();

      expect(result.status).toBe('updated');
      expect(result.entry).toContain('## Features');
      expect(result.entry).toContain('add feature A');
      expect(result.entry).toContain('add feature B');
      expect(result.entry).toContain('aaa1111');
      expect(result.entry).toContain('bbb2222');
    });

    it('injects entry at the correct changelog path', async () => {
      const mockCommits: Commit[] = [
        {
          sha: 'abc1234567890',
          message: 'feat: add feature',
          author: 'Alice',
          date: '2024-01-15',
        },
      ];

      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'HISTORY.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue(mockCommits);

      const result = await runGen({ changelogPath: 'CUSTOM_CHANGELOG.md' });

      expect(result.status).toBe('updated');
      expect(vi.mocked(injectEntry)).toHaveBeenCalledWith(
        'CUSTOM_CHANGELOG.md',
        expect.any(String)
      );
    });

    it('uses option baseBranch over config default', async () => {
      const mockCommits: Commit[] = [
        {
          sha: 'abc1234567890',
          message: 'feat: add feature',
          author: 'Alice',
          date: '2024-01-15',
        },
      ];

      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue(mockCommits);

      await runGen({ baseBranch: 'develop' });

      expect(vi.mocked(getCommits)).toHaveBeenCalledWith('develop');
    });

    it('uses option changelogPath over config default', async () => {
      const mockCommits: Commit[] = [
        {
          sha: 'abc1234567890',
          message: 'feat: add feature',
          author: 'Alice',
          date: '2024-01-15',
        },
      ];

      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue(mockCommits);

      await runGen({ changelogPath: 'HISTORY.md' });

      expect(vi.mocked(injectEntry)).toHaveBeenCalledWith(
        'HISTORY.md',
        expect.any(String)
      );
    });
  });

  describe('error handling', () => {
    it('throws GenServiceError when config loading fails', async () => {
      vi.mocked(loadConfig).mockRejectedValue(new Error('Config load failed'));

      await expect(runGen()).rejects.toThrow(GenServiceError);
      await expect(runGen()).rejects.toThrow('Failed to generate changelog');
    });

    it('throws GenServiceError when git fetch fails', async () => {
      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockRejectedValue(new Error('Not a git repository'));

      await expect(runGen()).rejects.toThrow(GenServiceError);
      await expect(runGen()).rejects.toThrow('Failed to generate changelog');
    });

    it('throws GenServiceError when injection fails', async () => {
      const mockCommits: Commit[] = [
        {
          sha: 'abc1234567890',
          message: 'feat: add feature',
          author: 'Alice',
          date: '2024-01-15',
        },
      ];

      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue(mockCommits);

      vi.mocked(injectEntry).mockImplementation(() => {
        throw new Error('CHANGELOG.md not found');
      });

      await expect(runGen()).rejects.toThrow(GenServiceError);
      await expect(runGen()).rejects.toThrow('Failed to generate changelog');
    });

    it('does not call process.exit on error', async () => {
      const exitSpy = vi.spyOn(process, 'exit').mockImplementation(() => {
        throw new Error('process.exit called');
      });

      vi.mocked(loadConfig).mockRejectedValue(new Error('Config load failed'));

      try {
        await runGen();
      } catch {
        // Expected to throw
      }

      expect(exitSpy).not.toHaveBeenCalled();
      exitSpy.mockRestore();
    });

    it('does not print to console on error', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      vi.mocked(loadConfig).mockRejectedValue(new Error('Config load failed'));

      try {
        await runGen();
      } catch {
        // Expected to throw
      }

      expect(consoleSpy).not.toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('edge cases', () => {
    it('handles commits with only non-conventional format', async () => {
      const mockCommits: Commit[] = [
        {
          sha: 'abc1234567890',
          message: 'Random commit message',
          author: 'Alice',
          date: '2024-01-15',
        },
      ];

      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue(mockCommits);

      const result = await runGen();

      expect(result.status).toBe('updated');
      expect(result.entry).toContain('## Other');
      expect(result.entry).toContain('Random commit message');
      expect(vi.mocked(injectEntry)).toHaveBeenCalled();
    });

    it('handles mixed conventional and non-conventional commits', async () => {
      const mockCommits: Commit[] = [
        {
          sha: 'abc1234567890',
          message: 'feat: add feature',
          author: 'Alice',
          date: '2024-01-15',
        },
        {
          sha: 'def2345678901',
          message: 'Random commit',
          author: 'Bob',
          date: '2024-01-14',
        },
      ];

      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue(mockCommits);

      const result = await runGen();

      expect(result.status).toBe('updated');
      expect(result.entry).toContain('## Features');
      expect(result.entry).toContain('## Other');
      expect(vi.mocked(injectEntry)).toHaveBeenCalled();
    });

    it('uses fallback defaults when config is minimal', async () => {
      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: '',
        defaultBaseBranch: '',
      });

      vi.mocked(getCommits).mockResolvedValue([]);

      const result = await runGen();

      expect(result.status).toBe('no-changes');
      expect(vi.mocked(getCommits)).toHaveBeenCalledWith('main');
    });
  });
});
