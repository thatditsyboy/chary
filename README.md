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

Chary provides a reusable GitHub Action that enforces changelog modifications in Pull Requests. This action verifies that the changelog file is included in the PR's changed files before allowing the PR to merge.

### Setup

Add the following workflow to your repository at `.github/workflows/changelog-check.yml`:

```yaml
name: Changelog Check

on:
  pull_request:
    branches:
      - main
      - develop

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
          base-branch: ${{ github.base_ref }}
```

### Inputs

- **`changelog-path`** (optional): Path to the changelog file. Default: `CHANGELOG.md`
- **`base-branch`** (optional): Base branch to compare against. Default: `main`

### Outputs

- **`changed-files`**: Space-separated list of changed files detected in the PR

### How It Works

The action:
1. Checks out the repository with full git history
2. Uses `git diff` to detect all files changed between the base branch and the PR branch
3. Verifies that the configured changelog file is in the list of changed files
4. Fails with a clear error message if the changelog is not modified

### Example Error Message

If the changelog is not modified, the action will fail with:

```
✗ Changelog entry missing. Please run `chary gen` locally and push the updated CHANGELOG.md
```

### Important: Base Branch Configuration

The action defaults to comparing against the `main` branch. If your repository uses a different default branch (e.g., `master`, `develop`, or a custom name), you **must** override the `base-branch` input to match your repository's default branch. Otherwise, the action may produce incorrect diff comparisons.

**Recommended:** Always use `base-branch: ${{ github.base_ref }}` in your workflow, which automatically uses the target branch of the pull request. This ensures the action compares against the correct base branch regardless of your repository's configuration.

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
