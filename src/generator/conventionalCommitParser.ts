/**
 * Result of parsing a conventional commit subject.
 */
export interface ParsedConventionalCommit {
  /** Conventional commit type (e.g. 'feat', 'fix'), lower-cased. */
  type: string;
  /** Optional scope captured from parentheses. */
  scope?: string;
  /** Whether the commit is marked as a breaking change. */
  breaking: boolean;
  /** The human-readable description following the type/scope prefix. */
  description: string;
}

/**
 * Matches conventional commit subjects of the form:
 *   type(scope)!: description
 * where scope and the breaking-change '!' marker are optional.
 */
const CONVENTIONAL_REGEX =
  /^([a-zA-Z]+)(?:\(([^)]*)\))?(!)?:\s*(.*)$/;

/**
 * Parse a commit subject into its conventional-commit components.
 *
 * @param subject The commit subject line.
 * @returns The parsed components, or null when the subject is not a valid
 *          conventional commit.
 */
export function parseConventionalCommit(
  subject: string,
): ParsedConventionalCommit | null {
  if (!subject) {
    return null;
  }

  const match = CONVENTIONAL_REGEX.exec(subject.trim());
  if (!match) {
    return null;
  }

  const [, rawType, rawScope, bang, rawDescription] = match;
  const type = rawType.toLowerCase();
  const scope = rawScope && rawScope.trim().length > 0 ? rawScope.trim() : undefined;
  const description = (rawDescription ?? '').trim();

  if (description.length === 0) {
    return null;
  }

  // Breaking change can be signalled by '!' or 'BREAKING CHANGE' marker.
  const breaking = bang === '!' || /BREAKING CHANGE/i.test(subject);

  return {
    type,
    scope,
    breaking,
    description,
  };
}
