"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.execGit = execGit;
exports.parseCommits = parseCommits;
exports.parseDiff = parseDiff;
exports.getCommits = getCommits;
exports.getDiff = getDiff;
const child_process_1 = require("child_process");
/**
 * Wraps child_process.execFile for 'git', returning stdout as a string.
 * Throws descriptive errors for common failure modes.
 */
function execGit(args, cwd) {
    return new Promise((resolve, reject) => {
        (0, child_process_1.execFile)('git', args, { cwd: cwd ?? process.cwd(), encoding: 'utf8' }, (error, stdout, stderr) => {
            if (error) {
                const message = stderr?.trim() || error.message;
                if (error.code === 128 &&
                    (message.includes('not a git repository') ||
                        message.includes('not a Git repository'))) {
                    reject(new Error(`Not a git repository: ${message}`));
                }
                else if (message.includes('unknown revision') ||
                    message.includes('bad revision') ||
                    message.includes('ambiguous argument')) {
                    reject(new Error(`Branch or revision not found: ${message}`));
                }
                else {
                    reject(new Error(`git ${args[0]} failed: ${message}`));
                }
                return;
            }
            resolve(stdout);
        });
    });
}
/**
 * Parses the output of:
 *   git log <baseBranch>..HEAD --format=%H%x1f%s%x1f%an%x1f%ai
 * into an array of Commit objects.
 */
function parseCommits(output) {
    const lines = output.split('\n').filter((line) => line.trim() !== '');
    return lines.map((line) => {
        const parts = line.split('\x1f');
        if (parts.length < 4) {
            throw new Error(`Unexpected git log line format: ${JSON.stringify(line)}`);
        }
        return {
            sha: parts[0].trim(),
            message: parts[1].trim(),
            author: parts[2].trim(),
            date: parts[3].trim(),
        };
    });
}
/**
 * Parses the output of:
 *   git diff --name-status <baseBranch>...HEAD
 * into an array of FileChange objects.
 *
 * Lines are tab-separated. Rename/copy lines have the form:
 *   R<score>\t<oldPath>\t<newPath>
 */
function parseDiff(output) {
    const lines = output.split('\n').filter((line) => line.trim() !== '');
    return lines.map((line) => {
        const parts = line.split('\t');
        if (parts.length < 2) {
            throw new Error(`Unexpected git diff line format: ${JSON.stringify(line)}`);
        }
        const rawStatus = parts[0].trim();
        // Rename and copy lines: R<score> or C<score>
        const statusChar = rawStatus[0].toUpperCase();
        if ((statusChar === 'R' || statusChar === 'C') && parts.length >= 3) {
            return {
                status: statusChar,
                oldPath: parts[1].trim(),
                path: parts[2].trim(),
            };
        }
        return {
            status: statusChar,
            path: parts[1].trim(),
        };
    });
}
/**
 * Returns commits on the current branch that are not on baseBranch.
 */
async function getCommits(baseBranch, cwd) {
    const output = await execGit(['log', `${baseBranch}..HEAD`, '--format=%H\x1f%s\x1f%an\x1f%ai'], cwd);
    return parseCommits(output);
}
/**
 * Returns file changes between baseBranch and HEAD using a three-dot diff
 * (common ancestor to HEAD).
 */
async function getDiff(baseBranch, cwd) {
    const output = await execGit(['diff', '--name-status', `${baseBranch}...HEAD`], cwd);
    return parseDiff(output);
}
