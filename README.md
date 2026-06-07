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

Chary provides a reusable GitHub Action to enforce changelog updates in Pull Requests. This action ensures that every PR includes modifications to the changelog file before it can be merged.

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
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Check changelog
        uses: AnchorageLabs/chary@main
        with:
          changelog_path: CHANGELOG.md
```

### Inputs

- **`changelog_path`** (optional): Path to the changelog file to check. Default: `CHANGELOG.md`

### Behavior

The action performs the following checks:

1. **Event Type Check:** Only runs on `pull_request` events. Skips silently on other event types.
2. **File Modification Check:** Verifies that the configured changelog file is in the list of modified files in the PR.
3. **Success:** If the changelog file is modified, the action exits with code 0 and the PR can proceed.
4. **Failure:** If the changelog file is not modified, the action exits with code 1 and blocks the PR with a clear error message.

### Error Message

When the changelog file is not modified, the action displays:

```
❌ Changelog entry missing.

The changelog file 'CHANGELOG.md' was not modified in this PR.
Please run 'chary gen' locally and push the updated CHANGELOG.md.

Steps to fix:
  1. Run: chary gen
  2. Commit the changes: git add CHANGELOG.md && git commit -m 'chore: update changelog'
  3. Push: git push
```

### Example Workflow

To use this action in your repository, reference it as `AnchorageLabs/chary@main`:

```yaml
- name: Check changelog
  uses: AnchorageLabs/chary@main
  with:
    changelog_path: CHANGELOG.md
```

You can also pin to a specific version or commit SHA for more control:

```yaml
- name: Check changelog
  uses: AnchorageLabs/chary@v1.0.0
  with:
    changelog_path: CHANGELOG.md
```

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
