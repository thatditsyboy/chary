import { Generator } from './generator';
import { ParsedCommit } from '../types/commit';
import { GeneratorConfig } from '../types/generator-config';
/**
 * ConventionalCommitGenerator implements the Generator interface.
 * Groups commits by conventional commit type and formats them as Markdown.
 *
 * Pure function: no side effects, deterministic output.
 */
export declare class ConventionalCommitGenerator implements Generator {
    /**
     * Generates a Markdown changelog from commits grouped by conventional commit type.
     *
     * @param commits - Array of commits to process
     * @param config - Generator configuration (filtering, labels, etc.)
     * @returns Markdown-formatted changelog string
     */
    generate(commits: ParsedCommit[], config: GeneratorConfig): string;
    /**
     * Capitalizes a commit type for display.
     * e.g., 'feat' -> 'Feat', 'refactor' -> 'Refactor'
     *
     * @param type - The commit type to capitalize
     * @returns Capitalized type string
     */
    private capitalizeType;
}
