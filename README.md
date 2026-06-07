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

Chary provides a reusable GitHub Action to enforce changelog updates in Pull Requests. This action ensures that every PR includes modifications to your changelog file before it can be merged.

### Setup

Add the following workflow to your repository at `.github/workflows/changelog-check.yml`:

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
      - uses: AnchorageLabs/chary@main
        with:
          changelog_path: CHANGELOG.md
```

### Inputs

- `changelog_path` (optional): Path to the changelog file to check. Default: `CHANGELOG.md`

### Behavior

The action checks if the specified changelog file has been modified in the current Pull Request:

- **Success (exit code 0):** The changelog file is included in the PR's changed files.
- **Failure (exit code 1):** The changelog file is not modified, and the PR is blocked.

### Error Message

When the changelog is missing, developers will see:

```
❌ Changelog entry missing!

The changelog file (CHANGELOG.md) was not modified in this PR.

To fix this:
1. Run 'chary gen' locally to generate changelog entries
2. Commit the updated CHANGELOG.md
3. Push your changes

For more information, see: https://github.com/AnchorageLabs/chary
```

### Example Workflow

In your repository, after setting up the workflow above, any Pull Request that doesn't modify `CHANGELOG.md` will fail the changelog check. Developers must run `chary gen` locally to generate the changelog entry and include it in their PR.

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
