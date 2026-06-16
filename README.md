# Chary

**Chary** is an automated changelog generator and commit diff registry. Built by [AnchorageLabs](https://github.com/AnchorageLabs), it enforces changelog hygiene by ensuring every Pull Request includes a documented changelog entry, eliminating manual bookkeeping and forgotten updates.

## Features
- **Automated Generation:** Generates comprehensive changelogs based on merged PRs.
- **PR Enforcement:** Fails CI if a Pull Request does not contain a valid changelog entry.
- **Commit Diff Registry:** Keeps a structured registry of changes mapped to their respective commits/PRs.

## Installation

*(Coming soon...)*

## Usage

### GitHub Action: Changelog Check

Chary provides a reusable GitHub Action that enforces changelog modifications in Pull Requests. This action verifies that the changelog file has been updated before allowing a PR to merge.

#### Basic Usage

Add the following to your workflow file (e.g., `.github/workflows/changelog-check.yml`):

```yaml
name: Changelog Check

on:
  pull_request:
    branches:
      - main

jobs:
  changelog-check:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Check changelog
        uses: ./.github/actions/changelog-check
        with:
          changelog-path: 'CHANGELOG.md'
          base-branch: 'main'
```

#### Inputs

| Input | Description | Default | Required |
|-------|-------------|---------|----------|
| `changelog-path` | Path to the changelog file (relative to repository root) | `CHANGELOG.md` | No |
| `base-branch` | Base branch to compare against (for determining PR base) | `main` | No |

#### Outputs

| Output | Description |
|--------|-------------|
| `changelog-modified` | Boolean indicating if the changelog was modified (`true` or `false`) |

#### Custom Changelog Path

If your changelog is located at a different path, specify it in the action inputs:

```yaml
- name: Check changelog
  uses: ./.github/actions/changelog-check
  with:
    changelog-path: 'docs/HISTORY.md'
    base-branch: 'main'
```

#### How It Works

1. The action checks out your repository with full git history
2. It compares the current branch against the base branch (default: `main`)
3. It verifies that the configured changelog file is in the list of changed files
4. If the changelog is modified, the action passes
5. If the changelog is not modified, the action fails with a clear error message instructing developers to run `chary gen` and push the updated changelog

#### Error Message

When the changelog is not modified, developers will see:

```
✗ Changelog entry missing. Please run `chary gen` locally and push the updated CHANGELOG.md
```

This guides developers to use the Chary CLI tool to generate the changelog entry before pushing their changes.

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
<!-- orchestrator e2e probe 2026-06-12 -->
