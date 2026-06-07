import { loadConfig } from '../config';
import { getCommits } from '../git';
import { ConventionalCommitGenerator } from '../generator/conventional-commit-generator';
import { injectEntry } from '../injector';
import { ParsedCommit } from '../types/commit';
import { GeneratorConfig } from '../types/generator-config';

/**
 * Options for the runGen function.
 */
export interface RunGenOptions {
  baseBranch?: string;
  changelogPath?: string;
}

/**
 * Result of running the gen orchestration service.
 */
export interface RunGenResult {
  status: 'updated' | 'no-changes';
  entry: string;
  message: string;
}

/**
 * Typed error for gen service failures.
 */
export class GenServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GenServiceError';
  }
}

/**
 * Orchestrates the full changelog generation flow end-to-end.
 *
 * This service coordinates:
 * 1. Loading configuration (defaults: baseBranch='main', changelogPath='CHANGELOG.md')
 * 2. Fetching commits from git
 * 3. Parsing commits into structured format
 * 4. Generating changelog entry using ConventionalCommitGenerator
 * 5. Injecting the entry into the changelog file
 *
 * If there are no commits, returns { status: 'no-changes', ... } without writing.
 * Throws typed errors on failure (no console output or process.exit).
 *
 * @param opts - Options including baseBranch and changelogPath
 * @returns Promise resolving to { status, entry, message }
 * @throws GenServiceError on config load, git fetch, generation, or injection failures
 */
export async function runGen(opts: RunGenOptions = {}): Promise<RunGenResult> {
  try {
    // Load configuration
    const config = await loadConfig();

    // Apply defaults: use option if provided, then config value if non-empty, then hardcoded default
    const baseBranch =
      opts.baseBranch || config.defaultBaseBranch || 'main';
    const changelogPath =
      opts.changelogPath || config.changelogPath || 'CHANGELOG.md';

    // Fetch commits from git
    const commits = await getCommits(baseBranch);

    // Handle no-commits case
    if (commits.length === 0) {
      return {
        status: 'no-changes',
        entry: '',
        message: 'No commits found',
      };
    }

    // Parse commits into ParsedCommit format
    const generator = new ConventionalCommitGenerator();
    const parsedCommits: ParsedCommit[] = commits.map((commit) =>
      generator.parseCommit(commit)
    );

    // Generate changelog entry using default generator config
    const generatorConfig: GeneratorConfig = {};
    const entry = generator.generate(parsedCommits, generatorConfig);

    // If generation produced empty output, treat as no-changes
    if (!entry || entry.trim().length === 0) {
      return {
        status: 'no-changes',
        entry: '',
        message: 'No changelog entries generated',
      };
    }

    // Inject entry into changelog
    injectEntry(changelogPath, entry);

    return {
      status: 'updated',
      entry,
      message: `Changelog updated at ${changelogPath}`,
    };
  } catch (error) {
    // Re-throw as GenServiceError if not already one
    if (error instanceof GenServiceError) {
      throw error;
    }

    // Wrap other errors
    const message = error instanceof Error ? error.message : String(error);
    throw new GenServiceError(`Failed to generate changelog: ${message}`);
  }
}
