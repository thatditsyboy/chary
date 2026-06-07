import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { runGen, GenServiceError } from '../../src/services/gen-service';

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
import { Commit } from '../../src/git/types';

describe('gen command integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(injectEntry).mockImplementation(() => {});
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('runGen service integration', () => {
    it('calls runGen with correct parameters from CLI options', async () => {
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
      expect(vi.mocked(getCommits)).toHaveBeenCalledWith('main');
      expect(vi.mocked(injectEntry)).toHaveBeenCalledWith(
        'CHANGELOG.md',
        expect.any(String)
      );
    });

    it('respects custom base branch option', async () => {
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
        baseBranch: 'develop',
        changelogPath: 'CHANGELOG.md',
      });

      expect(result.status).toBe('updated');
      expect(vi.mocked(getCommits)).toHaveBeenCalledWith('develop');
    });

    it('respects custom changelog path option', async () => {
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

      expect(result.status).toBe('updated');
      expect(vi.mocked(injectEntry)).toHaveBeenCalledWith(
        'HISTORY.md',
        expect.any(String)
      );
    });

    it('returns no-changes status when no commits found', async () => {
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
      expect(vi.mocked(injectEntry)).not.toHaveBeenCalled();
    });

    it('throws GenServiceError on config load failure', async () => {
      vi.mocked(loadConfig).mockRejectedValue(new Error('Config load failed'));

      await expect(
        runGen({
          baseBranch: 'main',
          changelogPath: 'CHANGELOG.md',
        })
      ).rejects.toThrow(GenServiceError);
    });

    it('throws GenServiceError on git fetch failure', async () => {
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

    it('throws GenServiceError on injection failure', async () => {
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

      await expect(
        runGen({
          baseBranch: 'main',
          changelogPath: 'CHANGELOG.md',
        })
      ).rejects.toThrow(GenServiceError);
    });

    it('generates changelog with multiple commits', async () => {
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
      expect(vi.mocked(injectEntry)).toHaveBeenCalledWith(
        'CHANGELOG.md',
        result.entry
      );
    });

    it('returns success message with changelog path', async () => {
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

    it('returns no-changes message when no commits', async () => {
      vi.mocked(loadConfig).mockResolvedValue({
        changelogPath: 'CHANGELOG.md',
        defaultBaseBranch: 'main',
      });

      vi.mocked(getCommits).mockResolvedValue([]);

      const result = await runGen({
        baseBranch: 'main',
        changelogPath: 'CHANGELOG.md',
      });

      expect(result.message).toContain('No commits found');
    });
  });
});
