/**
 * Configuration for the changelog generation engine.
 */
export interface Config {
  /**
   * Conventional commit types that should be excluded from the changelog.
   * Defaults to ['chore', 'ci'] when constructing a changelog if not provided.
   */
  ignoredTypes?: string[];

  /**
   * Whether non-conventional commits should be grouped under an 'Other'
   * section. When false, non-conventional commits are omitted entirely.
   * Defaults to true.
   */
  includeOtherSection?: boolean;
}

/**
 * Default values applied when a Config field is not supplied.
 */
export const DEFAULT_IGNORED_TYPES: string[] = ['chore', 'ci'];
export const DEFAULT_INCLUDE_OTHER_SECTION = true;
