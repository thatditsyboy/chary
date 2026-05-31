/**
 * Commit types that are excluded from changelog output by default.
 */
export const DEFAULT_IGNORED_TYPES: readonly string[] = ['chore', 'ci'];

/**
 * Whether non-conforming commits are grouped under an "Other" section by
 * default.
 */
export const DEFAULT_INCLUDE_OTHER_SECTION = true;

/**
 * Configuration controlling changelog generation behaviour.
 *
 * This intentionally only describes the fields relevant to the generation
 * engine. The wider application config may extend or compose this shape.
 */
export interface Config {
  /**
   * Conventional-commit types to exclude from the generated changelog
   * (e.g. ['chore', 'ci']). Defaults to {@link DEFAULT_IGNORED_TYPES}.
   */
  ignoredTypes?: string[];

  /**
   * When true, commits that do not follow the conventional-commit format (or
   * whose type has no mapped section) are grouped under an "Other" heading.
   * When false, such commits are omitted entirely.
   * Defaults to {@link DEFAULT_INCLUDE_OTHER_SECTION}.
   */
  includeOtherSection?: boolean;
}
