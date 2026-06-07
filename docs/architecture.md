# Architecture

`maintainer-sentinel` is a TypeScript CLI with a small GitHub Action adapter. The core design goal is deterministic local behavior: every MVP command should work without a paid API, hosted service, telemetry, or network call.

## CLI Architecture

The CLI entrypoint is `src/index.ts`. It parses the first positional argument as a command and delegates to command modules:

- `src/commands/doctor.ts`
- `src/commands/triage.ts`
- `src/commands/prCheck.ts`
- `src/commands/changelog.ts`

Each command exposes a pure report-building function where practical, plus a runner that handles console output and exit codes. Shared option parsing lives in `src/core/args.ts` so missing values such as `--title --json` are not accidentally treated as user input.

## Command Modules

`doctor` uses `src/core/fileChecks.ts` to inspect expected repository files and npm scripts.

`triage` uses `src/core/labels.ts` to parse issue text and suggest labels.

`pr-check` evaluates supplied title, body, and changed file paths. It does not call the GitHub API in the MVP, so callers must provide changed files when they want file-based checks.

`changelog` uses `src/core/git.ts` to read commit subjects from `git log`, then `src/core/markdown.ts` to render grouped release notes.

## Deterministic Rule Engine

The MVP rule engine is intentionally simple. It uses keyword and path-based checks instead of probabilistic models:

- issue triage labels are based on explicit keywords
- PR hygiene checks are based on metadata length, changed file paths, and release-note signals
- changelog grouping is based on conventional commit prefixes

This makes behavior explainable, testable, and suitable for CI.

## JSON and Human Output

Every command supports human-readable output by default. Commands that accept `--json` emit structured JSON suitable for CI logs, scripts, and future integrations.

Human output is optimized for scanning. JSON output is optimized for stability and downstream tooling.

## GitHub Action Adapter

`src/action.ts` reads GitHub Action inputs from environment variables and calls the same command modules as the CLI. The action supports `mode`, `json`, and `fail-on-error`, plus mode-specific metadata inputs.

The action intentionally does not depend on `@actions/core` for the MVP. That keeps runtime dependencies small and makes the package easier to audit. Because this is a JavaScript action, release tags must include the built `dist/action.js` file referenced by `action.yml`.

## Future Optional AI-Assisted Workflows

Future versions may add optional AI-assisted summaries, issue clustering, or release note drafting. Those features should be explicitly configured by maintainers and should never replace deterministic local checks as the default behavior.

Any AI-assisted workflow should:

- be opt-in
- document what data is sent to external services
- preserve deterministic fallback behavior
- expose clear confidence or review boundaries
