import { Commit } from '../types/Commit';
import { Config } from '../types/Config';

/**
 * A changelog generator. Implementations must be pure and side-effect free so
 * that alternative strategies (e.g. an LLM-based generator) can be swapped in
 * without changing call sites.
 */
export interface Generator {
  /**
   * Generate a changelog string from the supplied commits and configuration.
   *
   * @param commits The commits to include in the changelog.
   * @param config  The generation configuration.
   * @returns A rendered changelog (e.g. Markdown). May be an empty string when
   *          there is nothing to render.
   */
  generate(commits: Commit[], config: Config): string;
}
