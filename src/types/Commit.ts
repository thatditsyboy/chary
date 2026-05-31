/**
 * A structured representation of a single Git commit, as produced by the
 * commit-extraction stage of Chary.
 */
export interface Commit {
  /** The full or abbreviated commit hash. */
  hash: string;
  /** The first line of the commit message (the subject). */
  subject: string;
  /** The remaining commit message body, if any. */
  body?: string;
  /** Optional author name. */
  author?: string;
  /** Optional ISO-8601 commit date. */
  date?: string;
}
