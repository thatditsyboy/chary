/**
 * A structured representation of a single Git commit, produced by the
 * extraction layer and consumed by changelog generators.
 */
export interface Commit {
  /** Full commit hash. */
  hash: string;
  /** The commit subject line (first line of the message). */
  subject: string;
  /** Optional full commit body (everything after the subject). */
  body?: string;
  /** Optional author name. */
  author?: string;
  /** Optional author email. */
  email?: string;
  /** Optional ISO date string for the commit. */
  date?: string;
}
