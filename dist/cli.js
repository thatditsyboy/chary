"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const config_1 = require("./config");
const injector_1 = require("./injector");
const package_json_1 = require("../package.json");
const program = new commander_1.Command();
program
    .name('chary')
    .description('Chary CLI tool')
    .version(package_json_1.version, '-v, --version', 'output the current version')
    .helpOption('-h, --help', 'display help for command');
// Default action: load and print config
program.action(async () => {
    const config = await (0, config_1.loadConfig)();
    console.log('Loaded config:', config);
});
// inject sub-command
program
    .command('inject')
    .description('Inject a changelog entry into CHANGELOG.md at the <!-- chary-unreleased --> marker or ## Unreleased header')
    .argument('<entry>', 'The changelog entry text to inject')
    .option('-f, --file <path>', 'Path to the changelog file', 'CHANGELOG.md')
    .action((entry, options) => {
    try {
        (0, injector_1.injectEntry)(options.file, entry);
        console.log(`Entry injected into ${options.file}`);
    }
    catch (err) {
        console.error(err.message);
        process.exit(1);
    }
});
program.parse(process.argv);
