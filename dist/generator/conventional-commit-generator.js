"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConventionalCommitGenerator = void 0;
const generator_config_1 = require("../types/generator-config");
/**
 * Parses a conventional commit message into type, scope, and subject.
 * Format: type(scope): subject or type: subject
 *
 * @param message - The commit message to parse
 * @returns Parsed commit fields or null if not a conventional commit
 */
function parseConventionalCommit(message) {
    // Match: type(scope): subject or type: subject
    const match = message.match(/^(\w+)(?:\(([^)]+)\))?\s*:\s*(.+)$/);
    if (!match) {
        return null;
    }
    const [, type, scope, subject] = match;
    return {
        type: type.toLowerCase(),
        scope: scope || undefined,
        subject: subject.trim(),
    };
}
/**
 * Converts a ParsedCommit to a Markdown list item.
 * Format: "- subject (hash by author)"
 *
 * @param commit - The commit to format
 * @returns A Markdown list item string
 */
function formatCommitAsListItem(commit) {
    const shortHash = commit.hash.substring(0, 7);
    return `- ${commit.subject} (${shortHash} by ${commit.author})`;
}
/**
 * ConventionalCommitGenerator implements the Generator interface.
 * Groups commits by conventional commit type and formats them as Markdown.
 *
 * Pure function: no side effects, deterministic output.
 */
class ConventionalCommitGenerator {
    /**
     * Generates a Markdown changelog from commits grouped by conventional commit type.
     *
     * @param commits - Array of commits to process
     * @param config - Generator configuration (filtering, labels, etc.)
     * @returns Markdown-formatted changelog string
     */
    generate(commits, config) {
        const mergedConfig = { ...generator_config_1.defaultGeneratorConfig, ...config };
        const ignoredTypes = new Set(mergedConfig.ignoredTypes || []);
        const typeLabels = mergedConfig.typeLabels || generator_config_1.defaultGeneratorConfig.typeLabels || {};
        // Group commits by type
        const grouped = new Map();
        const nonConventional = [];
        for (const commit of commits) {
            const parsed = parseConventionalCommit(commit.message);
            if (parsed) {
                const { type } = parsed;
                if (!grouped.has(type)) {
                    grouped.set(type, []);
                }
                grouped.get(type).push(commit);
            }
            else {
                nonConventional.push(commit);
            }
        }
        // Build Markdown output
        const sections = [];
        // Sort types for consistent output (alphabetically, but with common types first)
        const typeOrder = ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore'];
        const sortedTypes = Array.from(grouped.keys()).sort((a, b) => {
            const aIndex = typeOrder.indexOf(a);
            const bIndex = typeOrder.indexOf(b);
            if (aIndex === -1 && bIndex === -1) {
                return a.localeCompare(b);
            }
            if (aIndex === -1)
                return 1;
            if (bIndex === -1)
                return -1;
            return aIndex - bIndex;
        });
        // Add sections for each type (excluding ignored types)
        for (const type of sortedTypes) {
            if (ignoredTypes.has(type)) {
                continue;
            }
            const typeCommits = grouped.get(type);
            const label = typeLabels[type] || this.capitalizeType(type);
            sections.push(`## ${label}\n`);
            for (const commit of typeCommits) {
                sections.push(formatCommitAsListItem(commit));
            }
            sections.push('');
        }
        // Add non-conventional commits if configured
        if (mergedConfig.includeNonConventional && nonConventional.length > 0) {
            sections.push('## Other\n');
            for (const commit of nonConventional) {
                sections.push(formatCommitAsListItem(commit));
            }
            sections.push('');
        }
        return sections.join('\n').trim();
    }
    /**
     * Capitalizes a commit type for display.
     * e.g., 'feat' -> 'Feat', 'refactor' -> 'Refactor'
     *
     * @param type - The commit type to capitalize
     * @returns Capitalized type string
     */
    capitalizeType(type) {
        return type.charAt(0).toUpperCase() + type.slice(1);
    }
}
exports.ConventionalCommitGenerator = ConventionalCommitGenerator;
