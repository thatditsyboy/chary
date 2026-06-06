/**
 * Represents a parsed conventional commit with structured fields.
 * Extends the basic git commit information with conventional commit metadata.
 */
export interface ParsedCommit {
    hash: string;
    author: string;
    date: string;
    message: string;
    type: string;
    scope?: string;
    subject: string;
    body?: string;
}
