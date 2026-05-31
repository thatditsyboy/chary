import { ConventionalCommitGenerator } from '../ConventionalCommitGenerator';
import { Commit } from '../../types/Commit';
import { Config } from '../../types/Config';

function commit(subject: string, hash = 'abc123'): Commit {
  return { hash, subject };
}

describe('ConventionalCommitGenerator', () => {
  const generator = new ConventionalCommitGenerator();

  it('groups commits by conventional type into labeled sections', () => {
    const commits: Commit[] = [
      commit('feat: add login page'),
      commit('fix: handle null user'),
      commit('feat: add logout button'),
    ];

    const output = generator.generate(commits, {});

    expect(output).toContain('### Features');
    expect(output).toContain('- add login page');
    expect(output).toContain('- add logout button');
    expect(output).toContain('### Bug Fixes');
    expect(output).toContain('- handle null user');
    // Features section should come before Bug Fixes.
    expect(output.indexOf('### Features')).toBeLessThan(
      output.indexOf('### Bug Fixes'),
    );
  });

  it('excludes commits whose types appear in ignoredTypes', () => {
    const commits: Commit[] = [
      commit('feat: new feature'),
      commit('chore: bump deps'),
      commit('ci: update pipeline'),
    ];

    const config: Config = { ignoredTypes: ['chore', 'ci'] };
    const output = generator.generate(commits, config);

    expect(output).toContain('### Features');
    expect(output).not.toContain('Chores');
    expect(output).not.toContain('Continuous Integration');
    expect(output).not.toContain('bump deps');
  });

  it('groups non-conventional commits under Other when enabled', () => {
    const commits: Commit[] = [
      commit('feat: shiny thing'),
      commit('just some random message'),
    ];

    const output = generator.generate(commits, { includeOtherSection: true });

    expect(output).toContain('### Other');
    expect(output).toContain('- just some random message');
    // Other should render last.
    expect(output.indexOf('### Other')).toBeGreaterThan(
      output.indexOf('### Features'),
    );
  });

  it('omits non-conventional commits when includeOtherSection is false', () => {
    const commits: Commit[] = [
      commit('feat: shiny thing'),
      commit('just some random message'),
    ];

    const output = generator.generate(commits, { includeOtherSection: false });

    expect(output).toContain('### Features');
    expect(output).not.toContain('### Other');
    expect(output).not.toContain('random message');
  });

  it('returns an empty string for empty input', () => {
    expect(generator.generate([], {})).toBe('');
  });

  it('returns an empty string when all commits are filtered out', () => {
    const commits: Commit[] = [
      commit('chore: cleanup'),
      commit('ci: tweak'),
    ];
    expect(generator.generate(commits, { ignoredTypes: ['chore', 'ci'] })).toBe(
      '',
    );
  });

  it('renders scope and breaking-change markers', () => {
    const commits: Commit[] = [
      commit('feat(auth)!: drop legacy tokens'),
      commit('fix(api): correct status code'),
    ];

    const output = generator.generate(commits, {});

    expect(output).toContain('**BREAKING**');
    expect(output).toContain('**auth:**');
    expect(output).toContain('drop legacy tokens');
    expect(output).toContain('**api:**');
    expect(output).toContain('correct status code');
  });

  it('uses default ignored types when config omits them', () => {
    const commits: Commit[] = [
      commit('feat: keep me'),
      commit('chore: drop me'),
    ];

    const output = generator.generate(commits);

    expect(output).toContain('keep me');
    expect(output).not.toContain('drop me');
  });
});
