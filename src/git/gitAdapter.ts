import { execFile as _execFile } from 'child_process';
import { promisify } from 'util';
import type { Commit, FileChange, FileChangeStatus } from './types';

const execFile = promisify(_execFile);

// ---------------------------------------------------------------------------
// Internal helpers (exported for unit-testing without spawning git)
// ---------------------------------------------------------------------------

/**
 * Parse the output of:
 *   git log <base>..HEAD --pretty=format:'%H%x00%s%x00%an%x00%aI'
 *
 * Each record is separated by a newline; fields within a record are separated
 * by the NUL byte (\x00) so that commit messages containing any printable
 * character (including pipes, tabs, etc.) are handled safely.
 */
export function parseCommits(raw: string): Commit[] {
  if (!raw.trim()) return [];

  return raw
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => {
      // Fields: sha \0 message \0 author \0 date
      const parts = line.split('\x00');
      if (parts.length < 4) {
        throw new Error(`Unexpected git log line format: ${JSON.stringify(line)}`);
      }
      const [sha, message, author, date] = parts;
      return { sha: sha.trim(), message: message.trim(), author: author.trim(), date: date.trim() };
    });
}

/**
 * Parse the output of:
 *   git diff --name-status <base>...HEAD
 *
 * Each line is tab-separated:
 *   - Normal:  <STATUS>\t<path>
 *   - Rename:  R<score>\t<oldPath>\t<newPath>
 *   - Copy:    C<score>\t<oldPath>\t<newPath>
 */
export function parseDiff(raw: string): FileChange[] {
  if (!raw.trim()) return [];

  return raw
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => {
      const parts = line.split('\t');
      if (parts.length < 2) {
        throw new Error(`Unexpected git diff line format: ${JSON.stringify(line)}`);
      }

      const statusField = parts[0].trim();
      // Rename/copy lines: R100, C075, etc. — normalise to single letter
      const statusChar = statusField[0].toUpperCase() as FileChangeStatus;

      if ((statusChar === 'R' || statusChar === 'C') && parts.length >= 3) {
        return {
          status: statusChar,
          oldPath: parts[1].trim(),
          path: parts[2].trim(),
        } satisfies FileChange;
      }

      return {
        status: statusChar,
        path: parts[1].trim(),
      } satisfies FileChange;
    });
}

// ---------------------------------------------------------------------------
// Git process runner
// ---------------------------------------------------------------------------

async function runGit(args: string[], cwd: string = process.cwd()): Promise<string> {
  try {
    const { stdout } = await execFile('git', args, { cwd, maxBuffer: 50 * 1024 * 1024 });
    return stdout;
  } catch (err: unknown) {
    const error = err as { stderr?: string; message?: string };
    const stderr = (error.stderr ?? '').toLowerCase();
    const message = (error.message ?? '').toLowerCase();
    const combined = stderr + message;

    if (combined.includes('not a git repository')) {
      throw new Error(
        'The current directory is not inside a Git repository. ' +
          'Please run chary from within a Git-tracked project.'
      );
    }

    if (
      combined.includes('unknown revision') ||
      combined.includes('bad revision') ||
      combined.includes('ambiguous argument') ||
      combined.includes('no such branch')
    ) {
      // Extract the branch name from the args for a clearer message
      const branchArg = args.find((a) => a.includes('..')) ?? args[args.length - 1];
      throw new Error(
        `Base branch not found: "${branchArg}". ` +
          'Ensure the branch exists locally and has been fetched.'
      );
    }

    throw new Error(`Git command failed: ${error.message ?? String(err)}`);
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Return all commits on the current branch that are not on baseBranch.
 *
 * @param baseBranch - e.g. 'main' or 'origin/main'
 * @param cwd        - working directory (defaults to process.cwd())
 */
export async function getCommits(baseBranch: string, cwd?: string): Promise<Commit[]> {
  const raw = await runGit(
    ['log', `${baseBranch}..HEAD`, '--pretty=format:%H%x00%s%x00%an%x00%aI'],
    cwd
  );
  return parseCommits(raw);
}

/**
 * Return the list of files changed between baseBranch and HEAD.
 *
 * Uses the three-dot diff (symmetric difference) so that only changes
 * introduced on the current branch are returned.
 *
 * @param baseBranch - e.g. 'main' or 'origin/main'
 * @param cwd        - working directory (defaults to process.cwd())
 */
export async function getDiff(baseBranch: string, cwd?: string): Promise<FileChange[]> {
  const raw = await runGit(['diff', '--name-status', `${baseBranch}...HEAD`], cwd);
  return parseDiff(raw);
}
