/**
 * CharyConfig defines the shape of the resolved configuration object
 * used throughout the Chary CLI.
 */
export interface CharyConfig {
  /** Path to the changelog file, relative to the project root. */
  changelogFile: string;

  /** The base branch used for comparison when generating changelogs. */
  baseBranch: string;

  /** Tag prefix used when creating release tags (e.g. 'v' produces 'v1.0.0'). */
  tagPrefix: string;

  /** Commit types to include in the changelog (e.g. ['feat', 'fix']). */
  commitTypes: string[];

  /** Whether to include breaking changes section in the changelog. */
  includeBreakingChanges: boolean;
}
