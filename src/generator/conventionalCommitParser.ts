/**
 * The result of parsing a commit subject (and optional body) against the
 * Conventional Commits specification.
 *
 * See https://www.conventionalcommits.org/ for the format this loosely follows.
 */
export interface ParsedConventionalCommit {
  /**
   * The lowercased conventional-commit type (e.g. `feat`, `fix`). Undefined
   * when the subject does not match the conventional-commit format.
   */
  type?: string;
  /** Optional scope captured from `type(scope): ...`. */
  scope?: string;
  /** The human-readable description (the text after the prefix). */
  description: string;
  /** Whether the commit declares a breaking change. */
  breaking: boolean;
  /** True when the subject did not match the conventional-commit format. */
  nonConventional: boolean;
}

/**
 * Matches a conventional-commit subject, e.g.:
 *   feat: add thing
 *   fix(scope): correct thing
 *   feat!: breaking thing
 *   refactor(core)!: breaking change
 *
 * Groups:
 *   1 - type
 *   2 - scope (optional, without parentheses)
 *   3 - breaking marker `!` (optional)
 *   4 - description
 */
const CONVENTIONAL_SUBJECT_RE =
  /^([a-zA-Z]+)(?:\(([^)]+)\))?(!)?:\s*(.+)$/;

/**
 * Detects a `BREAKING CHANGE:` / `BREAKING-CHANGE:` footer in the commit body.
 */
const BREAKING_BODY_RE = /(^|\n)\s*BREAKING[ -]CHANGE\s*:/i;

/**
 * Parse a commit subject (and optional body) into its conventional-commit
 * components. This is a pure function with no side effects.
 *
 * @param subject The first line of the commit message.
 * @param body Optional remainder of the commit message.
 */
export function parseConventionalCommit(
  subject: string,
  body?: string,
): ParsedConventionalCommit {
  const trimmedSubject = (subject ?? '').trim();
  const breakingInBody = !!body && BREAKING_BODY_RE.test(body);

  const match = CONVENTIONAL_SUBJECT_RE.exec(trimmedSubject);

  if (!match) {
    return {
      description: trimmedSubject,
      breaking: breakingInBody,
      nonConventional: true,
    };
  }

  const [, rawType, rawScope, bang, description] = match;

  return {
    type: rawType.toLowerCase(),
    scope: rawScope ? rawScope.trim() : undefined,
    description: description.trim(),
    breaking: !!bang || breakingInBody,
    nonConventional: false,
  };
}
