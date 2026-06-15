# Chary

**Chary** is an automated changelog generator and commit diff registry. Built by [AnchorageLabs](https://github.com/AnchorageLabs), it enforces changelog hygiene by ensuring every Pull Request includes a documented changelog entry, eliminating manual bookkeeping and forgotten updates.

## Features
- **Automated Generation:** Generates comprehensive changelogs based on merged PRs.
- **PR Enforcement:** Fails CI if a Pull Request does not contain a valid changelog entry.
- **Commit Diff Registry:** Keeps a structured registry of changes mapped to their respective commits/PRs.

## Installation

*(Coming soon...)*

## Usage

*(Coming soon...)*

## GitHub Action: Changelog Check

Chary provides a reusable GitHub Action that enforces changelog modifications in Pull Requests. This action verifies that the changelog file has been updated before allowing a PR to merge.

### Using the Action

Add the following to your workflow file (e.g., `.github/workflows/changelog-check.yml`):

```yaml
name: Changelog Check

on:
  pull_request:
    branches:
      - main

jobs:
  changelog:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Check changelog
        uses: ./.github/actions/changelog-check
        with:
          changelog-path: CHANGELOG.md
          base-branch: main
```

### Inputs

| Input | Description | Required | Default |
|-------|-------------|----------|---------|
| `changelog-path` | Path to the changelog file to check | No | `CHANGELOG.md` |
| `base-branch` | Base branch to compare against | No | `main` |
| `token` | GitHub token for API access | No | `${{ github.token }}` |

### How It Works

The action:
1. Runs on pull request events
2. Fetches the list of files changed in the PR using the GitHub REST API
3. Checks if the configured changelog file is in the list of changed files
4. Fails with a clear error message if the changelog is missing
5. Succeeds if the changelog has been modified

### Example Error Message

If the changelog is not modified, the action will fail with:

```
✗ Changelog entry missing.

Please run 'chary gen' locally and push the updated CHANGELOG.md

Changed files in this PR:
src/cli.ts
src/config.ts
```

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
