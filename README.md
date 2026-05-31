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

Chary ships a reusable composite GitHub Action that automatically fails CI when a Pull Request does not include a modification to the changelog file.

### How it works

The action fetches the base branch and runs `git diff --name-only origin/<base-ref>...HEAD` to obtain the list of files changed in the PR. If the configured changelog file is not present in that list, the action exits with code 1 and prints an instructional error message.

### Inputs

| Input | Description | Required | Default |
|---|---|---|---|
| `changelog-path` | Relative path to the changelog file that must be modified. | No | `CHANGELOG.md` |

### Example workflow

Create a file at `.github/workflows/changelog.yml` in your repository:

```yaml
name: Changelog Check

on:
  pull_request:
    branches:
      - main

jobs:
  changelog:
    name: Enforce Changelog
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4
        with:
          # A full history is needed so the base branch can be diffed.
          fetch-depth: 0

      - name: Run changelog enforcement
        uses: AnchorageLabs/chary@main
        with:
          changelog-path: CHANGELOG.md
```

> **Note:** This action is designed for `pull_request` triggers only. The `fetch-depth: 0` option (or at minimum `fetch-depth: 2`) is required in the `actions/checkout` step so that the base branch ref is available for diffing. On `push` events `github.base_ref` is empty and the action will exit with an error.

### Error message

When the changelog is missing from the PR diff, the action prints:

```
Changelog entry missing. Please run `chary gen` locally and push the updated CHANGELOG.md.
```

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
