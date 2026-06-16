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

Chary provides a reusable GitHub Action to enforce changelog updates in Pull Requests.

### Setup

Add the following to your GitHub Actions workflow (e.g., `.github/workflows/changelog-check.yml`):

```yaml
name: Changelog Check

on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  changelog-check:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Run changelog check
        uses: ./.github/actions/changelog-check
        with:
          changelog-path: 'CHANGELOG.md'
```

### Inputs

- `changelog-path` (optional): Path to the changelog file. Default: `CHANGELOG.md`

### Outputs

- `changelog-modified`: Boolean indicating whether the changelog file was modified in the PR.

### Behavior

- **Pass:** The action succeeds if the specified changelog file is included in the PR's changed files.
- **Fail:** The action fails with exit code 1 if the changelog file is not modified, with a clear error message instructing developers to run `chary gen` locally.

### Example Error Message

```
✗ Changelog entry missing. Please run 'chary gen' locally and push the updated CHANGELOG.md
```

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
<!-- orchestrator e2e probe 2026-06-12 -->
