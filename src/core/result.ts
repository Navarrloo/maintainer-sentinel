export type CheckStatus = "pass" | "warn" | "fail";

export interface CheckResult {
  name: string;
  status: CheckStatus;
  message: string;
  suggestion?: string;
}

export interface CommandResult<T = unknown> {
  ok: boolean;
  checks?: CheckResult[];
  data?: T;
  error?: string;
}

export function hasFailures(checks: CheckResult[]): boolean {
  return checks.some((check) => check.status === "fail");
}

export function statusSymbol(status: CheckStatus): string {
  if (status === "pass") {
    return "✓";
  }

  if (status === "warn") {
    return "⚠";
  }

  return "✕";
}

export function formatCheck(check: CheckResult): string {
  const suffix = check.suggestion ? ` (${check.suggestion})` : "";
  return `${statusSymbol(check.status)} ${check.name}: ${check.message}${suffix}`;
}
