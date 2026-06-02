/**
 * Configuration controlling changelog generation behavior.
 *
 * All fields are optional so that callers can pass an empty object and rely on
 * sensible defaults. This keeps the schema backward compatible.
 */
export interface Config {
  /**
   * Conventional-commit types to exclude from the changelog entirely
   * (case-insensitive), e.g. `['chore', 'ci']`.
   */
  ignoredTypes?: string[];

  /**
   * Whether commits that do not match the conventional-commit format should be
   * grouped under an 'Other' section. When false, such commits are omitted.
   */
  includeOtherSection?: boolean;
}

/** Default set of conventional-commit types that are ignored. */
export const DEFAULT_IGNORED_TYPES: readonly string[] = ['chore', 'ci'];

/** Default behavior for routing non-conforming commits to an 'Other' section. */
export const DEFAULT_INCLUDE_OTHER_SECTION = true;
