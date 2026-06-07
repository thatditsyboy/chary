import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { handleGenCommand } from '../../src/cli';
import { runGen } from '../../src/services/gen-service';

vi.mock('../../src/services/gen-service', () => ({
  runGen: vi.fn(),
  GenServiceError: class GenServiceError extends Error {
    constructor(message: string) {
      super(message);
      this.name = 'GenServiceError';
    }
  },
}));

describe('gen command handler', () => {
  let consoleLogSpy: ReturnType<typeof vi.spyOn>;
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;
  let processExitSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    processExitSpy = vi.spyOn(process, 'exit').mockImplementation((code?: number) => {
      throw new Error(`process.exit(${code})`);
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
      vi.mocked(runGen).mockResolvedValue({
        status: 'updated',
        entry: '## Features\n- add new feature',
        message: 'Changelog updated at CHANGELOG.md',
      });

      try {
        await handleGenCommand({
          base: 'main',
          file: 'CHANGELOG.md',
        });
      } catch {
        // process.exit throws
      }

      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('Generating changelog')
      );
      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('Changelog generated successfully')
      );
      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('Entry written to CHANGELOG.md')
      );
      expect(processExitSpy).toHaveBeenCalledWith(0);
    });

    it('should call runGen with correct options', async () => {
      vi.mocked(runGen).mockResolvedValue({
        status: 'updated',
        entry: '## Features\n- add new feature',
        message: 'Changelog updated at CHANGELOG.md',
      });

      try {
        await handleGenCommand({
          base: 'develop',
          file: 'HISTORY.md',
        });
      } catch {
        // process.exit throws
      }

      expect(vi.mocked(runGen)).toHaveBeenCalledWith({
        baseBranch: 'develop',
        changelogPath: 'HISTORY.md',
      });
    });
  });

  describe('no-changes case', () => {
    it('should display no-changes message and exit with code 0', async () => {
      vi.mocked(runGen).mockResolvedValue({
        status: 'no-changes',
        entry: '',
        message: 'No commits found',
      });

      try {
        await handleGenCommand({
          base: 'main',
          file: 'CHANGELOG.md',
        });
      } catch {
        // process.exit throws
      }

      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('No changes found')
      );
      expect(processExitSpy).toHaveBeenCalledWith(0);
    });
  });

  describe('error handling', () => {
    it('should display missing marker error and exit with code 1', async () => {
      vi.mocked(runGen).mockRejectedValue(
        new Error(
          'No injection point found in CHANGELOG.md. Add <!-- chary-unreleased --> or an \'## Unreleased\' header to your CHANGELOG.md'
        )
      );

      try {
        await handleGenCommand({
          base: 'main',
          file: 'CHANGELOG.md',
        });
      } catch {
        // process.exit throws
      }

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Missing marker in CHANGELOG.md')
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Add <!-- chary-unreleased --> or ## Unreleased header')
      );
      expect(processExitSpy).toHaveBeenCalledWith(1);
    });

    it('should display generic error message for other errors', async () => {
      vi.mocked(runGen).mockRejectedValue(
        new Error('Config load failed')
      );

      try {
        await handleGenCommand({
          base: 'main',
          file: 'CHANGELOG.md',
        });
      } catch {
        // process.exit throws
      }

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Config load failed')
      );
      expect(processExitSpy).toHaveBeenCalledWith(1);
    });

    it('should handle non-Error exceptions', async () => {
      vi.mocked(runGen).mockRejectedValue('string error');

      try {
        await handleGenCommand({
          base: 'main',
          file: 'CHANGELOG.md',
        });
      } catch {
        // process.exit throws
      }

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('string error')
      );
      expect(processExitSpy).toHaveBeenCalledWith(1);
    });
  });

  describe('color output verification', () => {
    it('should use colored output for progress step', async () => {
      vi.mocked(runGen).mockResolvedValue({
        status: 'updated',
        entry: '## Features\n- add new feature',
        message: 'Changelog updated at CHANGELOG.md',
      });

      try {
        await handleGenCommand({
          base: 'main',
          file: 'CHANGELOG.md',
        });
      } catch {
        // process.exit throws
      }

      const firstCall = consoleLogSpy.mock.calls[0][0];
      expect(typeof firstCall).toBe('string');
      expect(firstCall).toContain('\x1b[');
    });

    it('should use colored output for success message', async () => {
      vi.mocked(runGen).mockResolvedValue({
        status: 'updated',
        entry: '## Features\n- add new feature',
        message: 'Changelog updated at CHANGELOG.md',
      });

      try {
        await handleGenCommand({
          base: 'main',
          file: 'CHANGELOG.md',
        });
      } catch {
        // process.exit throws
      }

      const successCall = consoleLogSpy.mock.calls.find(
        (call) => call[0].includes('Changelog generated successfully')
      );
      expect(successCall).toBeDefined();
      expect(successCall![0]).toContain('\x1b[');
    });

    it('should use colored output for error message', async () => {
      vi.mocked(runGen).mockRejectedValue(
        new Error('Some error occurred')
      );

      try {
        await handleGenCommand({
          base: 'main',
          file: 'CHANGELOG.md',
        });
      } catch {
        // process.exit throws
      }

      const errorCall = consoleErrorSpy.mock.calls[0][0];
      expect(typeof errorCall).toBe('string');
      expect(errorCall).toContain('\x1b[');
    });
  });

  describe('exit code behavior', () => {
    it('should exit with code 0 on success', async () => {
      vi.mocked(runGen).mockResolvedValue({
        status: 'updated',
        entry: '## Features\n- add new feature',
        message: 'Changelog updated at CHANGELOG.md',
      });

      try {
        await handleGenCommand({
          base: 'main',
          file: 'CHANGELOG.md',
        });
      } catch {
        // process.exit throws
      }

      expect(processExitSpy).toHaveBeenCalledWith(0);
    });

    it('should exit with code 0 on no-changes', async () => {
      vi.mocked(runGen).mockResolvedValue({
        status: 'no-changes',
        entry: '',
        message: 'No commits found',
      });

      try {
        await handleGenCommand({
          base: 'main',
          file: 'CHANGELOG.md',
        });
      } catch {
        // process.exit throws
      }

      expect(processExitSpy).toHaveBeenCalledWith(0);
    });

    it('should exit with code 1 on error', async () => {
      vi.mocked(runGen).mockRejectedValue(
        new Error('Some error occurred')
      );

      try {
        await handleGenCommand({
          base: 'main',
          file: 'CHANGELOG.md',
        });
      } catch {
        // process.exit throws
      }

      expect(processExitSpy).toHaveBeenCalledWith(1);
    });
  });
});
