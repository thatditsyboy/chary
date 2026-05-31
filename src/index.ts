#!/usr/bin/env node
import { Command } from 'commander';
import { loadConfig } from './config/loader';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const pkg = require('../package.json') as { version: string; description: string };

const program = new Command();

program
  .name('chary')
  .description(pkg.description)
  .version(pkg.version, '-v, --version', 'Output the current version');

// Default action: load and display the resolved configuration.
// This serves as a placeholder until real sub-commands are added.
program
  .action(async () => {
    try {
      const config = await loadConfig(process.cwd());
      console.log('Resolved configuration:');
      console.log(JSON.stringify(config, null, 2));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`Error loading configuration: ${message}`);
      process.exit(1);
    }
  });

program.parseAsync(process.argv).catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`Unexpected error: ${message}`);
  process.exit(1);
});

// Public API exports for the changelog generation engine.
export { Generator } from './generator/Generator';
export { ConventionalCommitGenerator } from './generator/ConventionalCommitGenerator';
export {
  parseConventionalCommit,
  ParsedConventionalCommit,
} from './generator/conventionalCommitParser';
export { Commit } from './types/Commit';
export {
  Config,
  DEFAULT_IGNORED_TYPES,
  DEFAULT_INCLUDE_OTHER_SECTION,
} from './types/Config';
