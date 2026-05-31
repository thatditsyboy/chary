import { promises as fs } from 'fs';
import * as path from 'path';
import { CharyConfig } from './schema';
import { DEFAULT_CONFIG } from './defaults';

const CONFIG_FILE_NAME = '.charyrc.json';

/**
 * loadConfig reads .charyrc.json from the given directory (defaults to
 * process.cwd()), merges it with DEFAULT_CONFIG (user values take precedence),
 * and returns the resolved CharyConfig.
 *
 * - If the config file does not exist, DEFAULT_CONFIG is returned.
 * - If the config file contains invalid JSON, a descriptive error is thrown.
 */
export async function loadConfig(cwd: string = process.cwd()): Promise<CharyConfig> {
  const configPath = path.join(cwd, CONFIG_FILE_NAME);

  let raw: string;
  try {
    raw = await fs.readFile(configPath, 'utf-8');
  } catch (err: unknown) {
    if (isNodeError(err) && err.code === 'ENOENT') {
      // Config file not found — use defaults.
      return { ...DEFAULT_CONFIG };
    }
    throw err;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(
      `Failed to parse ${configPath}: invalid JSON. ${message}`,
    );
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error(
      `Invalid configuration in ${configPath}: expected a JSON object at the top level.`,
    );
  }

  // Merge: defaults first, then user-supplied values override.
  const merged: CharyConfig = {
    ...DEFAULT_CONFIG,
    ...(parsed as Partial<CharyConfig>),
  };

  return merged;
}

function isNodeError(err: unknown): err is NodeJS.ErrnoException {
  return err instanceof Error && 'code' in err;
}
