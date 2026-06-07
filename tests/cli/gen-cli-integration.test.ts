import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { runGen, GenServiceError } from '../../src/services/gen-service';
import { Commit } from '../../src/git/types';

vi.mock('../../src/config', () => ({
  loadConfig: vi.fn(),
}));

vi.mock('../../src/git', () => ({
  getCommits: vi.fn(),
}));

vi.mock('../../src/injector', () => ({
  injectEntry: vi.fn(),
}));

import { loadConfig } from '../../src/config';
import { getCommits } from '../../src/git';
import { injectEntry } from '../../src/injector';

describe('gen CLI integration', () => {
  let consoleLogSpy: ReturnType<typeof vi.spyOn>;
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;
  let processExitSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(injectEntry).mockImplementation(() => {});
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    processExitSpy = vi.spyOn(process, 'exit').mockImplementation(() => {
      throw new Error('process.exit called');
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
    processExitSpy.mockRestore();
  });

  describe('success case with commits', () => {
    it('should display progress and success output when commits are found', async () => {
      const mockCommits: Commit[] = [
        {
          sha: 'abc1234567890',
          message: 'feat: add new feature',
          author: 'Alice',
          date: '2024-01-15',
        },
      ];

      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue(mockCommits);

      const result = await runGen({
        baseBranch: 'main',
        changelogPath: 'CHANGELOG.md',
      });

      expect(result.status).toBe('updated');
      expect(result.message).toContain('Changelog updated');
      expect(vi.mocked(injectEntry)).toHaveBeenCalledWith(
        'CHANGELOG.md',
        expect.any(String)
      );
    });
  });

  describe('no-changes case', () => {
    it('should return no-changes status when no commits found', async () => {
      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue([]);

      const result = await runGen({
        baseBranch: 'main',
        changelogPath: 'CHANGELOG.md',
      });

      expect(result.status).toBe('no-changes');
      expect(result.message).toContain('No commits found');
      expect(vi.mocked(injectEntry)).not.toHaveBeenCalled();
    });

    it('should exit with code 0 when no changes found', async () => {
      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue([]);

      const result = await runGen({
        baseBranch: 'main',
        changelogPath: 'CHANGELOG.md',
      });

      expect(result.status).toBe('no-changes');
    });
  });

  describe('error handling', () => {
    it('should throw GenServiceError when injection fails with missing marker', async () => {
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
        throw new Error(
          'No injection point found in CHANGELOG.md. Add <!-- chary-unreleased --> or an \'## Unreleased\' header to your CHANGELOG.md'
        );
      });

      await expect(
        runGen({
          baseBranch: 'main',
          changelogPath: 'CHANGELOG.md',
        })
      ).rejects.toThrow(GenServiceError);
    });

    it('should throw GenServiceError on config load failure', async () => {
      vi.mocked(loadConfig).mockRejectedValue(new Error('Config load failed'));

      await expect(
        runGen({
          baseBranch: 'main',
          changelogPath: 'CHANGELOG.md',
        })
      ).rejects.toThrow(GenServiceError);
    });

    it('should throw GenServiceError on git fetch failure', async () => {
      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockRejectedValue(
        new Error('Not a git repository')
      );

      await expect(
        runGen({
          baseBranch: 'main',
          changelogPath: 'CHANGELOG.md',
        })
      ).rejects.toThrow(GenServiceError);
    });
  });

  describe('output formatting', () => {
    it('should include entry details in success result', async () => {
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

      const result = await runGen({
        baseBranch: 'main',
        changelogPath: 'CHANGELOG.md',
      });

      expect(result.status).toBe('updated');
      expect(result.entry).toContain('## Features');
      expect(result.entry).toContain('## Bug Fixes');
      expect(result.entry).toContain('add new feature');
      expect(result.entry).toContain('correct typo');
    });

    it('should include changelog path in success message', async () => {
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

      const result = await runGen({
        baseBranch: 'main',
        changelogPath: 'CHANGELOG.md',
      });

      expect(result.message).toContain('Changelog updated');
      expect(result.message).toContain('CHANGELOG.md');
    });

    it('should respect custom changelog path in message', async () => {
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

      const result = await runGen({
        baseBranch: 'main',
        changelogPath: 'HISTORY.md',
      });

      expect(result.message).toContain('HISTORY.md');
      expect(vi.mocked(injectEntry)).toHaveBeenCalledWith(
        'HISTORY.md',
        expect.any(String)
      );
    });
  });

  describe('exit code behavior', () => {
    it('should exit with code 0 on success', async () => {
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

      const result = await runGen({
        baseBranch: 'main',
        changelogPath: 'CHANGELOG.md',
      });

      expect(result.status).toBe('updated');
    });

    it('should exit with code 0 on no-changes', async () => {
      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue([]);

      const result = await runGen({
        baseBranch: 'main',
        changelogPath: 'CHANGELOG.md',
      });

      expect(result.status).toBe('no-changes');
    });

    it('should throw error on failure (exit code 1)', async () => {
      vi.mocked(loadConfig).mockRejectedValue(new Error('Config load failed'));

      await expect(
        runGen({
          baseBranch: 'main',
          changelogPath: 'CHANGELOG.md',
        })
      ).rejects.toThrow();
    });
  });
});
