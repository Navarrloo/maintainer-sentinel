# maintainer-sentinel

![CI configured](https://img.shields.io/badge/CI-configured-informational)
![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-0.1.0-informational)

`maintainer-sentinel` is a local-first TypeScript CLI and GitHub Action for open-source maintenance hygiene. It checks whether a repository is ready for contributors, suggests issue labels, reviews pull request basics, and drafts changelog notes from conventional commits.

It is built for maintainers who want useful automation without adding a hosted service, paid API, telemetry, or opaque scoring. The MVP is deterministic: every result comes from repository files, command arguments, or git history.

```bash
npx maintainer-sentinel doctor
```

Example output:

```text
Repository health check

[pass] README: README.md exists
[pass] License: LICENSE exists
[pass] Contributing guide: CONTRIBUTING.md exists

Summary: 13 passed, 0 warnings, 0 failed
```

## What It Checks

- Repository readiness: maintainer files, templates, workflows, tests, and npm scripts.
- Issue triage: deterministic label suggestions for bugs, features, questions, docs, security, and maintenance.
- Pull request hygiene: title/body quality, tests, docs, changelog updates, and security notes.
- Changelog drafts: release-note sections from conventional commit subjects.

## Why This Exists

Maintainers repeatedly answer the same operational questions:

- Does this repository have the files contributors and security reporters need?
- Does this issue have enough signal to route it?
- Did this pull request include tests, docs, release notes, or a security note when appropriate?
- Can release notes be drafted from recent commits without manual sorting?

`maintainer-sentinel` does not replace maintainer judgment. It catches common omissions early so reviews can focus on the actual change.

## Installation

From this repository:

```bash
npm install
npm run build
npm link
maintainer-sentinel doctor
```

After the package is published:

```bash
npm install --save-dev maintainer-sentinel
npx maintainer-sentinel doctor
```

## Quick Start

```bash
maintainer-sentinel doctor
maintainer-sentinel doctor --json

maintainer-sentinel triage --title "Crash when running doctor" --body "The CLI throws an error"
maintainer-sentinel triage --file issue.md --json

maintainer-sentinel pr-check --title "fix doctor output" --body "Fixes JSON output and adds coverage." --changed-files src/commands/doctor.ts,tests/doctor.test.ts,CHANGELOG.md

maintainer-sentinel changelog --from v0.1.0 --to HEAD
```

## Commands

### `doctor`

Checks repository readiness for common open-source maintenance expectations:

- `README.md`
- `LICENSE`
- `CONTRIBUTING.md`
- `SECURITY.md`
- `CODE_OF_CONDUCT.md`
- `CHANGELOG.md`
- `.github/ISSUE_TEMPLATE`
- `.github/PULL_REQUEST_TEMPLATE.md`
- `.github/workflows`
- `tests`
- `package.json` scripts for `test`, `build`, and `lint`

Missing critical files fail with exit code `1`. Missing optional files or scripts are warnings and return exit code `0`.

```bash
maintainer-sentinel doctor
maintainer-sentinel doctor --json
```

Example JSON:

```json
{
  "healthy": true,
  "summary": {
    "pass": 13,
    "warn": 0,
    "fail": 0
  },
  "checks": [
    {
      "name": "README",
      "status": "pass",
      "message": "README.md exists"
    }
  ]
}
```

### `triage`

Suggests issue labels from a title/body pair or a Markdown file. The rule engine uses deterministic keyword matching.

```bash
maintainer-sentinel triage --title "Crash when running doctor" --body "The CLI throws an error"
maintainer-sentinel triage --file issue.md --json
```

Possible labels: `bug`, `feature`, `question`, `documentation`, `security`, `needs-repro`, `good-first-issue`, and `maintenance`.

Example JSON:

```json
{
  "suggestedLabels": ["bug", "needs-repro"],
  "confidence": 0.65,
  "reason": "failure or regression language was found; bug report does not appear to include reproduction details"
}
```

### `pr-check`

Checks pull request hygiene from provided metadata and changed file paths.

```bash
maintainer-sentinel pr-check \
  --title "fix doctor JSON output" \
  --body "Fixes JSON output handling and includes regression coverage." \
  --changed-files src/commands/doctor.ts,tests/doctor.test.ts,CHANGELOG.md
```

It checks:

- title is present and not too vague
- body has a meaningful description
- source changes include tests or a reason to add them
- public-facing changes include docs
- feature/fix/security work includes a changelog update
- security-sensitive file changes include a security note

Warnings do not fail the command. Missing title or body fails with exit code `1`.

### `changelog`

Groups git commit subjects into release-note sections.

```bash
maintainer-sentinel changelog --from v0.1.0 --to HEAD
maintainer-sentinel changelog --from HEAD~10 --markdown
maintainer-sentinel changelog --from v0.1.0 --json
```

Commit groups: `feat`, `fix`, `docs`, `chore`, `test`, `refactor`, `security`, and `other`.

`--markdown` is accepted for explicitness; Markdown is the default human-readable output.

## GitHub Action

This repository includes a JavaScript action in `action.yml`. Because the action runs from `dist/action.js`, release tags must include the built `dist` directory.

Self-checking this repository:

```yaml
name: Maintainer Sentinel

on:
  pull_request:
  workflow_dispatch:

jobs:
  doctor:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: ./
        with:
          mode: doctor
          fail-on-error: "true"
```

Using a published release from another repository, replace `YOUR_GITHUB_ORG` with the GitHub owner that publishes this action:

```yaml
name: Maintainer Sentinel

on:
  pull_request:

jobs:
  pr-hygiene:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Collect changed files
        id: files
        shell: bash
        run: |
          git diff --name-only ${{ github.event.pull_request.base.sha }}...${{ github.event.pull_request.head.sha }} | paste -sd "," - > changed-files.txt
          echo "changed_files=$(cat changed-files.txt)" >> "$GITHUB_OUTPUT"

      - uses: YOUR_GITHUB_ORG/maintainer-sentinel@v0.1.0
        with:
          mode: pr-check
          title: ${{ github.event.pull_request.title }}
          body: ${{ github.event.pull_request.body }}
          changed-files: ${{ steps.files.outputs.changed_files }}
          fail-on-error: "false"
```

Supported action inputs:

- `mode`: `doctor`, `triage`, `pr-check`, or `changelog`
- `json`: `true` or `false`
- `fail-on-error`: `true` or `false`
- `title`, `body`, `file`, `changed-files`, `from`, `to`: mode-specific values

## Limitations

- The MVP does not call the GitHub API.
- PR changed files must be supplied by the caller.
- Triage uses keyword rules, not semantic classification.
- Changelog generation depends on local git refs and conventional commit-style subjects.
- The default rules are not yet configurable.

## Development

```bash
npm install
npm run build
npm run test
npm run lint
npm run typecheck
```

## Roadmap

- v0.1.0: CLI checks, basic GitHub Action support, tests, CI, and documentation.
- v0.2.0: configurable thresholds, richer PR output, workflow annotations, and repository score summaries.
- v0.3.0: optional GitHub API integration and optional maintainer-controlled AI-assisted summaries.

See [docs/roadmap.md](docs/roadmap.md).

## Contributing

Contributions should keep the project deterministic, small, and useful for real maintainer workflows. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## Security

Please do not report suspected vulnerabilities in public issues. See [SECURITY.md](SECURITY.md).
