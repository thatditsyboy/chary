import { ParsedCommit } from '../types/commit';
import { GeneratorConfig } from '../types/generator-config';
/**
 * Generator interface for transforming structured commit data into human-readable output.
 * Implementations should be pure functions with no side effects.
 */
export interface Generator {
    /**
     * Generates changelog output from a list of commits.
     *
     * @param commits - Array of parsed commits to include in the changelog
     * @param config - Configuration controlling output format and filtering
     * @returns A string containing the formatted changelog (typically Markdown)
     */
    generate(commits: ParsedCommit[], config: GeneratorConfig): string;
}
