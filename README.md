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

Chary provides a reusable GitHub Action that enforces changelog modifications in Pull Requests. This action ensures that developers run `chary gen` locally and commit the updated changelog before merging.

### Purpose

The Changelog Check action verifies that a Pull Request includes modifications to the changelog file. It fails CI if the changelog is not updated, preventing PRs from being merged without proper changelog entries.

### Inputs

| Input | Description | Required | Default |
|-------|-------------|----------|---------|
| `changelog-path` | Path to the changelog file to check | No | `CHANGELOG.md` |

### Outputs

| Output | Description |
|--------|-------------|
| `changed-files` | List of all changed files in the PR |
| `changelog-modified` | Boolean indicating whether the changelog file was modified (`true` or `false`) |

### How It Works

1. The action checks out the repository with full git history (`fetch-depth: 0`)
2. It uses `git diff` with three-dot notation to compare the PR's base branch with the current HEAD
3. It extracts the list of changed files from the diff
4. It checks if the configured changelog file is in the list of changed files
5. If the changelog is modified, the action passes
6. If the changelog is not modified, the action fails with a clear error message instructing the developer to run `chary gen`

### Usage Examples

#### Basic Usage (Default CHANGELOG.md)

Add this to your workflow file (`.github/workflows/changelog-check.yml`):

```yaml
name: Changelog Check

on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  changelog-check:
    runs-on: ubuntu-latest
    steps:
      - name: Check changelog
        uses: ./.github/actions/changelog-check
```

#### Custom Changelog Path

If your changelog is located at a different path:

```yaml
- name: Check changelog
  uses: ./.github/actions/changelog-check
  with:
    changelog-path: docs/CHANGELOG.md
```

#### Using Action Outputs

You can use the action's outputs in subsequent steps:

```yaml
- name: Check changelog
  id: changelog
  uses: ./.github/actions/changelog-check

- name: Report results
  run: |
    echo "Changelog modified: ${{ steps.changelog.outputs.changelog-modified }}"
    echo "Changed files:"
    echo "${{ steps.changelog.outputs.changed-files }}"
```

### Error Message

When the changelog is not modified, the action outputs:

```
✗ Changelog entry missing. Please run `chary gen` locally and push the updated CHANGELOG.md
```

This message guides developers to:
1. Run `chary gen` locally to generate the changelog entry
2. Commit the updated changelog file
3. Push the changes to their PR branch

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
<!-- orchestrator e2e probe 2026-06-12 -->
