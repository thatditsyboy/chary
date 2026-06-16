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

Chary provides a reusable GitHub Action to enforce changelog modifications in Pull Requests. This action ensures that every PR includes an update to the changelog file before it can be merged.

### Purpose

The Changelog Check action verifies that a Pull Request includes modifications to the configured changelog file. If the changelog is not modified, the action fails and blocks the PR from merging, with a clear error message instructing developers to run `chary gen` locally.

### Inputs

| Input | Description | Required | Default |
|-------|-------------|----------|---------|
| `changelog-path` | Path to the changelog file to check | No | `CHANGELOG.md` |

### Outputs

| Output | Description |
|--------|-------------|
| `changed-files` | List of changed files in the PR (one per line) |
| `changelog-modified` | Boolean indicating whether the changelog file was modified (`true` or `false`) |

### How It Works

1. The action checks out the repository with full git history (`fetch-depth: 0`)
2. It uses `git diff` with three-dot notation to compare the PR branch against the base branch
3. It extracts the list of changed files from the diff
4. It checks if the configured changelog file is in the list of changed files
5. If the changelog is modified, the action succeeds (exit code 0)
6. If the changelog is not modified, the action fails (exit code 1) with a helpful error message

### Usage Example

Add the following to your GitHub Actions workflow file (e.g., `.github/workflows/changelog-check.yml`):

```yaml
name: Changelog Check

on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  changelog-check:
    runs-on: ubuntu-latest
    name: Verify changelog modification
    steps:
      - name: Run changelog check
        uses: ./.github/actions/changelog-check
        with:
          changelog-path: 'CHANGELOG.md'
```

### Custom Changelog Path

If your changelog is located at a different path, you can customize it via the `changelog-path` input:

```yaml
- name: Run changelog check
  uses: ./.github/actions/changelog-check
  with:
    changelog-path: 'docs/CHANGELOG.md'
```

### Error Messages

When the changelog is not modified, the action outputs:

```
✗ Changelog file (CHANGELOG.md) was not modified

Changed files:
[list of changed files]

Error: Changelog entry missing. Please run 'chary gen' locally and push the updated CHANGELOG.md
```

This message guides developers to:
1. Run `chary gen` locally to generate the changelog entry
2. Commit and push the updated changelog file

### Using Action Outputs

You can use the action's outputs in subsequent workflow steps:

```yaml
- name: Run changelog check
  id: changelog
  uses: ./.github/actions/changelog-check
  with:
    changelog-path: 'CHANGELOG.md'

- name: Display changed files
  run: |
    echo "Changed files:"
    echo "${{ steps.changelog.outputs.changed-files }}"
    echo "Changelog modified: ${{ steps.changelog.outputs.changelog-modified }}"
```

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
<!-- orchestrator e2e probe 2026-06-12 -->
