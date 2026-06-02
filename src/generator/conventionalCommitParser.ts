/**
 * The structured result of parsing a commit subject (and optionally body)
 * against the conventional-commit specification.
 */
export interface ParsedConventionalCommit {
  /** The lowercased conventional type (e.g. 'feat'), or undefined if none. */
  type?: string;

  /** The optional scope (without parentheses), if present. */
  scope?: string;

  /** The commit description (subject without the type/scope prefix). */
  description: string;

  /** Whether the commit denotes a breaking change. */
  breaking: boolean;
}

/**
 * Matches a conventional commit subject:
 *   type(scope)!: description
 * where scope and the breaking-change `!` are optional.
 */
const CONVENTIONAL_SUBJECT_RE =
  /^(\w+)(?:\(([^)]+)\))?(!)?:\s*(.+)$/;

/** Detects a `BREAKING CHANGE:` / `BREAKING-CHANGE:` footer in the body. */
const BREAKING_BODY_RE = /^BREAKING[ -]CHANGE:/im;

/**
 * Parse a commit subject (and optional body) into its conventional-commit
 * components. Non-conforming subjects yield an entry with no `type` and the
 * original subject as the description.
 */
export function parseConventionalCommit(
  subject: string,
  body?: string,
): ParsedConventionalCommit {
  const trimmedSubject = (subject ?? '').trim();
  const match = CONVENTIONAL_SUBJECT_RE.exec(trimmedSubject);

  const bodyBreaking = body ? BREAKING_BODY_RE.test(body) : false;

  if (!match) {
    return {
      description: trimmedSubject,
      breaking: bodyBreaking,
    };
  }

  const [, type, scope, bang, description] = match;

  return {
    type: type.toLowerCase(),
    scope: scope ? scope.trim() : undefined,
    description: description.trim(),
    breaking: Boolean(bang) || bodyBreaking,
  };
}
