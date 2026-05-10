import { Command } from 'commander';
import { loadConfig } from './config';
import { version } from '../package.json';

const program = new Command();

program
  .name('chary')
  .description('Chary CLI tool')
  .version(version, '-v, --version', 'output the current version')
  .helpOption('-h, --help', 'display help for command');

program.action(async () => {
  const config = await loadConfig();
  // For demonstration, print loaded config
  console.log('Loaded config:', config);
});

program.parse(process.argv);
