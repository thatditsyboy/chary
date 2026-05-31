import { Commit } from '../types/Commit';
import { Config } from '../types/Config';

/**
 * A changelog generator transforms a set of structured commits, together with
 * configuration, into a Markdown changelog string.
 *
 * The interface is intentionally minimal so alternative implementations (for
 * example an LLM-backed generator) can be added without changing consumers.
 */
export interface Generator {
  /**
   * Produce a Markdown changelog from the supplied commits and config.
   *
   * Implementations should be pure: given the same inputs they must return the
   * same output and must not mutate the inputs.
   */
  generate(commits: Commit[], config: Config): string;
}
