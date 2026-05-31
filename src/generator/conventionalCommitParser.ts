/**
 * The result of parsing a commit subject as a conventional commit.
 */
export interface ParsedConventionalCommit {
  /** Conventional-commit type (e.g. 'feat', 'fix'). Null when non-conforming. */
  type: string | null;
  /** Optional scope captured from `type(scope):`. */
  scope: string | null;
  /** True when the commit declares a breaking change. */
  breaking: boolean;
  /** The human-readable description (without the `type(scope):` prefix). */
  description: string;
}

/**
 * Matches conventional commit subjects of the form:
 *   type(scope)!: description
 * where `(scope)` and `!` are optional.
 */
const CONVENTIONAL_COMMIT_REGEX =
  /^(?<type>[a-zA-Z]+)(?:\((?<scope>[^)]+)\))?(?<breaking>!)?:\s*(?<description>.+)$/;

/**
 * Parse a commit subject line into its conventional-commit parts.
 *
 * Non-conforming subjects return `type: null` with the original (trimmed)
 * text preserved as the description so callers can route them to an "Other"
 * section.
 *
 * @param subject The commit subject (first line of the message).
 * @param body Optional commit body, scanned for a `BREAKING CHANGE` footer.
 */
export function parseConventionalCommit(
  subject: string,
  body?: string,
): ParsedConventionalCommit {
  const trimmed = (subject ?? '').trim();
  const match = CONVENTIONAL_COMMIT_REGEX.exec(trimmed);

  const bodyBreaking = /(^|\n)BREAKING[ -]CHANGE:/i.test(body ?? '');

  if (!match || !match.groups) {
    return {
      type: null,
      scope: null,
      breaking: bodyBreaking,
      description: trimmed,
    };
  }

  const { type, scope, breaking, description } = match.groups;

  return {
    type: type.toLowerCase(),
    scope: scope ?? null,
    breaking: Boolean(breaking) || bodyBreaking,
    description: (description ?? '').trim(),
  };
}
