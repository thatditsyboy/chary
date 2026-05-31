/**
 * Configuration that controls how the changelog is generated.
 *
 * All fields are optional so that generators can apply sensible defaults.
 */
export interface Config {
  /**
   * Conventional-commit types that should be excluded from the changelog
   * entirely. Comparison is case-insensitive.
   *
   * Defaults to {@link DEFAULT_IGNORED_TYPES} when not provided.
   */
  ignoredTypes?: string[];

  /**
   * Whether non-conforming commits (those that do not match the conventional
   * commit format, or whose type has no dedicated section) should be collected
   * under an "Other" section. When false, such commits are omitted.
   *
   * Defaults to {@link DEFAULT_INCLUDE_OTHER_SECTION} when not provided.
   */
  includeOtherSection?: boolean;
}

/** Conventional-commit types ignored by default. */
export const DEFAULT_IGNORED_TYPES: readonly string[] = ['chore', 'ci'];

/** Whether the "Other" section is included by default. */
export const DEFAULT_INCLUDE_OTHER_SECTION = true;
