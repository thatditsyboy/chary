import { Command } from 'commander';
import { loadConfig } from './config';
import { injectEntry } from './injector';
import { runGen } from './services/gen-service';
import { version } from '../package.json';
import { success, error, info, step } from './utils/colors';
import { probe } from './salvage_probe';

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
  console.log('probe:', probe);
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

export async function handleGenCommand(options: {
  base: string;
  file: string;
}): Promise<void> {
  try {
    console.log(step('⚙️  Generating changelog...'));

    const result = await runGen({
      baseBranch: options.base,
      changelogPath: options.file,
    });

    if (result.status === 'no-changes') {
      console.log(info('ℹ️  No changes found'));
      process.exit(0);
    }

    console.log(success('✓ Changelog generated successfully'));
    console.log(info(`  Entry written to ${options.file}`));
    process.exit(0);
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);

    if (errorMessage.includes('No injection point found')) {
      console.error(
        error('✗ Missing marker in CHANGELOG.md')
      );
      console.error(
        error(
          '  Add <!-- chary-unreleased --> or ## Unreleased header to your CHANGELOG.md'
        )
      );
    } else {
      console.error(error(`✗ ${errorMessage}`));
    }

    process.exit(1);
  }
}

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
  .action(handleGenCommand);

program.parse(process.argv);
