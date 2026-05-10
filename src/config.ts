import fs from 'fs';
import path from 'path';
import { Config, defaultConfig } from './types/config';

const CONFIG_JSON = '.charyrc.json';
const CONFIG_TS = 'chary.config.ts';

export async function loadConfig(): Promise<Config> {
  const cwd = process.cwd();
  const jsonPath = path.join(cwd, CONFIG_JSON);
  const tsPath = path.join(cwd, CONFIG_TS);

  if (fs.existsSync(jsonPath)) {
    try {
      const raw = fs.readFileSync(jsonPath, 'utf-8');
      const parsed = JSON.parse(raw);
      return { ...defaultConfig, ...parsed };
    } catch (e) {
      console.error(`Failed to parse ${CONFIG_JSON}:`, e);
      return defaultConfig;
    }
  }

  if (fs.existsSync(tsPath)) {
    try {
      // Dynamic import for TypeScript config
      const imported = await import(tsPath);
      const config = imported.default || imported.config || imported;
      return { ...defaultConfig, ...config };
    } catch (e) {
      console.error(`Failed to import ${CONFIG_TS}:`, e);
      return defaultConfig;
    }
  }

  return defaultConfig;
}
