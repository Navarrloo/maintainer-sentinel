import { readOption } from "../core/args.js";
import type { CheckResult } from "../core/result.js";
import { formatCheck, hasFailures } from "../core/result.js";

export interface PrCheckInput {
  title?: string;
  body?: string;
  changedFiles?: string[];
}

export interface PrCheckReport {
  ok: boolean;
  checks: CheckResult[];
  suggestions: string[];
}

function splitChangedFiles(value?: string): string[] {
  if (!value) {
    return [];
  }

  return value
    .split(",")
    .map((file) => file.trim())
    .filter(Boolean);
}

function isSourceFile(file: string): boolean {
  return /(^|\/|\\)src(\/|\\).+\.(ts|tsx|js|jsx)$/.test(file);
}

function isTestFile(file: string): boolean {
  return /(^|\/|\\)(tests?|__tests__)(\/|\\)|\.(test|spec)\.(ts|tsx|js|jsx)$/.test(file);
}

function isDocumentationFile(file: string): boolean {
  return /(^|\/|\\)docs(\/|\\)|README\.md$|CHANGELOG\.md$|\.md$/i.test(file);
}

function isPublicFacingFile(file: string): boolean {
  return /README\.md$|action\.ya?ml$|package\.json$|(^|\/|\\)src(\/|\\)commands(\/|\\)/i.test(file);
}

function isSecuritySensitiveFile(file: string): boolean {
  return /security|auth|token|secret|credential|permission|\.github[\\/]+workflows|action\.ya?ml/i.test(file);
}

function meaningfulBody(body = ""): boolean {
  const normalized = body.trim();
  return normalized.length >= 20 && !/^(n\/a|none|todo|fixes?|updates?)\.?$/i.test(normalized);
}

function vagueTitle(title = ""): boolean {
  const normalized = title.trim();
  return normalized.length < 8 || /^(fix|update|changes|misc|work|stuff)$/i.test(normalized);
}

export function evaluatePr(input: PrCheckInput): PrCheckReport {
  const title = input.title?.trim() ?? "";
  const body = input.body?.trim() ?? "";
  const changedFiles = input.changedFiles ?? [];
  const checks: CheckResult[] = [];

  checks.push(
    title
      ? vagueTitle(title)
        ? {
            name: "PR title",
            status: "warn",
            message: "title is present but too vague",
            suggestion: "describe the user-visible or maintenance outcome",
          }
        : { name: "PR title", status: "pass", message: "title is descriptive" }
      : {
          name: "PR title",
          status: "fail",
          message: "title is missing",
          suggestion: "add a concise PR title",
        },
  );

  checks.push(
    meaningfulBody(body)
      ? { name: "PR body", status: "pass", message: "body includes a meaningful description" }
      : {
          name: "PR body",
          status: "fail",
          message: "body is missing or too short",
          suggestion: "describe what changed and how it was tested",
        },
  );

  const hasSourceChanges = changedFiles.some(isSourceFile);
  const hasTestChanges = changedFiles.some(isTestFile);
  checks.push(
    hasSourceChanges && !hasTestChanges
      ? {
          name: "Tests for source changes",
          status: "warn",
          message: "source files changed without matching test changes",
          suggestion: "add or update tests, or explain why tests are not needed",
        }
      : {
          name: "Tests for source changes",
          status: "pass",
          message: hasSourceChanges ? "test changes were found" : "no source changes detected",
        },
  );

  const hasPublicFacingChanges = changedFiles.some(isPublicFacingFile);
  const hasDocsChanges = changedFiles.some(isDocumentationFile);
  checks.push(
    hasPublicFacingChanges && !hasDocsChanges
      ? {
          name: "Documentation for public-facing changes",
          status: "warn",
          message: "public-facing files changed without documentation updates",
          suggestion: "update README, docs, or changelog as appropriate",
        }
      : {
          name: "Documentation for public-facing changes",
          status: "pass",
          message: hasPublicFacingChanges ? "documentation changes were found" : "no public-facing changes detected",
        },
  );

  const looksLikeFeatureOrFix = /\b(feat|feature|fix|bug|security)\b/i.test(`${title}\n${body}`);
  const hasChangelogChange = changedFiles.some((file) => /CHANGELOG\.md$/i.test(file));
  checks.push(
    looksLikeFeatureOrFix && !hasChangelogChange
      ? {
          name: "Changelog",
          status: "warn",
          message: "feature or fix language found without a changelog update",
          suggestion: "update CHANGELOG.md or explain why no release note is needed",
        }
      : {
          name: "Changelog",
          status: "pass",
          message: looksLikeFeatureOrFix ? "changelog update was found" : "no feature or fix signal detected",
        },
  );

  const hasSensitiveChanges = changedFiles.some(isSecuritySensitiveFile);
  const hasSecurityNote = /security|risk|permission|secret|credential/i.test(body);
  checks.push(
    hasSensitiveChanges && !hasSecurityNote
      ? {
          name: "Security-sensitive changes",
          status: "warn",
          message: "security-sensitive files changed without a security note",
          suggestion: "add a short security impact note to the PR body",
        }
      : {
          name: "Security-sensitive changes",
          status: "pass",
          message: hasSensitiveChanges ? "security note was found" : "no security-sensitive files detected",
        },
  );

  return {
    ok: !hasFailures(checks),
    checks,
    suggestions: checks.flatMap((check) => (check.suggestion ? [check.suggestion] : [])),
  };
}

export function createPrCheckReport(args: string[]): PrCheckReport {
  return evaluatePr({
    title: readOption(args, "--title"),
    body: readOption(args, "--body"),
    changedFiles: splitChangedFiles(readOption(args, "--changed-files")),
  });
}

export function runPrCheck(args: string[]): number {
  const report = createPrCheckReport(args);

  if (args.includes("--json")) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log("Pull request hygiene check\n");
    for (const check of report.checks) {
      console.log(formatCheck(check));
    }

    if (report.suggestions.length > 0) {
      console.log("\nSuggestions:");
      for (const suggestion of report.suggestions) {
        console.log(`- ${suggestion}`);
      }
    }
  }

  return report.ok ? 0 : 1;
}
