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

Chary provides a reusable GitHub Action to enforce changelog modifications in Pull Requests. This action verifies that the changelog file has been updated before allowing a PR to merge.

### Setup

Add the following to your GitHub Actions workflow (e.g., `.github/workflows/changelog-check.yml`):

```yaml
name: Changelog Check

on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  changelog:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: AnchorageLabs/chary/.github/actions/changelog-check@main
```

### Inputs

- `changelog-path` (optional): Path to the changelog file. Default: `CHANGELOG.md`
- `base-ref` (optional): Base reference for comparison. Default: `origin/main`

### Example with Custom Changelog Path

```yaml
- uses: AnchorageLabs/chary/.github/actions/changelog-check@main
  with:
    changelog-path: docs/CHANGES.md
    base-ref: origin/develop
```

### How It Works

The action:
1. Compares the current branch against the base reference
2. Checks if the specified changelog file has been modified
3. Fails the workflow if the changelog is missing from the PR
4. Provides a helpful error message instructing developers to run `chary gen`

### Testing the Action Locally

To test the changelog check script locally:

```bash
npm run test:actions
```

This runs comprehensive shell script tests that verify:
- The action passes when the changelog is modified
- The action fails when the changelog is missing
- Custom changelog paths work correctly
- Appropriate error messages are displayed

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
<!-- orchestrator e2e probe 2026-06-12 -->
