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
export declare function hasFailures(checks: CheckResult[]): boolean;
export declare function statusSymbol(status: CheckStatus): string;
export declare function formatCheck(check: CheckResult): string;
