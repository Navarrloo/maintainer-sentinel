# Security Policy

## Responsible Disclosure

Please do not open public GitHub issues for suspected vulnerabilities.

If GitHub private vulnerability reporting is enabled for this repository, use it. If it is not enabled yet, open a minimal public issue asking for a secure contact and do not include exploit details, secrets, proof-of-concept payloads, or private repository data.

## What To Include

When reporting privately, include:

- affected version, commit, or release
- impact and expected risk
- steps to reproduce
- relevant command output
- whether a secret, token, credential, or private repository file may be exposed

## Scope

Relevant security issues may include:

- unsafe command execution
- secret or token exposure
- incorrect handling of untrusted repository content
- GitHub Action behavior that exposes sensitive workflow data
- path traversal or unsafe file reads

## Maintainer Response

Maintainers should acknowledge valid reports when possible, investigate the impact, coordinate a fix, and publish a release note or advisory when appropriate. This policy may be updated as the project matures.
