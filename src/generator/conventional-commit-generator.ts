import { Generator } from './generator';
import { ParsedCommit } from '../types/commit';
import { GeneratorConfig, defaultGeneratorConfig } from '../types/generator-config';
import { Commit } from '../git/types';

/**
 * Parses a conventional commit message into type, scope, and subject.
 * Format: type(scope): subject or type: subject
 *
 * @param message - The commit message to parse
 * @returns Parsed commit fields or null if not a conventional commit
 */
function parseConventionalCommit(
  message: string
): { type: string; scope?: string; subject: string } | null {
  // Match: type(scope): subject or type: subject
  const match = message.match(/^(\w+)(?:\(([^)]+)\))?\s*:\s*(.+)$/);
  if (!match) {
    return null;
  }

  const [, type, scope, subject] = match;
  return {
    type: type.toLowerCase(),
    scope: scope || undefined,
    subject: subject.trim(),
  };
}

/**
 * Converts a ParsedCommit to a Markdown list item.
 * Format: "- subject (hash by author)"
 *
 * When `maxSubjectLength` is set and the subject exceeds it, the subject is
 * truncated to that length and an ellipsis (`…`) is appended to mark it.
 *
 * @param commit - The commit to format
 * @param maxSubjectLength - Optional max subject length before truncation
 * @returns A Markdown list item string
 */
function formatCommitAsListItem(
  commit: ParsedCommit,
  maxSubjectLength?: number
): string {
  const shortHash = commit.sha.substring(0, 7);
  let subject = commit.subject;
  if (maxSubjectLength !== undefined && subject.length > maxSubjectLength) {
    subject = `${subject.slice(0, maxSubjectLength)}…`;
  }
  return `- ${subject} (${shortHash} by ${commit.author})`;
}

/**
 * ConventionalCommitGenerator implements the Generator interface.
 * Groups commits by conventional commit type and formats them as Markdown.
 *
 * Pure function: no side effects, deterministic output.
 */
export class ConventionalCommitGenerator implements Generator {
  /**
   * Parses a conventional commit message string into type, scope, and subject.
   * For backward compatibility with existing code.
   *
   * @param message - The commit message to parse
   * @returns Parsed commit fields or null if not a conventional commit
   */
  parse(message: string): { type: string; scope?: string; subject: string } | null {
    return parseConventionalCommit(message);
  }

  /**
   * Parses a Commit object from GitAdapter into a ParsedCommit.
   * Extracts type, scope, breaking, subject, and body from the commit message.
   *
   * @param commit - The Commit object from GitAdapter
   * @returns A ParsedCommit with all fields extracted from the commit
   */
  parseCommit(commit: Commit): ParsedCommit {
    const parsed = parseConventionalCommit(commit.message);

    if (parsed) {
      return {
        sha: commit.sha,
        author: commit.author,
        date: commit.date,
        message: commit.message,
        type: parsed.type,
        scope: parsed.scope,
        subject: parsed.subject,
        breaking: false, // TODO: detect breaking changes from commit body
        body: undefined, // TODO: extract body from commit message
      };
    }

    // Non-conventional commit
    return {
      sha: commit.sha,
      author: commit.author,
      date: commit.date,
      message: commit.message,
      type: 'other',
      subject: commit.message,
      breaking: false,
      body: undefined,
    };
  }

  /**
   * Generates a Markdown changelog from commits grouped by conventional commit type.
   *
   * @param commits - Array of commits to process
   * @param config - Generator configuration (filtering, labels, etc.)
   * @returns Markdown-formatted changelog string
   */
  generate(commits: ParsedCommit[], config: GeneratorConfig): string {
    const mergedConfig = { ...defaultGeneratorConfig, ...config };
    const ignoredTypes = new Set(mergedConfig.ignoredTypes || []);
    const typeLabels = mergedConfig.typeLabels || defaultGeneratorConfig.typeLabels || {};

    // Group commits by type
    const grouped = new Map<string, ParsedCommit[]>();
    const nonConventional: ParsedCommit[] = [];

    for (const commit of commits) {
      const parsed = parseConventionalCommit(commit.message);

      if (parsed) {
        const { type } = parsed;
        if (!grouped.has(type)) {
          grouped.set(type, []);
        }
        grouped.get(type)!.push(commit);
      } else {
        nonConventional.push(commit);
      }
    }

    // Build Markdown output
    const sections: string[] = [];

    // Sort types for consistent output (alphabetically, but with common types first)
    const typeOrder = ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore'];
    const sortedTypes = Array.from(grouped.keys()).sort((a, b) => {
      const aIndex = typeOrder.indexOf(a);
      const bIndex = typeOrder.indexOf(b);
      if (aIndex === -1 && bIndex === -1) {
        return a.localeCompare(b);
      }
      if (aIndex === -1) return 1;
      if (bIndex === -1) return -1;
      return aIndex - bIndex;
    });

    // Add sections for each type (excluding ignored types)
    for (const type of sortedTypes) {
      if (ignoredTypes.has(type)) {
        continue;
      }

      const typeCommits = grouped.get(type)!;
      const label = typeLabels[type] || this.capitalizeType(type);

      sections.push(`## ${label}\n`);
      for (const commit of typeCommits) {
        sections.push(formatCommitAsListItem(commit, mergedConfig.maxSubjectLength));
      }
      sections.push('');
    }

    // Add non-conventional commits if configured
    if (mergedConfig.includeNonConventional && nonConventional.length > 0) {
      sections.push('## Other\n');
      for (const commit of nonConventional) {
        sections.push(formatCommitAsListItem(commit, mergedConfig.maxSubjectLength));
      }
      sections.push('');
    }

    return sections.join('\n').trim();
  }

  /**
   * Capitalizes a commit type for display.
   * e.g., 'feat' -> 'Feat', 'refactor' -> 'Refactor'
   *
   * @param type - The commit type to capitalize
   * @returns Capitalized type string
   */
  private capitalizeType(type: string): string {
    return type.charAt(0).toUpperCase() + type.slice(1);
  }
}
