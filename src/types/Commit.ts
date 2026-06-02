/**
 * A structured representation of a single Git commit, as produced by the
 * commit/diff extraction layer.
 */
export interface Commit {
  /** The full or abbreviated commit hash. */
  hash: string;

  /** The first line of the commit message (the subject). */
  subject: string;

  /** The remaining commit message body, if any. */
  body?: string;

  /** Author name, if available. */
  author?: string;

  /** Author date in ISO-8601 format, if available. */
  date?: string;
}
