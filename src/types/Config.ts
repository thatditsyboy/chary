/**
 * Configuration for the changelog generation engine.
 *
 * All fields are optional so existing consumers that pass an empty object (or
 * omit config entirely) continue to work using the documented defaults.
 */
export interface Config {
  /**
   * Conventional-commit types to exclude from the generated changelog.
   * Matching is case-insensitive. Defaults to {@link DEFAULT_IGNORED_TYPES}.
   */
  ignoredTypes?: string[];
  /**
   * Whether commits that do not conform to the conventional-commit format
   * (and known typed commits without a dedicated section) should be grouped
   * under an "Other" section. Defaults to {@link DEFAULT_INCLUDE_OTHER_SECTION}.
   */
  includeOtherSection?: boolean;
}

/**
 * Conventional-commit types ignored by default. Maintenance-style commits are
 * typically irrelevant to end users reading a changelog.
 */
export const DEFAULT_IGNORED_TYPES: readonly string[] = ['chore', 'ci'];

/**
 * By default, non-conforming commits are surfaced under an "Other" section so
 * nothing is silently dropped.
 */
export const DEFAULT_INCLUDE_OTHER_SECTION = true;
