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

Chary provides a reusable GitHub Action that enforces changelog updates in Pull Requests. This action verifies that the changelog file has been modified before allowing a PR to be merged.

### Setup

To use the Changelog Check action in your repository, add the following workflow file to `.github/workflows/changelog-check.yml`:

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

- **On Pull Request Events:** The action checks if the specified changelog file has been modified in the PR. If the file is found in the list of changed files, the check passes. If not, the action fails with a clear error message.
- **On Other Events:** The action skips the check and exits successfully.

### Error Message

When the changelog file is not modified, the action displays:

```
✗ Changelog entry missing!

The changelog file 'CHANGELOG.md' was not modified in this PR.

To fix this, please:
1. Run 'chary gen' locally to generate the changelog entry
2. Commit the updated CHANGELOG.md
3. Push your changes

For more information, visit: https://github.com/AnchorageLabs/chary
```

### Custom Changelog Path

If your changelog file is located at a different path, you can customize it:

```yaml
- name: Check changelog
  uses: AnchorageLabs/chary@main
  with:
    changelog_path: 'docs/CHANGELOG.md'
```

### Reusability

This action is designed to be reusable across multiple repositories. You can reference it from any GitHub repository using:

```yaml
uses: AnchorageLabs/chary@main
```

Or pin to a specific version/tag:

```yaml
uses: AnchorageLabs/chary@v1.0.0
```

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
