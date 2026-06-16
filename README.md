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

The `changelog-check` action enforces that a Pull Request modifies the configured changelog file.

### Inputs

| Input             | Description                              | Default          |
| ----------------- | ---------------------------------------- | ---------------- |
| `changelog-path`  | Path to the changelog file to check      | `CHANGELOG.md`   |
| `base-ref`        | Base ref to compare against              | `main`           |

### Example workflow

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
        with:
          fetch-depth: 0
      - uses: ./.github/actions/changelog-check
        with:
          changelog-path: CHANGELOG.md
          base-ref: main
```

When the changelog file is not modified, the action fails with a message instructing the developer to run `chary gen` locally and push the updated changelog.

## Testing

Run the local action integration tests with:

```bash
npm run test:actions
```

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.
