import type { CheckResult } from "../core/result.js";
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
export declare function evaluatePr(input: PrCheckInput): PrCheckReport;
export declare function createPrCheckReport(args: string[]): PrCheckReport;
export declare function runPrCheck(args: string[]): number;
