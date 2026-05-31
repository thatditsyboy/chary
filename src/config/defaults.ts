import { CharyConfig } from './schema';

/**
 * DEFAULT_CONFIG provides fallback values for all CharyConfig fields.
 * These are used when no configuration file is found or when a field
 * is omitted from the user's configuration file.
 */
export const DEFAULT_CONFIG: CharyConfig = {
  changelogFile: 'CHANGELOG.md',
  baseBranch: 'main',
  tagPrefix: 'v',
  commitTypes: ['feat', 'fix', 'perf', 'revert'],
  includeBreakingChanges: true,
};
