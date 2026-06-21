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

Enforce that every pull request includes a changelog entry using the bundled
composite action at `.github/actions/changelog-check`. It fails the build
(exit code 1) when the changelog file isn't modified in the PR, printing an
instructional message telling the developer to run `chary gen`.

### Inputs

| Input | Default | Description |
|-------|---------|-------------|
| `changelog-path` | `CHANGELOG.md` | Path to the changelog file that must be modified. |
| `base-ref` | PR base branch (else `HEAD~1`) | Git ref to diff against. |

### Example workflow

```yaml
name: Changelog Check
on:
  pull_request:
    branches: [main]
jobs:
  changelog:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0 # full history so the action can diff the PR base
      - uses: ./.github/actions/changelog-check
        with:
          changelog-path: CHANGELOG.md
```

A ready-to-use workflow is included at `.github/workflows/changelog-check.yml`.

### Running the action tests

```bash
bash tests/github-actions/changelog-check.test.sh
```

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
<!-- orchestrator e2e probe 2026-06-12 -->
