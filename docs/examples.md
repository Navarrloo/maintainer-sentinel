# Examples

## Checking Repository Health

```bash
maintainer-sentinel doctor
```

JSON output:

```bash
maintainer-sentinel doctor --json
```

Use this in CI when you want missing critical maintainer files to fail the workflow. Warnings are reported but do not fail `doctor`.

## Triaging an Issue

```bash
maintainer-sentinel triage \
  --title "Crash when running doctor" \
  --body "The CLI throws an error before printing JSON."
```

From a Markdown file:

```bash
maintainer-sentinel triage --file issue.md --json
```

Example `issue.md`:

```markdown
# Documentation typo

The README example has a typo in the changelog command.
```

## Checking PR Hygiene

```bash
maintainer-sentinel pr-check \
  --title "fix changelog grouping" \
  --body "Fixes conventional commit grouping and adds regression tests." \
  --changed-files src/core/git.ts,tests/changelog.test.ts,CHANGELOG.md
```

This warns when source files change without tests, public-facing files change without docs, or security-sensitive files change without a security note. It fails only when the PR title or body is missing.

## Generating Changelog Drafts

```bash
maintainer-sentinel changelog --from v0.1.0 --to HEAD --markdown
```

For JSON:

```bash
maintainer-sentinel changelog --from HEAD~10 --json
```

## Using the GitHub Action

Self-checking this repository with the local action:

```yaml
name: Maintainer Sentinel

on:
  pull_request:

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

Using a published release from another repository:

```yaml
- uses: YOUR_GITHUB_ORG/maintainer-sentinel@v0.1.0
  with:
    mode: doctor
    fail-on-error: "true"
```

PR hygiene with changed files in a pull request workflow:

```yaml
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
