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

## GitHub Action

Chary ships with a reusable GitHub Action that verifies a Pull Request has updated the changelog file.

### Inputs

| Input            | Description                                         | Required | Default        |
|------------------|-----------------------------------------------------|----------|----------------|
| `changelog-path` | Path to the changelog file to check.                | No       | `CHANGELOG.md` |
| `base-ref`       | Base ref to compare the current HEAD against.       | No       | `main`         |

### Example workflow

```yaml
name: Changelog Check

on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  changelog:
    name: Verify changelog updated
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Check changelog
        uses: ./.github/actions/changelog-check
        with:
          changelog-path: 'CHANGELOG.md'
          base-ref: 'main'
```

When the action fails it prints an error message instructing the developer to run `chary gen` locally and push the updated changelog.

### Running action tests locally

```bash
npm run test:actions
```

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
<!-- orchestrator e2e probe 2026-06-12 -->
