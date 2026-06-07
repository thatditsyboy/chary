import { Command } from 'commander';
import { loadConfig } from './config';
import { injectEntry } from './injector';
import { runGen } from './services/gen-service';
import { version } from '../package.json';

const program = new Command();

program
  .name('chary')
  .description('Chary CLI tool')
  .version(version, '-v, --version', 'output the current version')
  .helpOption('-h, --help', 'display help for command');

// Default action: load and print config
program.action(async () => {
  const config = await loadConfig();
  console.log('Loaded config:', config);
});

// inject sub-command
program
  .command('inject')
  .description(
    'Inject a changelog entry into CHANGELOG.md at the <!-- chary-unreleased --> marker or ## Unreleased header'
  )
  .argument('<entry>', 'The changelog entry text to inject')
  .option(
    '-f, --file <path>',
    'Path to the changelog file',
    'CHANGELOG.md'
  )
  .action((entry: string, options: { file: string }) => {
    try {
      injectEntry(options.file, entry);
      console.log(`Entry injected into ${options.file}`);
    } catch (err) {
      console.error((err as Error).message);
      process.exit(1);
    }
  });

// gen sub-command
program
  .command('gen')
  .description('Generate and inject changelog entries from commits')
  .option(
    '--base <branch>',
    'Base branch to compare against',
    'main'
  )
  .option(
    '--file <path>',
    'Path to the changelog file',
    'CHANGELOG.md'
  )
  .action(async (options: { base: string; file: string }) => {
    try {
      const result = await runGen({
        baseBranch: options.base,
        changelogPath: options.file,
      });
      console.log(result.message);
      process.exit(0);
    } catch (err) {
      console.error((err as Error).message);
      process.exit(1);
    }
  });

program.parse(process.argv);
