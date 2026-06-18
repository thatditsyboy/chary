import { describe, it, expect } from 'vitest';
import { ConventionalCommitGenerator } from './conventional-commit-generator';
import { ParsedCommit } from '../types/commit';
import { GeneratorConfig } from '../types/generator-config';

describe('ConventionalCommitGenerator', () => {
  const generator = new ConventionalCommitGenerator();

  describe('standard commit types', () => {
    it('groups commits by conventional commit type', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'abc1234567890',
          author: 'Alice',
          date: '2024-01-15',
          message: 'feat: add new feature',
          type: 'feat',
          subject: 'add new feature',
          breaking: false,
        },
        {
          sha: 'def1234567890',
          author: 'Bob',
          date: '2024-01-14',
          message: 'fix: correct typo',
          type: 'fix',
          subject: 'correct typo',
          breaking: false,
        },
      ];

      const output = generator.generate(commits, {});

      expect(output).toContain('## Features');
      expect(output).toContain('## Bug Fixes');
      expect(output).toContain('add new feature');
      expect(output).toContain('correct typo');
    });

    it('formats commits as Markdown list items with hash and author', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'abc1234567890',
          author: 'Alice Smith',
          date: '2024-01-15',
          message: 'feat: add authentication',
          type: 'feat',
          subject: 'add authentication',
          breaking: false,
        },
      ];

      const output = generator.generate(commits, {});

      expect(output).toContain('- add authentication (abc1234 by Alice Smith)');
    });

    it('handles multiple commits of the same type', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'aaa1111111111',
          author: 'Alice',
          date: '2024-01-15',
          message: 'feat: add feature A',
          type: 'feat',
          subject: 'add feature A',
          breaking: false,
        },
        {
          sha: 'bbb2222222222',
          author: 'Bob',
          date: '2024-01-14',
          message: 'feat: add feature B',
          type: 'feat',
          subject: 'add feature B',
          breaking: false,
        },
      ];

      const output = generator.generate(commits, {});

      expect(output).toContain('## Features');
      expect(output).toContain('- add feature A (aaa1111 by Alice)');
      expect(output).toContain('- add feature B (bbb2222 by Bob)');
    });

    it('supports all standard conventional commit types', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'feat1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'feat: feature',
          type: 'feat',
          subject: 'feature',
          breaking: false,
        },
        {
          sha: 'fix11111111111',
          author: 'B',
          date: '2024-01-14',
          message: 'fix: bug fix',
          type: 'fix',
          subject: 'bug fix',
          breaking: false,
        },
        {
          sha: 'docs1111111111',
          author: 'C',
          date: '2024-01-13',
          message: 'docs: update readme',
          type: 'docs',
          subject: 'update readme',
          breaking: false,
        },
        {
          sha: 'style111111111',
          author: 'D',
          date: '2024-01-12',
          message: 'style: format code',
          type: 'style',
          subject: 'format code',
          breaking: false,
        },
        {
          sha: 'refactor11111',
          author: 'E',
          date: '2024-01-11',
          message: 'refactor: simplify logic',
          type: 'refactor',
          subject: 'simplify logic',
          breaking: false,
        },
        {
          sha: 'perf111111111',
          author: 'F',
          date: '2024-01-10',
          message: 'perf: optimize query',
          type: 'perf',
          subject: 'optimize query',
          breaking: false,
        },
        {
          sha: 'test111111111',
          author: 'G',
          date: '2024-01-09',
          message: 'test: add unit tests',
          type: 'test',
          subject: 'add unit tests',
          breaking: false,
        },
      ];

      const output = generator.generate(commits, {});

      expect(output).toContain('## Features');
      expect(output).toContain('## Bug Fixes');
      expect(output).toContain('## Documentation');
      expect(output).toContain('## Styling');
      expect(output).toContain('## Refactoring');
      expect(output).toContain('## Performance');
      expect(output).toContain('## Tests');
    });
  });

  describe('config-based filtering', () => {
    it('excludes ignored commit types from output', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'feat1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'feat: add feature',
          type: 'feat',
          subject: 'add feature',
          breaking: false,
        },
        {
          sha: 'chore111111111',
          author: 'B',
          date: '2024-01-14',
          message: 'chore: update deps',
          type: 'chore',
          subject: 'update deps',
          breaking: false,
        },
      ];

      const config: GeneratorConfig = {
        ignoredTypes: ['chore'],
      };

      const output = generator.generate(commits, config);

      expect(output).toContain('## Features');
      expect(output).not.toContain('## Chores');
      expect(output).not.toContain('update deps');
    });

    it('respects default ignored types (chore, ci)', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'feat1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'feat: add feature',
          type: 'feat',
          subject: 'add feature',
          breaking: false,
        },
        {
          sha: 'chore111111111',
          author: 'B',
          date: '2024-01-14',
          message: 'chore: update deps',
          type: 'chore',
          subject: 'update deps',
          breaking: false,
        },
        {
          sha: 'ci1111111111111',
          author: 'C',
          date: '2024-01-13',
          message: 'ci: update workflow',
          type: 'ci',
          subject: 'update workflow',
          breaking: false,
        },
      ];

      const output = generator.generate(commits, {});

      expect(output).toContain('## Features');
      expect(output).not.toContain('## Chores');
      expect(output).not.toContain('## CI/CD');
      expect(output).not.toContain('update deps');
      expect(output).not.toContain('update workflow');
    });

    it('allows overriding ignored types', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'feat1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'feat: add feature',
          type: 'feat',
          subject: 'add feature',
          breaking: false,
        },
        {
          sha: 'chore111111111',
          author: 'B',
          date: '2024-01-14',
          message: 'chore: update deps',
          type: 'chore',
          subject: 'update deps',
          breaking: false,
        },
      ];

      const config: GeneratorConfig = {
        ignoredTypes: [], // Include all types
      };

      const output = generator.generate(commits, config);

      expect(output).toContain('## Features');
      expect(output).toContain('## Chores');
      expect(output).toContain('update deps');
    });
  });

  describe('non-conventional commits', () => {
    it('groups non-conventional commits under "Other" by default', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'feat1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'feat: add feature',
          type: 'feat',
          subject: 'add feature',
          breaking: false,
        },
        {
          sha: 'other111111111',
          author: 'B',
          date: '2024-01-14',
          message: 'Random commit without conventional format',
          type: 'other',
          subject: 'Random commit without conventional format',
          breaking: false,
        },
      ];

      const output = generator.generate(commits, {});

      expect(output).toContain('## Features');
      expect(output).toContain('## Other');
      expect(output).toContain('Random commit without conventional format');
    });

    it('excludes non-conventional commits when includeNonConventional is false', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'feat1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'feat: add feature',
          type: 'feat',
          subject: 'add feature',
          breaking: false,
        },
        {
          sha: 'other111111111',
          author: 'B',
          date: '2024-01-14',
          message: 'Random commit without conventional format',
          type: 'other',
          subject: 'Random commit without conventional format',
          breaking: false,
        },
      ];

      const config: GeneratorConfig = {
        includeNonConventional: false,
      };

      const output = generator.generate(commits, config);

      expect(output).toContain('## Features');
      expect(output).not.toContain('## Other');
      expect(output).not.toContain('Random commit without conventional format');
    });

    it('handles only non-conventional commits', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'abc1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'First random commit',
          type: 'other',
          subject: 'First random commit',
          breaking: false,
        },
        {
          sha: 'def2222222222',
          author: 'B',
          date: '2024-01-14',
          message: 'Second random commit',
          type: 'other',
          subject: 'Second random commit',
          breaking: false,
        },
      ];

      const output = generator.generate(commits, {});

      expect(output).toContain('## Other');
      expect(output).toContain('First random commit');
      expect(output).toContain('Second random commit');
    });
  });

  describe('edge cases', () => {
    it('handles empty commit list', () => {
      const output = generator.generate([], {});
      expect(output).toBe('');
    });

    it('handles commits with scopes in conventional format', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'abc1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'feat(auth): add login',
          type: 'feat',
          scope: 'auth',
          subject: 'add login',
          breaking: false,
        },
      ];

      const output = generator.generate(commits, {});

      expect(output).toContain('## Features');
      expect(output).toContain('add login');
    });

    it('handles commits with special characters in subject', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'abc1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'fix: handle a/b and c:d separators',
          type: 'fix',
          subject: 'handle a/b and c:d separators',
          breaking: false,
        },
      ];

      const output = generator.generate(commits, {});

      expect(output).toContain('handle a/b and c:d separators');
    });

    it('produces valid Markdown output', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'abc1111111111',
          author: 'Alice',
          date: '2024-01-15',
          message: 'feat: add feature',
          type: 'feat',
          subject: 'add feature',
          breaking: false,
        },
        {
          sha: 'def2222222222',
          author: 'Bob',
          date: '2024-01-14',
          message: 'fix: fix bug',
          type: 'fix',
          subject: 'fix bug',
          breaking: false,
        },
      ];

      const output = generator.generate(commits, {});

      // Check for valid Markdown structure
      expect(output).toMatch(/^## /m); // Has headers
      expect(output).toMatch(/^- /m); // Has list items
      expect(output).not.toMatch(/\n\n\n/); // No excessive blank lines
    });

    it('handles case-insensitive commit types', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'abc1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'FEAT: add feature',
          type: 'feat',
          subject: 'add feature',
          breaking: false,
        },
      ];

      const output = generator.generate(commits, {});

      expect(output).toContain('## Features');
      expect(output).toContain('add feature');
    });

    it('maintains consistent ordering of commit types', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'test1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'test: add tests',
          type: 'test',
          subject: 'add tests',
          breaking: false,
        },
        {
          sha: 'feat1111111111',
          author: 'B',
          date: '2024-01-14',
          message: 'feat: add feature',
          type: 'feat',
          subject: 'add feature',
          breaking: false,
        },
        {
          sha: 'fix11111111111',
          author: 'C',
          date: '2024-01-13',
          message: 'fix: fix bug',
          type: 'fix',
          subject: 'fix bug',
          breaking: false,
        },
      ];

      const output = generator.generate(commits, {});

      // Features should come before Bug Fixes, which should come before Tests
      const featIndex = output.indexOf('## Features');
      const fixIndex = output.indexOf('## Bug Fixes');
      const testIndex = output.indexOf('## Tests');

      expect(featIndex).toBeLessThan(fixIndex);
      expect(fixIndex).toBeLessThan(testIndex);
    });

    it('supports custom type labels', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'abc1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'feat: add feature',
          type: 'feat',
          subject: 'add feature',
          breaking: false,
        },
      ];

      const config: GeneratorConfig = {
        typeLabels: {
          feat: 'New Stuff',
        },
      };

      const output = generator.generate(commits, config);

      expect(output).toContain('## New Stuff');
      expect(output).not.toContain('## Features');
    });

    it('handles unknown commit types gracefully', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'abc1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'custom: do something custom',
          type: 'custom',
          subject: 'do something custom',
          breaking: false,
        },
      ];

      const output = generator.generate(commits, {});

      expect(output).toContain('## Custom');
      expect(output).toContain('do something custom');
    });
  });

  describe('mixed scenarios', () => {
    it('handles a realistic mix of commits', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'abc1111111111',
          author: 'Alice',
          date: '2024-01-15',
          message: 'feat(auth): add login page',
          type: 'feat',
          scope: 'auth',
          subject: 'add login page',
          breaking: false,
        },
        {
          sha: 'def2222222222',
          author: 'Bob',
          date: '2024-01-14',
          message: 'fix: correct validation logic',
          type: 'fix',
          subject: 'correct validation logic',
          breaking: false,
        },
        {
          sha: 'ghi3333333333',
          author: 'Carol',
          date: '2024-01-13',
          message: 'chore: update dependencies',
          type: 'chore',
          subject: 'update dependencies',
          breaking: false,
        },
        {
          sha: 'jkl4444444444',
          author: 'Dave',
          date: '2024-01-12',
          message: 'docs: update API documentation',
          type: 'docs',
          subject: 'update API documentation',
          breaking: false,
        },
        {
          sha: 'mno5555555555',
          author: 'Eve',
          date: '2024-01-11',
          message: 'Random commit message',
          type: 'other',
          subject: 'Random commit message',
          breaking: false,
        },
      ];

      const output = generator.generate(commits, {});

      // Should include features and fixes
      expect(output).toContain('## Features');
      expect(output).toContain('add login page');
      expect(output).toContain('## Bug Fixes');
      expect(output).toContain('correct validation logic');

      // Should exclude chore (default ignored)
      expect(output).not.toContain('update dependencies');

      // Should include docs
      expect(output).toContain('## Documentation');
      expect(output).toContain('update API documentation');

      // Should include non-conventional
      expect(output).toContain('## Other');
      expect(output).toContain('Random commit message');
    });

    it('produces valid Markdown with realistic data', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'a1b2c3d4e5f6g7h8',
          author: 'John Doe',
          date: '2024-01-15 10:30:00 +0000',
          message: 'feat(api): add user endpoint',
          type: 'feat',
          scope: 'api',
          subject: 'add user endpoint',
          breaking: false,
        },
        {
          sha: 'i9j8k7l6m5n4o3p2',
          author: 'Jane Smith',
          date: '2024-01-14 09:15:00 +0000',
          message: 'fix(auth): handle expired tokens',
          type: 'fix',
          scope: 'auth',
          subject: 'handle expired tokens',
          breaking: false,
        },
      ];

      const output = generator.generate(commits, {});

      // Verify Markdown structure
      expect(output).toMatch(/^## /m);
      expect(output).toMatch(/^- .+ \([a-f0-9]{7} by .+\)$/m);
      expect(output).toBeTruthy();
    });
  });

  describe('parse method (backward compatibility)', () => {
    it('parses conventional commit message string', () => {
      const result = generator.parse('feat: add new feature');
      expect(result).toEqual({
        type: 'feat',
        subject: 'add new feature',
      });
    });

    it('parses conventional commit with scope', () => {
      const result = generator.parse('feat(auth): add login');
      expect(result).toEqual({
        type: 'feat',
        scope: 'auth',
        subject: 'add login',
      });
    });

    it('returns null for non-conventional message', () => {
      const result = generator.parse('random commit message');
      expect(result).toBeNull();
    });
  });

  describe('maxSubjectLength configuration', () => {
    it('truncates subjects longer than maxSubjectLength with …', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'abc1234567890',
          author: 'Alice',
          date: '2024-01-15',
          message: 'feat: this is a very long commit subject that exceeds the maximum length',
          type: 'feat',
          subject: 'this is a very long commit subject that exceeds the maximum length',
          breaking: false,
        },
      ];

      const config: GeneratorConfig = {
        maxSubjectLength: 30,
      };

      const output = generator.generate(commits, config);

      expect(output).toContain('this is a very long commit sub…');
      expect(output).not.toContain('this is a very long commit subject that exceeds the maximum length');
    });

    it('does not truncate subjects shorter than maxSubjectLength', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'abc1234567890',
          author: 'Alice',
          date: '2024-01-15',
          message: 'feat: short subject',
          type: 'feat',
          subject: 'short subject',
          breaking: false,
        },
      ];

      const config: GeneratorConfig = {
        maxSubjectLength: 30,
      };

      const output = generator.generate(commits, config);

      expect(output).toContain('short subject');
      expect(output).not.toContain('…');
    });

    it('handles subjects exactly at maxSubjectLength boundary', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'abc1234567890',
          author: 'Alice',
          date: '2024-01-15',
          message: 'feat: exactly thirty characters!!',
          type: 'feat',
          subject: 'exactly thirty characters!!',
          breaking: false,
        },
      ];

      const config: GeneratorConfig = {
        maxSubjectLength: 27,
      };

      const output = generator.generate(commits, config);

      expect(output).toContain('exactly thirty characters!!');
      expect(output).not.toContain('…');
    });

    it('uses default maxSubjectLength of 72 when not specified', () => {
      const longSubject = 'a'.repeat(80);
      const commits: ParsedCommit[] = [
        {
          sha: 'abc1234567890',
          author: 'Alice',
          date: '2024-01-15',
          message: `feat: ${longSubject}`,
          type: 'feat',
          subject: longSubject,
          breaking: false,
        },
      ];

      const output = generator.generate(commits, {});

      expect(output).toContain('a'.repeat(72) + '…');
      expect(output).not.toContain('a'.repeat(80));
    });

    it('truncates non-conventional commits when maxSubjectLength is set', () => {
      const commits: ParsedCommit[] = [
        {
          sha: 'abc1234567890',
          author: 'Alice',
          date: '2024-01-15',
          message: 'this is a very long non-conventional commit message that should be truncated',
          type: 'other',
          subject: 'this is a very long non-conventional commit message that should be truncated',
          breaking: false,
        },
      ];

      const config: GeneratorConfig = {
        maxSubjectLength: 30,
      };

      const output = generator.generate(commits, config);

      expect(output).toContain('this is a very long non-conven…');
      expect(output).not.toContain('this is a very long non-conventional commit message that should be truncated');
    });
  });
});
