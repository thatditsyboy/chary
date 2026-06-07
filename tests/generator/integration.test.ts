import { describe, it, expect } from 'vitest';
import { ConventionalCommitGenerator } from '../../src/generator/conventional-commit-generator';
import { Commit } from '../../src/git/types';

describe('ConventionalCommitGenerator Integration Tests', () => {
  const generator = new ConventionalCommitGenerator();

  describe('parseCommit with real Commit objects', () => {
    it('parses a conventional commit with type and subject', () => {
      const commit: Commit = {
        sha: 'abc1234567890def',
        message: 'feat: add new authentication system',
        author: 'Alice Smith',
        date: '2024-01-15 10:30:00 +0000',
      };

      const parsed = generator.parseCommit(commit);

      expect(parsed.sha).toBe('abc1234567890def');
      expect(parsed.type).toBe('feat');
      expect(parsed.scope).toBeUndefined();
      expect(parsed.subject).toBe('add new authentication system');
      expect(parsed.author).toBe('Alice Smith');
      expect(parsed.date).toBe('2024-01-15 10:30:00 +0000');
      expect(parsed.message).toBe('feat: add new authentication system');
      expect(parsed.breaking).toBe(false);
    });

    it('parses a conventional commit with scope', () => {
      const commit: Commit = {
        sha: 'def4567890abcdef',
        message: 'fix(auth): handle expired tokens correctly',
        author: 'Bob Johnson',
        date: '2024-01-14 09:15:00 +0000',
      };

      const parsed = generator.parseCommit(commit);

      expect(parsed.sha).toBe('def4567890abcdef');
      expect(parsed.type).toBe('fix');
      expect(parsed.scope).toBe('auth');
      expect(parsed.subject).toBe('handle expired tokens correctly');
      expect(parsed.author).toBe('Bob Johnson');
      expect(parsed.breaking).toBe(false);
    });

    it('parses a non-conventional commit', () => {
      const commit: Commit = {
        sha: 'ghi7890abcdefghi',
        message: 'Random commit without conventional format',
        author: 'Carol Davis',
        date: '2024-01-13 08:00:00 +0000',
      };

      const parsed = generator.parseCommit(commit);

      expect(parsed.sha).toBe('ghi7890abcdefghi');
      expect(parsed.type).toBe('other');
      expect(parsed.subject).toBe('Random commit without conventional format');
      expect(parsed.author).toBe('Carol Davis');
      expect(parsed.breaking).toBe(false);
    });

    it('parses multiple commits and generates changelog', () => {
      const commits: Commit[] = [
        {
          sha: 'abc1111111111111',
          message: 'feat(api): add user endpoint',
          author: 'Alice',
          date: '2024-01-15 10:30:00 +0000',
        },
        {
          sha: 'def2222222222222',
          message: 'fix(auth): handle expired tokens',
          author: 'Bob',
          date: '2024-01-14 09:15:00 +0000',
        },
        {
          sha: 'ghi3333333333333',
          message: 'docs: update README',
          author: 'Carol',
          date: '2024-01-13 08:00:00 +0000',
        },
        {
          sha: 'jkl4444444444444',
          message: 'chore: update dependencies',
          author: 'Dave',
          date: '2024-01-12 07:00:00 +0000',
        },
      ];

      // Parse all commits
      const parsedCommits = commits.map((commit) => generator.parseCommit(commit));

      // Generate changelog
      const changelog = generator.generate(parsedCommits, {});

      // Verify the changelog contains expected sections
      expect(changelog).toContain('## Features');
      expect(changelog).toContain('add user endpoint');
      expect(changelog).toContain('## Bug Fixes');
      expect(changelog).toContain('handle expired tokens');
      expect(changelog).toContain('## Documentation');
      expect(changelog).toContain('update README');

      // Chore should be excluded by default
      expect(changelog).not.toContain('update dependencies');

      // Verify format with short SHA (7 characters)
      expect(changelog).toContain('(abc1111 by Alice)');
      expect(changelog).toContain('(def2222 by Bob)');
    });

    it('preserves all Commit fields in ParsedCommit', () => {
      const commit: Commit = {
        sha: 'a1b2c3d4e5f6g7h8i9j0',
        message: 'feat(core): implement new feature',
        author: 'John Doe',
        date: '2024-01-15 14:30:00 +0000',
      };

      const parsed = generator.parseCommit(commit);

      // Verify all original Commit fields are preserved
      expect(parsed.sha).toBe(commit.sha);
      expect(parsed.message).toBe(commit.message);
      expect(parsed.author).toBe(commit.author);
      expect(parsed.date).toBe(commit.date);

      // Verify parsed fields
      expect(parsed.type).toBe('feat');
      expect(parsed.scope).toBe('core');
      expect(parsed.subject).toBe('implement new feature');
    });

    it('handles commits with special characters in message', () => {
      const commit: Commit = {
        sha: 'special1111111111',
        message: 'fix: handle a/b and c:d separators & special chars',
        author: 'Test User',
        date: '2024-01-15 10:00:00 +0000',
      };

      const parsed = generator.parseCommit(commit);

      expect(parsed.type).toBe('fix');
      expect(parsed.subject).toBe('handle a/b and c:d separators & special chars');
    });

    it('handles commits with uppercase type', () => {
      const commit: Commit = {
        sha: 'upper1111111111111',
        message: 'FEAT: uppercase type should be normalized',
        author: 'Test User',
        date: '2024-01-15 10:00:00 +0000',
      };

      const parsed = generator.parseCommit(commit);

      expect(parsed.type).toBe('feat');
      expect(parsed.subject).toBe('uppercase type should be normalized');
    });

    it('handles commits with whitespace in message', () => {
      const commit: Commit = {
        sha: 'space1111111111111',
        message: 'feat:   extra spaces in subject',
        author: 'Test User',
        date: '2024-01-15 10:00:00 +0000',
      };

      const parsed = generator.parseCommit(commit);

      expect(parsed.type).toBe('feat');
      expect(parsed.subject).toBe('extra spaces in subject');
    });

    it('integrates with generate() method', () => {
      const commits: Commit[] = [
        {
          sha: 'feat1111111111111',
          message: 'feat: add feature A',
          author: 'Alice',
          date: '2024-01-15 10:00:00 +0000',
        },
        {
          sha: 'feat2222222222222',
          message: 'feat: add feature B',
          author: 'Bob',
          date: '2024-01-14 10:00:00 +0000',
        },
        {
          sha: 'fix11111111111111',
          message: 'fix: fix bug',
          author: 'Carol',
          date: '2024-01-13 10:00:00 +0000',
        },
      ];

      // Parse commits using parseCommit
      const parsedCommits = commits.map((commit) => generator.parseCommit(commit));

      // Generate changelog
      const changelog = generator.generate(parsedCommits, {});

      // Verify output
      expect(changelog).toContain('## Features');
      expect(changelog).toContain('## Bug Fixes');
      expect(changelog).toContain('add feature A');
      expect(changelog).toContain('add feature B');
      expect(changelog).toContain('fix bug');

      // Verify format (short SHA is 7 characters)
      expect(changelog).toContain('(feat111 by Alice)');
      expect(changelog).toContain('(feat222 by Bob)');
      expect(changelog).toContain('(fix1111 by Carol)');
    });

    it('handles empty commit list', () => {
      const commits: Commit[] = [];
      const parsedCommits = commits.map((commit) => generator.parseCommit(commit));
      const changelog = generator.generate(parsedCommits, {});

      expect(changelog).toBe('');
    });

    it('handles commits with various scopes', () => {
      const commits: Commit[] = [
        {
          sha: 'scope1111111111111',
          message: 'feat(api): add endpoint',
          author: 'User1',
          date: '2024-01-15 10:00:00 +0000',
        },
        {
          sha: 'scope2222222222222',
          message: 'feat(ui): add component',
          author: 'User2',
          date: '2024-01-14 10:00:00 +0000',
        },
        {
          sha: 'scope3333333333333',
          message: 'feat(db): add migration',
          author: 'User3',
          date: '2024-01-13 10:00:00 +0000',
        },
      ];

      const parsedCommits = commits.map((commit) => generator.parseCommit(commit));

      // All should be grouped under Features
      expect(parsedCommits).toHaveLength(3);
      expect(parsedCommits[0].scope).toBe('api');
      expect(parsedCommits[1].scope).toBe('ui');
      expect(parsedCommits[2].scope).toBe('db');

      const changelog = generator.generate(parsedCommits, {});
      expect(changelog).toContain('## Features');
      expect(changelog).toContain('add endpoint');
      expect(changelog).toContain('add component');
      expect(changelog).toContain('add migration');
    });
  });
});
