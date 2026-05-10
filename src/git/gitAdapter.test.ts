import { describe, it, expect } from 'vitest';
import { parseCommits, parseDiff } from './gitAdapter';
import type { Commit, FileChange } from './types';

// ---------------------------------------------------------------------------
// parseCommits
// ---------------------------------------------------------------------------

describe('parseCommits', () => {
  it('returns an empty array for empty input', () => {
    expect(parseCommits('')).toEqual([]);
    expect(parseCommits('   \n  ')).toEqual([]);
  });

  it('parses a single commit line', () => {
    const raw = 'abc1234\x00feat: add widget\x00Jane Doe\x002024-01-15T10:00:00+00:00';
    const result = parseCommits(raw);
    expect(result).toHaveLength(1);
    const commit: Commit = result[0];
    expect(commit.sha).toBe('abc1234');
    expect(commit.message).toBe('feat: add widget');
    expect(commit.author).toBe('Jane Doe');
    expect(commit.date).toBe('2024-01-15T10:00:00+00:00');
  });

  it('parses multiple commit lines', () => {
    const raw = [
      'sha1\x00first commit\x00Alice\x002024-01-01T00:00:00+00:00',
      'sha2\x00second commit\x00Bob\x002024-01-02T00:00:00+00:00',
      'sha3\x00third commit\x00Carol\x002024-01-03T00:00:00+00:00',
    ].join('\n');

    const result = parseCommits(raw);
    expect(result).toHaveLength(3);
    expect(result[0].sha).toBe('sha1');
    expect(result[1].sha).toBe('sha2');
    expect(result[2].sha).toBe('sha3');
  });

  it('handles commit messages that contain pipe characters safely', () => {
    // Because we use NUL as delimiter, pipes in messages are fine
    const raw = 'deadbeef\x00fix: handle a|b|c edge case\x00Dev\x002024-06-01T12:00:00+00:00';
    const result = parseCommits(raw);
    expect(result[0].message).toBe('fix: handle a|b|c edge case');
  });

  it('handles commit messages that contain tab characters', () => {
    const raw = 'cafebabe\x00docs: update\ttab\x00Dev\x002024-06-01T12:00:00+00:00';
    const result = parseCommits(raw);
    expect(result[0].message).toBe('docs: update\ttab');
  });

  it('throws on a malformed line with fewer than 4 NUL-separated fields', () => {
    const raw = 'sha1\x00only two fields';
    expect(() => parseCommits(raw)).toThrow('Unexpected git log line format');
  });

  it('ignores trailing blank lines', () => {
    const raw = 'sha1\x00msg\x00Author\x002024-01-01T00:00:00+00:00\n\n';
    expect(parseCommits(raw)).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// parseDiff
// ---------------------------------------------------------------------------

describe('parseDiff', () => {
  it('returns an empty array for empty input', () => {
    expect(parseDiff('')).toEqual([]);
    expect(parseDiff('   \n  ')).toEqual([]);
  });

  it('parses an added file', () => {
    const raw = 'A\tsrc/newFile.ts';
    const result = parseDiff(raw);
    expect(result).toHaveLength(1);
    const change: FileChange = result[0];
    expect(change.status).toBe('A');
    expect(change.path).toBe('src/newFile.ts');
    expect(change.oldPath).toBeUndefined();
  });

  it('parses a modified file', () => {
    const raw = 'M\tsrc/existing.ts';
    const result = parseDiff(raw);
    expect(result[0].status).toBe('M');
    expect(result[0].path).toBe('src/existing.ts');
  });

  it('parses a deleted file', () => {
    const raw = 'D\tsrc/removed.ts';
    const result = parseDiff(raw);
    expect(result[0].status).toBe('D');
    expect(result[0].path).toBe('src/removed.ts');
  });

  it('parses a renamed file (R100)', () => {
    const raw = 'R100\tsrc/old.ts\tsrc/new.ts';
    const result = parseDiff(raw);
    expect(result).toHaveLength(1);
    expect(result[0].status).toBe('R');
    expect(result[0].oldPath).toBe('src/old.ts');
    expect(result[0].path).toBe('src/new.ts');
  });

  it('parses a renamed file with partial similarity (R075)', () => {
    const raw = 'R075\tsrc/oldName.ts\tsrc/newName.ts';
    const result = parseDiff(raw);
    expect(result[0].status).toBe('R');
    expect(result[0].oldPath).toBe('src/oldName.ts');
    expect(result[0].path).toBe('src/newName.ts');
  });

  it('parses a copied file (C050)', () => {
    const raw = 'C050\tsrc/template.ts\tsrc/copy.ts';
    const result = parseDiff(raw);
    expect(result[0].status).toBe('C');
    expect(result[0].oldPath).toBe('src/template.ts');
    expect(result[0].path).toBe('src/copy.ts');
  });

  it('parses a type-changed file (T)', () => {
    const raw = 'T\tsrc/symlink';
    const result = parseDiff(raw);
    expect(result[0].status).toBe('T');
    expect(result[0].path).toBe('src/symlink');
  });

  it('parses multiple mixed entries', () => {
    const raw = [
      'A\tsrc/added.ts',
      'M\tsrc/modified.ts',
      'D\tsrc/deleted.ts',
      'R100\tsrc/before.ts\tsrc/after.ts',
    ].join('\n');

    const result = parseDiff(raw);
    expect(result).toHaveLength(4);
    expect(result[0]).toMatchObject({ status: 'A', path: 'src/added.ts' });
    expect(result[1]).toMatchObject({ status: 'M', path: 'src/modified.ts' });
    expect(result[2]).toMatchObject({ status: 'D', path: 'src/deleted.ts' });
    expect(result[3]).toMatchObject({
      status: 'R',
      oldPath: 'src/before.ts',
      path: 'src/after.ts',
    });
  });

  it('ignores trailing blank lines', () => {
    const raw = 'A\tsrc/file.ts\n\n';
    expect(parseDiff(raw)).toHaveLength(1);
  });

  it('throws on a malformed line with no tab separator', () => {
    const raw = 'MALFORMED_LINE_NO_TAB';
    expect(() => parseDiff(raw)).toThrow('Unexpected git diff line format');
  });
});
