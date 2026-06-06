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
}
/**
 * Default generator configuration.
 */
export declare const defaultGeneratorConfig: GeneratorConfig;
