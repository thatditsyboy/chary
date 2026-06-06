import { Commit, FileChange } from './types';
/**
 * Wraps child_process.execFile for 'git', returning stdout as a string.
 * Throws descriptive errors for common failure modes.
 */
export declare function execGit(args: string[], cwd?: string): Promise<string>;
/**
 * Parses the output of:
 *   git log <baseBranch>..HEAD --format=%H%x1f%s%x1f%an%x1f%ai
 * into an array of Commit objects.
 */
export declare function parseCommits(output: string): Commit[];
/**
 * Parses the output of:
 *   git diff --name-status <baseBranch>...HEAD
 * into an array of FileChange objects.
 *
 * Lines are tab-separated. Rename/copy lines have the form:
 *   R<score>\t<oldPath>\t<newPath>
 */
export declare function parseDiff(output: string): FileChange[];
/**
 * Returns commits on the current branch that are not on baseBranch.
 */
export declare function getCommits(baseBranch: string, cwd?: string): Promise<Commit[]>;
/**
 * Returns file changes between baseBranch and HEAD using a three-dot diff
 * (common ancestor to HEAD).
 */
export declare function getDiff(baseBranch: string, cwd?: string): Promise<FileChange[]>;
