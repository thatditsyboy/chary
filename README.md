# Chary

**Chary** is an automated changelog generator and commit diff registry. Built by [AnchorageLabs](https://github.com/AnchorageLabs), it enforces changelog hygiene by ensuring every Pull Request includes a documented changelog entry, eliminating manual bookkeeping and forgotten updates.

## Features
- **Automated Generation:** Generates comprehensive changelogs based on merged PRs.
- **PR Enforcement:** Fails CI if a Pull Request does not contain a valid changelog entry.
- **Commit Diff Registry:** Keeps a structured registry of changes mapped to their respective commits/PRs.

## Installation

*(Coming soon...)*

## Usage

### Local CLI

*(Coming soon...)*

### GitHub Action

Chary includes a GitHub Action to enforce changelog hygiene in Pull Requests. The action checks if the changelog file has been modified and fails the CI build if it hasn't.

#### Setup

Add the following workflow to your repository at `.github/workflows/changelog-check.yml`:

```yaml
name: Changelog Check

on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  check-changelog:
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
```

#### Inputs

| Input | Description | Required | Default |
|-------|-------------|----------|---------|
| `changelog-path` | Path to the changelog file to check | No | `CHANGELOG.md` |
| `base-ref` | Base reference for comparison | No | `github.event.pull_request.base.sha` or `origin/main` |
| `head-ref` | Head reference for comparison | No | `HEAD` |

#### Outputs

| Output | Description |
|--------|-------------|
| `changelog-modified` | Whether the changelog was modified (`true`/`false`) |

#### Behavior

- **Pass**: The action passes when the specified changelog file is modified in the PR.
- **Fail**: The action fails with exit code 1 when the changelog file is not modified, printing a clear error message instructing developers to run `chary gen` locally and push the updated changelog.

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
<!-- orchestrator e2e probe 2026-06-12 -->
