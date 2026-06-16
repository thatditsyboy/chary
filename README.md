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

Chary provides a reusable GitHub Action to enforce changelog updates in Pull Requests.

### Setup

Add the action to your GitHub workflow:

```yaml
name: Changelog Check
on: [pull_request]

jobs:
  changelog:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: AnchorageLabs/chary/.github/actions/changelog-check@main
```

### Inputs

- `changelog-path` (optional): Path to the changelog file. Default: `CHANGELOG.md`
- `base-ref` (optional): Base reference for git diff. Default: `main`

### Examples

#### Default Configuration

```yaml
- uses: AnchorageLabs/chary/.github/actions/changelog-check@main
```

#### Custom Changelog Path

```yaml
- uses: AnchorageLabs/chary/.github/actions/changelog-check@main
  with:
    changelog-path: 'docs/HISTORY.md'
```

#### Custom Base Reference

```yaml
- uses: AnchorageLabs/chary/.github/actions/changelog-check@main
  with:
    base-ref: 'develop'
```

### How It Works

The action:
1. Checks out your repository with full git history
2. Compares the current branch against the base reference
3. Verifies that the changelog file has been modified
4. Fails the workflow if the changelog is unchanged
5. Provides clear instructions on how to fix the issue

### Testing the Action Locally

To test the changelog check script locally:

```bash
npm run test:actions
```

This runs comprehensive tests covering:
- Changelog detection when modified
- Failure when changelog is not modified
- Custom changelog paths
- Error message validation

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
<!-- orchestrator e2e probe 2026-06-12 -->
