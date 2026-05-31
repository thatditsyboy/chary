/**
 * Represents a single Git commit extracted from the repository history.
 */
export interface Commit {
  /** Full commit hash. */
  hash: string;
  /** Commit subject line (first line of the message). */
  subject: string;
  /** Optional full commit body (everything after the subject). */
  body?: string;
  /** Optional author name. */
  author?: string;
  /** Optional author/commit date in ISO format. */
  date?: string;
}
