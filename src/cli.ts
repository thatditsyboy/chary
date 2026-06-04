import { Command } from 'commander';
import { loadConfig } from './config';
import { injectEntry } from './injector';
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

program.parse(process.argv);
