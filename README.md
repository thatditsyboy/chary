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

## GitHub Action: Changelog Enforcement

Chary provides a reusable GitHub Action that enforces changelog modifications in Pull Requests. This action checks if the configured changelog file (default: `CHANGELOG.md`) has been modified in the PR and fails the check if it hasn't.

### Quick Start

Add the following to your repository's workflow file (e.g., `.github/workflows/changelog-check.yml`):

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

- **`changelog-path`** (optional): Path to the changelog file relative to the repository root. Default: `CHANGELOG.md`
- **`base-branch`** (optional): Base branch to compare against. If not provided, the action uses the PR's base branch from the GitHub context.

### Customization

To use a custom changelog file path, update the `changelog-path` input:

```yaml
- name: Run changelog check
  uses: ./.github/actions/changelog-check
  with:
    changelog-path: 'docs/CHANGELOG.md'
```

### How It Works

1. The action checks out the repository with full git history (`fetch-depth: 0`).
2. It compares the PR's base branch with the head branch using `git diff --name-status`.
3. If the changelog file is in the list of modified files, the check passes.
4. If the changelog file is not modified, the action fails with a clear error message instructing the developer to run `chary gen` locally.

### Error Message

When the changelog file is not modified, developers will see:

```
✗ Changelog file (CHANGELOG.md) has not been modified.

Please update the changelog by running:
  chary gen

Then commit and push the updated CHANGELOG.md file.
```

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
<!-- orchestrator e2e probe 2026-06-12 -->
