import { describe, it, expect } from 'vitest';
import { parseCommits, parseDiff } from '../../src/git/adapter';

describe('parseCommits', () => {
  it('parses a single commit line', () => {
    const output =
      'abc1234\x1ffix: correct typo\x1fAlice Smith\x1f2024-01-15 10:30:00 +0000';
    const commits = parseCommits(output);
    expect(commits).toHaveLength(1);
    expect(commits[0]).toEqual({
      sha: 'abc1234',
      message: 'fix: correct typo',
      author: 'Alice Smith',
      date: '2024-01-15 10:30:00 +0000',
    });
  });

  it('parses multiple commit lines', () => {
    const output = [
      'sha1\x1ffeat: add feature\x1fBob\x1f2024-01-14 09:00:00 +0000',
      'sha2\x1fchore: update deps\x1fCarol\x1f2024-01-13 08:00:00 +0000',
    ].join('\n');
    const commits = parseCommits(output);
    expect(commits).toHaveLength(2);
    expect(commits[0].sha).toBe('sha1');
    expect(commits[1].sha).toBe('sha2');
    expect(commits[1].author).toBe('Carol');
  });

  it('returns empty array for empty output', () => {
    expect(parseCommits('')).toEqual([]);
    expect(parseCommits('\n')).toEqual([]);
    expect(parseCommits('   \n  ')).toEqual([]);
  });

  it('handles commit messages containing common delimiters', () => {
    const output =
      'deadbeef\x1ffix: handle a/b and c:d separators\x1fDave\x1f2024-01-12 07:00:00 +0000';
    const commits = parseCommits(output);
    expect(commits[0].message).toBe('fix: handle a/b and c:d separators');
  });

  it('throws on malformed line', () => {
    expect(() => parseCommits('badline')).toThrow('Unexpected git log line format');
  });
});

describe('parseDiff', () => {
  it('parses an added file', () => {
    const output = 'A\tsrc/new-file.ts';
    const changes = parseDiff(output);
    expect(changes).toHaveLength(1);
    expect(changes[0]).toEqual({ status: 'A', path: 'src/new-file.ts' });
  });

  it('parses a modified file', () => {
    const output = 'M\tsrc/existing.ts';
    const changes = parseDiff(output);
    expect(changes[0]).toEqual({ status: 'M', path: 'src/existing.ts' });
  });

  it('parses a deleted file', () => {
    const output = 'D\tsrc/old-file.ts';
    const changes = parseDiff(output);
    expect(changes[0]).toEqual({ status: 'D', path: 'src/old-file.ts' });
  });

  it('parses a renamed file with score', () => {
    const output = 'R100\tsrc/old-name.ts\tsrc/new-name.ts';
    const changes = parseDiff(output);
    expect(changes).toHaveLength(1);
    expect(changes[0]).toEqual({
      status: 'R',
      oldPath: 'src/old-name.ts',
      path: 'src/new-name.ts',
    });
  });

  it('parses a copied file with score', () => {
    const output = 'C085\tsrc/original.ts\tsrc/copy.ts';
    const changes = parseDiff(output);
    expect(changes[0]).toEqual({
      status: 'C',
      oldPath: 'src/original.ts',
      path: 'src/copy.ts',
    });
  });

  it('parses multiple changes', () => {
    const output = [
      'A\tsrc/a.ts',
      'M\tsrc/b.ts',
      'D\tsrc/c.ts',
      'R090\tsrc/d-old.ts\tsrc/d-new.ts',
    ].join('\n');
    const changes = parseDiff(output);
    expect(changes).toHaveLength(4);
    expect(changes[0].status).toBe('A');
    expect(changes[1].status).toBe('M');
    expect(changes[2].status).toBe('D');
    expect(changes[3].status).toBe('R');
    expect(changes[3].oldPath).toBe('src/d-old.ts');
    expect(changes[3].path).toBe('src/d-new.ts');
  });

  it('returns empty array for empty output', () => {
    expect(parseDiff('')).toEqual([]);
    expect(parseDiff('\n')).toEqual([]);
  });

  it('throws on malformed line', () => {
    expect(() => parseDiff('BADLINE')).toThrow('Unexpected git diff line format');
  });
});
