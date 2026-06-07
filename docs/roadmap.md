# Roadmap

This roadmap is intentionally practical and scoped around maintainer workflows that can be tested locally. Items may move between releases as feedback arrives.

## v0.1.0

Initial public release:

- CLI `doctor` command for repository readiness checks
- CLI `triage` command for deterministic issue label suggestions
- CLI `pr-check` command for local pull request hygiene checks
- CLI `changelog` command for conventional commit release note drafts
- Basic GitHub Action adapter that calls the same command modules
- Tests for core rule behavior and command reports
- CI for install, lint, test, and build

## v0.2.0

Planned next release:

- GitHub workflow annotations for warnings and failures
- Configurable warning/failure thresholds for PR hygiene checks
- Improved JSON output with stable machine-readable check identifiers
- Repository score summary for maintainers who want an at-a-glance signal
- Better changed-file collection examples for common pull request workflows
- Integration tests that exercise the CLI against temporary repositories

## v0.3.0

Later work, dependent on maintainer feedback:

- Configurable rules through a local config file
- GitHub API integration for richer issue and pull request context
- Optional AI-assisted summaries controlled by maintainers
- More detailed changelog templates
- SARIF or annotation output for CI integrations

## Principles

- Prefer deterministic local behavior.
- Keep external integrations optional.
- Avoid noisy checks that punish healthy project differences.
- Document limitations clearly.
