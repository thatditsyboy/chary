export interface Config {
  changelogPath: string;
  defaultBaseBranch: string;
}

export const defaultConfig: Config = {
  changelogPath: 'CHANGELOG.md',
  defaultBaseBranch: 'main',
};
