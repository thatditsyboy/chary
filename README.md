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

Chary provides a reusable GitHub Action to enforce changelog updates in Pull Requests. This action verifies that the changelog file has been modified before allowing a PR to be merged.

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
    name: Verify changelog is updated
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Check changelog
        uses: AnchorageLabs/chary@main
        with:
          changelog_path: 'CHANGELOG.md'
```

### Inputs

- **`changelog_path`** (optional): Path to the changelog file to check. Default: `CHANGELOG.md`

### Behavior

The action performs the following checks:

1. **Skips non-PR events:** If the workflow is triggered by an event other than a pull request, the check is skipped.
2. **Extracts changed files:** Retrieves the list of files modified in the current PR from GitHub's pull request context.
3. **Verifies changelog modification:** Checks if the configured changelog file is in the list of changed files.
4. **Success:** If the changelog file is modified, the action exits with code 0 and the PR can proceed.
5. **Failure:** If the changelog file is not modified, the action exits with code 1 and displays a clear error message with instructions.

### Error Message

When the changelog file is not modified, the action displays:

```
✗ Changelog entry missing

The changelog file 'CHANGELOG.md' was not modified in this PR.
Please run 'chary gen' locally and commit the updated 'CHANGELOG.md'.

Steps to fix:
  1. Run: chary gen
  2. Commit the changes: git add CHANGELOG.md && git commit -m 'chore: update changelog'
  3. Push the changes: git push
```

### Custom Changelog Path

If your changelog file is located at a different path, specify it in the action inputs:

```yaml
- name: Check changelog
  uses: AnchorageLabs/chary@main
  with:
    changelog_path: 'docs/CHANGELOG.md'
```

### Reusability

This action can be used in any repository by referencing:
- `AnchorageLabs/chary@main` - Uses the latest version from the main branch
- `AnchorageLabs/chary@v1.0.0` - Uses a specific version tag

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
