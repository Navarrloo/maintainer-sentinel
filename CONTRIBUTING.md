# Contributing

Thank you for helping improve `maintainer-sentinel`. This project is intended to stay small, deterministic, and useful for real open-source maintenance workflows.

## Opening Issues

Use the GitHub issue templates when possible:

- **Bug report** for reproducible command failures or incorrect output.
- **Feature request** for a concrete maintainer workflow the tool should support.
- **Question** for usage, behavior, or project direction.

For bugs, include:

- the command you ran
- expected behavior
- actual behavior
- Node.js version
- operating system
- relevant repository shape, fixture, or changed file list

Please do not report suspected vulnerabilities in public issues. Use the process in [SECURITY.md](SECURITY.md).

## Development Setup

Use Node.js 20 or newer.

```bash
npm install
npm run build
npm run test
npm run lint
npm run typecheck
```

Useful local smoke checks:

```bash
node dist/index.js doctor
node dist/index.js triage --title "Crash when running doctor" --body "The CLI throws an error"
node dist/index.js pr-check --title "fix doctor output" --body "Fixes output and adds coverage." --changed-files src/commands/doctor.ts,tests/doctor.test.ts,CHANGELOG.md
```

## Submitting Pull Requests

Before opening a pull request:

- keep the change focused
- add or update tests for behavior changes
- update README or docs for user-facing changes
- update `CHANGELOG.md` for notable changes
- run `npm run build`, `npm run test`, and `npm run lint`

Good pull requests include:

- a clear title
- a short summary of what changed and why
- test commands you ran
- notes about docs, changelog, or security impact when relevant

## Design Guidelines

- Prefer deterministic local behavior.
- Avoid external services in core functionality.
- Keep rules explainable and testable.
- Add clear types for public data structures.
- Keep JSON output stable enough for scripts.
- Do not add placeholder functionality that appears to work but does not.
