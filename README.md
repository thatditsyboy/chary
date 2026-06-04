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

## GitHub Action Usage

Chary ships as a composite GitHub Action that you can drop into any repository to enforce changelog hygiene on every Pull Request.

### Quick Start

Add the following workflow file to your repository at `.github/workflows/changelog-check.yml`:

```yaml
name: Changelog Enforcement

on:
  pull_request:
    branches:
      - main
      - master

jobs:
  changelog:
    name: Require changelog entry
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4
        with:
          # Full history is needed for accurate git diff across branches.
          fetch-depth: 0

      - name: Enforce changelog
        uses: AnchorageLabs/chary@main
```

### Custom Changelog Path

If your project uses a changelog file with a different name or location, set the `changelog-path` input:

```yaml
      - name: Enforce changelog
        uses: AnchorageLabs/chary@main
        with:
          changelog-path: 'docs/CHANGELOG.md'
```

### Inputs

| Input | Description | Default |
|---|---|---|
| `changelog-path` | Path to the changelog file (relative to repository root) | `CHANGELOG.md` |

### Behaviour

- **Pass (exit 0):** The configured changelog file appears in the PR diff. The action prints:
  > `✅ Changelog entry found.`
- **Fail (exit 1):** The changelog file is absent from the PR diff. The action prints:
  > `❌ Changelog entry missing. Please run \`chary gen\` locally and push the updated CHANGELOG.md (or your configured changelog file).`
- **Skip (exit 0):** When run outside a pull request context (e.g. a push event where `GITHUB_BASE_REF` is unset), the check is skipped with a warning so non-PR workflows are not broken.

### Prerequisites

The action uses only standard Unix tools (`bash`, `git`) that are pre-installed on all GitHub-hosted runners (`ubuntu-*`, `macos-*`, `windows-*` via Git Bash). No third-party actions or additional dependencies are required.

> **Self-hosted runners:** Ensure `git` is available and that the runner has network access to fetch the base branch from the remote.

### Generating a Changelog Entry

Run the following command locally before pushing your branch:

```bash
chary gen
```

This will update your changelog file with an entry for the current changes. Commit and push the updated file to satisfy the CI check.

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
