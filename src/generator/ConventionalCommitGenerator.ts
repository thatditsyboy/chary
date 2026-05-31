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

/** Synthetic type key used to bucket non-conforming commits. */
const OTHER_KEY = 'other';

/**
 * Maps conventional-commit types to human-readable section headings, in the
 * order they should appear in the changelog.
 */
const SECTION_ORDER: Array<{ key: string; heading: string }> = [
  { key: 'feat', heading: 'Features' },
  { key: 'fix', heading: 'Bug Fixes' },
  { key: 'perf', heading: 'Performance Improvements' },
  { key: 'refactor', heading: 'Refactors' },
  { key: 'docs', heading: 'Documentation' },
  { key: 'style', heading: 'Styles' },
  { key: 'test', heading: 'Tests' },
  { key: 'build', heading: 'Build System' },
  { key: 'revert', heading: 'Reverts' },
  { key: OTHER_KEY, heading: 'Other' },
];

const HEADING_BY_KEY = new Map<string, string>(
  SECTION_ORDER.map((s) => [s.key, s.heading]),
);

interface RenderableEntry extends ParsedConventionalCommit {
  commit: Commit;
}

/**
 * A {@link Generator} that groups conventional commits by type and renders a
 * Markdown changelog.
 */
export class ConventionalCommitGenerator implements Generator {
  public generate(commits: Commit[], config: Config = {}): string {
    const ignoredTypes = new Set(
      (config.ignoredTypes ?? [...DEFAULT_IGNORED_TYPES]).map((t) =>
        t.toLowerCase(),
      ),
    );
    const includeOther =
      config.includeOtherSection ?? DEFAULT_INCLUDE_OTHER_SECTION;

    const groups = new Map<string, RenderableEntry[]>();
    const breakingChanges: RenderableEntry[] = [];

    for (const commit of commits ?? []) {
      const parsed = parseConventionalCommit(commit.subject, commit.body);
      const entry: RenderableEntry = { ...parsed, commit };

      // Skip ignored conventional types entirely.
      if (parsed.type && ignoredTypes.has(parsed.type)) {
        continue;
      }

      const groupKey =
        parsed.type && HEADING_BY_KEY.has(parsed.type) ? parsed.type : OTHER_KEY;

      if (groupKey === OTHER_KEY && !includeOther) {
        continue;
      }

      if (parsed.breaking) {
        breakingChanges.push(entry);
      }

      const bucket = groups.get(groupKey);
      if (bucket) {
        bucket.push(entry);
      } else {
        groups.set(groupKey, [entry]);
      }
    }

    const sections: string[] = [];

    if (breakingChanges.length > 0) {
      sections.push(this.renderSection('BREAKING CHANGES', breakingChanges));
    }

    for (const { key, heading } of SECTION_ORDER) {
      const entries = groups.get(key);
      if (entries && entries.length > 0) {
        sections.push(this.renderSection(heading, entries));
      }
    }

    return sections.join('\n\n').trim();
  }

  private renderSection(heading: string, entries: RenderableEntry[]): string {
    const lines = [`### ${heading}`, ''];
    for (const entry of entries) {
      lines.push(`- ${this.renderEntry(entry)}`);
    }
    return lines.join('\n');
  }

  private renderEntry(entry: RenderableEntry): string {
    const scopePrefix = entry.scope ? `**${entry.scope}:** ` : '';
    const description = entry.description || entry.commit.subject.trim();
    return `${scopePrefix}${description}`;
  }
}
