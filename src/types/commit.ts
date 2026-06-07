/**
 * Represents a parsed conventional commit with structured fields.
 * Extends the basic git commit information with conventional commit metadata.
 */
export interface ParsedCommit {
  // Git metadata
  sha: string; // The commit SHA (from Commit.sha)
  author: string;
  date: string;
  message: string;

  // Conventional commit fields
  type: string; // e.g., 'feat', 'fix', 'chore', 'docs', etc.
  scope?: string; // e.g., 'auth', 'api', optional
  subject: string; // The commit message without type/scope prefix
  breaking: boolean; // Whether this is a breaking change
  body?: string; // Full commit body if available
}
