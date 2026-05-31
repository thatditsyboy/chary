import { Commit } from '../types/Commit';
import {
  Config,
  DEFAULT_IGNORED_TYPES,
  DEFAULT_INCLUDE_OTHER_SECTION,
} from '../types/Config';
import { Generator } from './Generator';
import {
  parseConventionalCommit,
  ParsedConventionalCommit,
} from './conventionalCommitParser';

/** Key used for non-conventional commits. */
const OTHER_KEY = 'other';

/**
 * Maps conventional commit types to human-readable section headings.
 * Types not present here fall back to a title-cased version of the type.
 */
const TYPE_HEADINGS: Record<string, string> = {
  feat: 'Features',
  fix: 'Bug Fixes',
  perf: 'Performance Improvements',
  refactor: 'Refactoring',
  docs: 'Documentation',
  style: 'Styles',
  test: 'Tests',
  build: 'Build System',
  ci: 'Continuous Integration',
  chore: 'Chores',
  revert: 'Reverts',
};

/**
 * Stable ordering of known sections. Unknown types are appended afterwards in
 * alphabetical order, with the 'Other' section always rendered last.
 */
const SECTION_ORDER: string[] = [
  'feat',
  'fix',
  'perf',
  'refactor',
  'docs',
  'style',
  'test',
  'build',
  'ci',
  'chore',
  'revert',
];

interface ChangelogEntry {
  parsed: ParsedConventionalCommit | null;
  commit: Commit;
}

/**
 * Generates a Markdown changelog by grouping commits according to their
 * conventional commit type. The implementation is a pure function with no
 * side effects so it can be substituted by alternative generators.
 */
export class ConventionalCommitGenerator implements Generator {
  public generate(commits: Commit[], config: Config = {}): string {
    const ignoredTypes = (config.ignoredTypes ?? DEFAULT_IGNORED_TYPES).map((t) =>
      t.toLowerCase(),
    );
    const includeOtherSection =
      config.includeOtherSection ?? DEFAULT_INCLUDE_OTHER_SECTION;

    if (!Array.isArray(commits) || commits.length === 0) {
      return '';
    }

    // Group commits by type key.
    const groups = new Map<string, ChangelogEntry[]>();

    for (const commit of commits) {
      const parsed = parseConventionalCommit(commit.subject);

      if (parsed === null) {
        if (!includeOtherSection) {
          continue;
        }
        this.addToGroup(groups, OTHER_KEY, { parsed: null, commit });
        continue;
      }

      if (ignoredTypes.includes(parsed.type)) {
        continue;
      }

      this.addToGroup(groups, parsed.type, { parsed, commit });
    }

    if (groups.size === 0) {
      return '';
    }

    const orderedKeys = this.orderedGroupKeys(Array.from(groups.keys()));

    const sections: string[] = [];
    for (const key of orderedKeys) {
      const entries = groups.get(key);
      if (!entries || entries.length === 0) {
        continue;
      }
      sections.push(this.renderSection(key, entries));
    }

    return sections.join('\n\n');
  }

  private addToGroup(
    groups: Map<string, ChangelogEntry[]>,
    key: string,
    entry: ChangelogEntry,
  ): void {
    const existing = groups.get(key);
    if (existing) {
      existing.push(entry);
    } else {
      groups.set(key, [entry]);
    }
  }

  private orderedGroupKeys(keys: string[]): string[] {
    const known: string[] = [];
    const unknown: string[] = [];
    let hasOther = false;

    for (const key of keys) {
      if (key === OTHER_KEY) {
        hasOther = true;
      } else if (SECTION_ORDER.includes(key)) {
        known.push(key);
      } else {
        unknown.push(key);
      }
    }

    known.sort((a, b) => SECTION_ORDER.indexOf(a) - SECTION_ORDER.indexOf(b));
    unknown.sort();

    const ordered = [...known, ...unknown];
    if (hasOther) {
      ordered.push(OTHER_KEY);
    }
    return ordered;
  }

  private headingFor(key: string): string {
    if (key === OTHER_KEY) {
      return 'Other';
    }
    if (TYPE_HEADINGS[key]) {
      return TYPE_HEADINGS[key];
    }
    return key.charAt(0).toUpperCase() + key.slice(1);
  }

  private renderSection(key: string, entries: ChangelogEntry[]): string {
    const heading = `### ${this.headingFor(key)}`;
    const bullets = entries.map((entry) => this.renderEntry(entry)).join('\n');
    return `${heading}\n${bullets}`;
  }

  private renderEntry(entry: ChangelogEntry): string {
    const { parsed, commit } = entry;

    if (parsed === null) {
      return `- ${commit.subject.trim()}`;
    }

    const parts: string[] = [];
    if (parsed.breaking) {
      parts.push('**BREAKING**');
    }
    if (parsed.scope) {
      parts.push(`**${parsed.scope}:**`);
    }
    parts.push(parsed.description);

    return `- ${parts.join(' ')}`;
  }
}
