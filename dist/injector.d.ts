/**
 * Injects `entry` into the changelog file at `changelogPath`.
 *
 * Insertion rules:
 *  1. If the file contains <!-- chary-unreleased -->, the entry is placed
 *     on the line immediately following that marker.
 *  2. Otherwise, if the file contains an `## Unreleased` header, the entry
 *     is placed on the line immediately following that header.
 *  3. If neither marker is present an error is thrown.
 *
 * The write is atomic: content is written to a sibling `.tmp` file first,
 * then renamed over the original so a mid-write failure cannot corrupt it.
 *
 * @param changelogPath - Absolute or relative path to CHANGELOG.md.
 * @param entry         - The text block to inject (no trailing newline required).
 */
export declare function injectEntry(changelogPath: string, entry: string): void;
