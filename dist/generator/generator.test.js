"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const conventional_commit_generator_1 = require("./conventional-commit-generator");
(0, vitest_1.describe)('ConventionalCommitGenerator', () => {
    const generator = new conventional_commit_generator_1.ConventionalCommitGenerator();
    (0, vitest_1.describe)('standard commit types', () => {
        (0, vitest_1.it)('groups commits by conventional commit type', () => {
            const commits = [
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
            (0, vitest_1.expect)(output).toContain('## Features');
            (0, vitest_1.expect)(output).toContain('## Bug Fixes');
            (0, vitest_1.expect)(output).toContain('add new feature');
            (0, vitest_1.expect)(output).toContain('correct typo');
        });
        (0, vitest_1.it)('formats commits as Markdown list items with hash and author', () => {
            const commits = [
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
            (0, vitest_1.expect)(output).toContain('- add authentication (abc1234 by Alice Smith)');
        });
        (0, vitest_1.it)('handles multiple commits of the same type', () => {
            const commits = [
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
            (0, vitest_1.expect)(output).toContain('## Features');
            (0, vitest_1.expect)(output).toContain('- add feature A (aaa1111 by Alice)');
            (0, vitest_1.expect)(output).toContain('- add feature B (bbb2222 by Bob)');
        });
        (0, vitest_1.it)('supports all standard conventional commit types', () => {
            const commits = [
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
            (0, vitest_1.expect)(output).toContain('## Features');
            (0, vitest_1.expect)(output).toContain('## Bug Fixes');
            (0, vitest_1.expect)(output).toContain('## Documentation');
            (0, vitest_1.expect)(output).toContain('## Styling');
            (0, vitest_1.expect)(output).toContain('## Refactoring');
            (0, vitest_1.expect)(output).toContain('## Performance');
            (0, vitest_1.expect)(output).toContain('## Tests');
        });
    });
    (0, vitest_1.describe)('config-based filtering', () => {
        (0, vitest_1.it)('excludes ignored commit types from output', () => {
            const commits = [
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
            const config = {
                ignoredTypes: ['chore'],
            };
            const output = generator.generate(commits, config);
            (0, vitest_1.expect)(output).toContain('## Features');
            (0, vitest_1.expect)(output).not.toContain('## Chores');
            (0, vitest_1.expect)(output).not.toContain('update deps');
        });
        (0, vitest_1.it)('respects default ignored types (chore, ci)', () => {
            const commits = [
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
            (0, vitest_1.expect)(output).toContain('## Features');
            (0, vitest_1.expect)(output).not.toContain('## Chores');
            (0, vitest_1.expect)(output).not.toContain('## CI/CD');
            (0, vitest_1.expect)(output).not.toContain('update deps');
            (0, vitest_1.expect)(output).not.toContain('update workflow');
        });
        (0, vitest_1.it)('allows overriding ignored types', () => {
            const commits = [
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
            const config = {
                ignoredTypes: [], // Include all types
            };
            const output = generator.generate(commits, config);
            (0, vitest_1.expect)(output).toContain('## Features');
            (0, vitest_1.expect)(output).toContain('## Chores');
            (0, vitest_1.expect)(output).toContain('update deps');
        });
    });
    (0, vitest_1.describe)('non-conventional commits', () => {
        (0, vitest_1.it)('groups non-conventional commits under "Other" by default', () => {
            const commits = [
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
            (0, vitest_1.expect)(output).toContain('## Features');
            (0, vitest_1.expect)(output).toContain('## Other');
            (0, vitest_1.expect)(output).toContain('Random commit without conventional format');
        });
        (0, vitest_1.it)('excludes non-conventional commits when includeNonConventional is false', () => {
            const commits = [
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
            const config = {
                includeNonConventional: false,
            };
            const output = generator.generate(commits, config);
            (0, vitest_1.expect)(output).toContain('## Features');
            (0, vitest_1.expect)(output).not.toContain('## Other');
            (0, vitest_1.expect)(output).not.toContain('Random commit without conventional format');
        });
        (0, vitest_1.it)('handles only non-conventional commits', () => {
            const commits = [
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
            (0, vitest_1.expect)(output).toContain('## Other');
            (0, vitest_1.expect)(output).toContain('First random commit');
            (0, vitest_1.expect)(output).toContain('Second random commit');
        });
    });
    (0, vitest_1.describe)('edge cases', () => {
        (0, vitest_1.it)('handles empty commit list', () => {
            const output = generator.generate([], {});
            (0, vitest_1.expect)(output).toBe('');
        });
        (0, vitest_1.it)('handles commits with scopes in conventional format', () => {
            const commits = [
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
            (0, vitest_1.expect)(output).toContain('## Features');
            (0, vitest_1.expect)(output).toContain('add login');
        });
        (0, vitest_1.it)('handles commits with special characters in subject', () => {
            const commits = [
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
            (0, vitest_1.expect)(output).toContain('handle a/b and c:d separators');
        });
        (0, vitest_1.it)('produces valid Markdown output', () => {
            const commits = [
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
            (0, vitest_1.expect)(output).toMatch(/^## /m); // Has headers
            (0, vitest_1.expect)(output).toMatch(/^- /m); // Has list items
            (0, vitest_1.expect)(output).not.toMatch(/\n\n\n/); // No excessive blank lines
        });
        (0, vitest_1.it)('handles case-insensitive commit types', () => {
            const commits = [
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
            (0, vitest_1.expect)(output).toContain('## Features');
            (0, vitest_1.expect)(output).toContain('add feature');
        });
        (0, vitest_1.it)('maintains consistent ordering of commit types', () => {
            const commits = [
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
            (0, vitest_1.expect)(featIndex).toBeLessThan(fixIndex);
            (0, vitest_1.expect)(fixIndex).toBeLessThan(testIndex);
        });
        (0, vitest_1.it)('supports custom type labels', () => {
            const commits = [
                {
                    hash: 'abc1111111111',
                    author: 'A',
                    date: '2024-01-15',
                    message: 'feat: add feature',
                    type: 'feat',
                    subject: 'add feature',
                },
            ];
            const config = {
                typeLabels: {
                    feat: 'New Stuff',
                },
            };
            const output = generator.generate(commits, config);
            (0, vitest_1.expect)(output).toContain('## New Stuff');
            (0, vitest_1.expect)(output).not.toContain('## Features');
        });
        (0, vitest_1.it)('handles unknown commit types gracefully', () => {
            const commits = [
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
            (0, vitest_1.expect)(output).toContain('## Custom');
            (0, vitest_1.expect)(output).toContain('do something custom');
        });
    });
    (0, vitest_1.describe)('mixed scenarios', () => {
        (0, vitest_1.it)('handles a realistic mix of commits', () => {
            const commits = [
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
            (0, vitest_1.expect)(output).toContain('## Features');
            (0, vitest_1.expect)(output).toContain('add login page');
            (0, vitest_1.expect)(output).toContain('## Bug Fixes');
            (0, vitest_1.expect)(output).toContain('correct validation logic');
            // Should exclude chore (default ignored)
            (0, vitest_1.expect)(output).not.toContain('update dependencies');
            // Should include docs
            (0, vitest_1.expect)(output).toContain('## Documentation');
            (0, vitest_1.expect)(output).toContain('update API documentation');
            // Should include non-conventional
            (0, vitest_1.expect)(output).toContain('## Other');
            (0, vitest_1.expect)(output).toContain('Random commit message');
        });
        (0, vitest_1.it)('produces valid Markdown with realistic data', () => {
            const commits = [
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
            (0, vitest_1.expect)(output).toMatch(/^## /m);
            (0, vitest_1.expect)(output).toMatch(/^- .+ \([a-f0-9]{7} by .+\)$/m);
            (0, vitest_1.expect)(output).toBeTruthy();
        });
    });
});
