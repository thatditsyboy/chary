import { ConventionalCommitGenerator } from '../ConventionalCommitGenerator';
import { Commit } from '../../types/Commit';
import { Config } from '../../types/Config';

function commit(subject: string, body?: string, hash = 'abc123'): Commit {
  return { hash, subject, body };
}

describe('ConventionalCommitGenerator', () => {
  const generator = new ConventionalCommitGenerator();

  it('groups commits by type with readable headings', () => {
    const commits: Commit[] = [
      commit('feat: add login page'),
      commit('fix: correct off-by-one error'),
      commit('feat(api): expose new endpoint'),
    ];

    const result = generator.generate(commits, {});

    expect(result).toContain('### Features');
    expect(result).toContain('- add login page');
    expect(result).toContain('- **api:** expose new endpoint');
    expect(result).toContain('### Bug Fixes');
    expect(result).toContain('- correct off-by-one error');
    // Features section should appear before Bug Fixes.
    expect(result.indexOf('### Features')).toBeLessThan(
      result.indexOf('### Bug Fixes'),
    );
  });

  it('excludes ignored types from output', () => {
    const commits: Commit[] = [
      commit('feat: shiny feature'),
      commit('chore: bump deps'),
      commit('ci: tweak pipeline'),
    ];

    const config: Config = { ignoredTypes: ['chore', 'ci'] };
    const result = generator.generate(commits, config);

    expect(result).toContain('shiny feature');
    expect(result).not.toContain('bump deps');
    expect(result).not.toContain('tweak pipeline');
  });

  it('groups non-conforming commits under Other by default', () => {
    const commits: Commit[] = [
      commit('feat: real feature'),
      commit('just some random commit message'),
    ];

    const result = generator.generate(commits, {});

    expect(result).toContain('### Other');
    expect(result).toContain('- just some random commit message');
  });

  it('omits non-conforming commits when includeOtherSection is false', () => {
    const commits: Commit[] = [
      commit('feat: real feature'),
      commit('random non-conforming message'),
    ];

    const result = generator.generate(commits, {
      includeOtherSection: false,
    });

    expect(result).not.toContain('### Other');
    expect(result).not.toContain('random non-conforming message');
  });

  it('surfaces breaking changes in a dedicated section', () => {
    const commits: Commit[] = [
      commit('feat!: drop node 14 support'),
      commit(
        'fix: handle null input',
        'BREAKING CHANGE: the signature changed',
      ),
    ];

    const result = generator.generate(commits, {});

    expect(result).toContain('### BREAKING CHANGES');
    expect(result).toContain('- drop node 14 support');
    expect(result).toContain('- handle null input');
    // Breaking changes section should come first.
    expect(result.indexOf('### BREAKING CHANGES')).toBeLessThan(
      result.indexOf('### Features'),
    );
  });

  it('returns an empty string for empty input', () => {
    expect(generator.generate([], {})).toBe('');
  });

  it('returns an empty string when all commits are ignored', () => {
    const commits: Commit[] = [
      commit('chore: cleanup'),
      commit('ci: fix build'),
    ];
    expect(generator.generate(commits, {})).toBe('');
  });
});
