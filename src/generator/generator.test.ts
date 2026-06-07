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
          hash: 'abc1234567890',
          author: 'Alice',
          date: '2024-01-15',
          message: 'feat: add new feature',
          type: 'feat',
          subject: 'add new feature',
        },
        {
          hash: 'def1234567890',
          author: 'Bob',
          date: '2024-01-14',
          message: 'fix: correct typo',
          type: 'fix',
          subject: 'correct typo',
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
          hash: 'abc1234567890',
          author: 'Alice Smith',
          date: '2024-01-15',
          message: 'feat: add authentication',
          type: 'feat',
          subject: 'add authentication',
        },
      ];

      const output = generator.generate(commits, {});

      expect(output).toContain('- add authentication (abc1234 by Alice Smith)');
    });

    it('handles multiple commits of the same type', () => {
      const commits: ParsedCommit[] = [
        {
          hash: 'aaa1111111111',
          author: 'Alice',
          date: '2024-01-15',
          message: 'feat: add feature A',
          type: 'feat',
          subject: 'add feature A',
        },
        {
          hash: 'bbb2222222222',
          author: 'Bob',
          date: '2024-01-14',
          message: 'feat: add feature B',
          type: 'feat',
          subject: 'add feature B',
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
          hash: 'feat1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'feat: feature',
          type: 'feat',
          subject: 'feature',
        },
        {
          hash: 'fix11111111111',
          author: 'B',
          date: '2024-01-14',
          message: 'fix: bug fix',
          type: 'fix',
          subject: 'bug fix',
        },
        {
          hash: 'docs1111111111',
          author: 'C',
          date: '2024-01-13',
          message: 'docs: update readme',
          type: 'docs',
          subject: 'update readme',
        },
        {
          hash: 'style111111111',
          author: 'D',
          date: '2024-01-12',
          message: 'style: format code',
          type: 'style',
          subject: 'format code',
        },
        {
          hash: 'refactor11111',
          author: 'E',
          date: '2024-01-11',
          message: 'refactor: simplify logic',
          type: 'refactor',
          subject: 'simplify logic',
        },
        {
          hash: 'perf111111111',
          author: 'F',
          date: '2024-01-10',
          message: 'perf: optimize query',
          type: 'perf',
          subject: 'optimize query',
        },
        {
          hash: 'test111111111',
          author: 'G',
          date: '2024-01-09',
          message: 'test: add unit tests',
          type: 'test',
          subject: 'add unit tests',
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
          hash: 'feat1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'feat: add feature',
          type: 'feat',
          subject: 'add feature',
        },
        {
          hash: 'chore111111111',
          author: 'B',
          date: '2024-01-14',
          message: 'chore: update deps',
          type: 'chore',
          subject: 'update deps',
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
          hash: 'feat1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'feat: add feature',
          type: 'feat',
          subject: 'add feature',
        },
        {
          hash: 'chore111111111',
          author: 'B',
          date: '2024-01-14',
          message: 'chore: update deps',
          type: 'chore',
          subject: 'update deps',
        },
        {
          hash: 'ci1111111111111',
          author: 'C',
          date: '2024-01-13',
          message: 'ci: update workflow',
          type: 'ci',
          subject: 'update workflow',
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
          hash: 'feat1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'feat: add feature',
          type: 'feat',
          subject: 'add feature',
        },
        {
          hash: 'chore111111111',
          author: 'B',
          date: '2024-01-14',
          message: 'chore: update deps',
          type: 'chore',
          subject: 'update deps',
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
          hash: 'feat1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'feat: add feature',
          type: 'feat',
          subject: 'add feature',
        },
        {
          hash: 'other111111111',
          author: 'B',
          date: '2024-01-14',
          message: 'Random commit without conventional format',
          type: 'other',
          subject: 'Random commit without conventional format',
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
          hash: 'feat1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'feat: add feature',
          type: 'feat',
          subject: 'add feature',
        },
        {
          hash: 'other111111111',
          author: 'B',
          date: '2024-01-14',
          message: 'Random commit without conventional format',
          type: 'other',
          subject: 'Random commit without conventional format',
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
          hash: 'abc1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'First random commit',
          type: 'other',
          subject: 'First random commit',
        },
        {
          hash: 'def2222222222',
          author: 'B',
          date: '2024-01-14',
          message: 'Second random commit',
          type: 'other',
          subject: 'Second random commit',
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
          hash: 'abc1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'feat(auth): add login',
          type: 'feat',
          scope: 'auth',
          subject: 'add login',
        },
      ];

      const output = generator.generate(commits, {});

      expect(output).toContain('## Features');
      expect(output).toContain('add login');
    });

    it('handles commits with special characters in subject', () => {
      const commits: ParsedCommit[] = [
        {
          hash: 'abc1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'fix: handle a/b and c:d separators',
          type: 'fix',
          subject: 'handle a/b and c:d separators',
        },
      ];

      const output = generator.generate(commits, {});

      expect(output).toContain('handle a/b and c:d separators');
    });

    it('produces valid Markdown output', () => {
      const commits: ParsedCommit[] = [
        {
          hash: 'abc1111111111',
          author: 'Alice',
          date: '2024-01-15',
          message: 'feat: add feature',
          type: 'feat',
          subject: 'add feature',
        },
        {
          hash: 'def2222222222',
          author: 'Bob',
          date: '2024-01-14',
          message: 'fix: fix bug',
          type: 'fix',
          subject: 'fix bug',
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
          hash: 'abc1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'FEAT: add feature',
          type: 'feat',
          subject: 'add feature',
        },
      ];

      const output = generator.generate(commits, {});

      expect(output).toContain('## Features');
      expect(output).toContain('add feature');
    });

    it('maintains consistent ordering of commit types', () => {
      const commits: ParsedCommit[] = [
        {
          hash: 'test1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'test: add tests',
          type: 'test',
          subject: 'add tests',
        },
        {
          hash: 'feat1111111111',
          author: 'B',
          date: '2024-01-14',
          message: 'feat: add feature',
          type: 'feat',
          subject: 'add feature',
        },
        {
          hash: 'fix11111111111',
          author: 'C',
          date: '2024-01-13',
          message: 'fix: fix bug',
          type: 'fix',
          subject: 'fix bug',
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
          hash: 'abc1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'feat: add feature',
          type: 'feat',
          subject: 'add feature',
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
          hash: 'abc1111111111',
          author: 'A',
          date: '2024-01-15',
          message: 'custom: do something custom',
          type: 'custom',
          subject: 'do something custom',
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
          hash: 'abc1111111111',
          author: 'Alice',
          date: '2024-01-15',
          message: 'feat(auth): add login page',
          type: 'feat',
          scope: 'auth',
          subject: 'add login page',
        },
        {
          hash: 'def2222222222',
          author: 'Bob',
          date: '2024-01-14',
          message: 'fix: correct validation logic',
          type: 'fix',
          subject: 'correct validation logic',
        },
        {
          hash: 'ghi3333333333',
          author: 'Carol',
          date: '2024-01-13',
          message: 'chore: update dependencies',
          type: 'chore',
          subject: 'update dependencies',
        },
        {
          hash: 'jkl4444444444',
          author: 'Dave',
          date: '2024-01-12',
          message: 'docs: update API documentation',
          type: 'docs',
          subject: 'update API documentation',
        },
        {
          hash: 'mno5555555555',
          author: 'Eve',
          date: '2024-01-11',
          message: 'Random commit message',
          type: 'other',
          subject: 'Random commit message',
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
          hash: 'a1b2c3d4e5f6g7h8',
          author: 'John Doe',
          date: '2024-01-15 10:30:00 +0000',
          message: 'feat(api): add user endpoint',
          type: 'feat',
          scope: 'api',
          subject: 'add user endpoint',
        },
        {
          hash: 'i9j8k7l6m5n4o3p2',
          author: 'Jane Smith',
          date: '2024-01-14 09:15:00 +0000',
          message: 'fix(auth): handle expired tokens',
          type: 'fix',
          scope: 'auth',
          subject: 'handle expired tokens',
        },
      ];

      const output = generator.generate(commits, {});

      // Verify Markdown structure
      expect(output).toMatch(/^## /m);
      expect(output).toMatch(/^- .+ \([a-f0-9]{7} by .+\)$/m);
      expect(output).toBeTruthy();
    });
  });
});
