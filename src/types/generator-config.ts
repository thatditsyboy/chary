/**
 * Configuration for the changelog generator.
 * Controls which commit types are included/excluded and formatting preferences.
 */
export interface GeneratorConfig {
  /**
   * Commit types to exclude from the changelog output.
   * Common values: 'chore', 'ci', 'test', 'docs', 'style'
   */
  ignoredTypes?: string[];

  /**
   * Whether to include commits that don't match conventional commit format.
   * If true, they are grouped under 'Other'. If false, they are omitted.
   * Default: true
   */
  includeNonConventional?: boolean;

  /**
   * Mapping of commit type to display name in the changelog.
   * e.g., { 'feat': 'Features', 'fix': 'Bug Fixes' }
   * If not provided, defaults are used.
   */
  typeLabels?: Record<string, string>;

  /**
   * Maximum length of a changelog entry's subject. When a subject exceeds this
   * length it is truncated and an ellipsis (`…`) is appended to mark it.
   * Set to `undefined` to disable truncation entirely.
   * Default: 72 (a common Git subject-line guideline).
   */
  maxSubjectLength?: number;
}

/**
 * Default generator configuration.
 */
export const defaultGeneratorConfig: GeneratorConfig = {
  ignoredTypes: ['chore', 'ci'],
  includeNonConventional: true,
  maxSubjectLength: 72,
  typeLabels: {
    feat: 'Features',
    fix: 'Bug Fixes',
    docs: 'Documentation',
    style: 'Styling',
    refactor: 'Refactoring',
    perf: 'Performance',
    test: 'Tests',
    build: 'Build',
    ci: 'CI/CD',
    chore: 'Chores',
  },
};
