/**
 * The result of parsing a commit message against the Conventional Commits
 * specification.
 */
export interface ParsedConventionalCommit {
  /**
   * The conventional commit type (e.g. `feat`, `fix`), lower-cased. Undefined
   * when the subject does not conform to the conventional commit format.
   */
  type?: string;
  /** Optional scope captured from the `type(scope):` prefix. */
  scope?: string;
  /** The human-readable description (subject without the type/scope prefix). */
  description: string;
  /** Whether this commit introduces a breaking change. */
  breaking: boolean;
}

/**
 * Matches a conventional commit header of the form:
 *
 *   type(scope)!: description
 *
 * where `(scope)` and `!` are optional.
 */
const HEADER_PATTERN =
  /^([a-zA-Z]+)(?:\(([^)]+)\))?(!)?:\s*(.*)$/;

const BREAKING_BODY_PATTERN = /^BREAKING[ -]CHANGE[s]?:/m;

/**
 * Parse a commit subject (and optional body) into its conventional-commit
 * components.
 *
 * This function is pure and performs no IO. Non-conforming subjects yield a
 * result with an undefined `type` and the original subject as `description`.
 */
export function parseConventionalCommit(
  subject: string,
  body?: string,
): ParsedConventionalCommit {
  const safeSubject = (subject ?? '').trim();
  const match = HEADER_PATTERN.exec(safeSubject);

  const bodyBreaking = body ? BREAKING_BODY_PATTERN.test(body) : false;

  if (!match) {
    return {
      type: undefined,
      scope: undefined,
      description: safeSubject,
      breaking: bodyBreaking,
    };
  }

  const [, rawType, rawScope, bang, rawDescription] = match;

  return {
    type: rawType.toLowerCase(),
    scope: rawScope ? rawScope.trim() : undefined,
    description: (rawDescription ?? '').trim(),
    breaking: Boolean(bang) || bodyBreaking,
  };
}
