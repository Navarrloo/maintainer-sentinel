import type { CheckResult } from "./result.js";
export declare function readPackageScripts(cwd: string): Record<string, string> | undefined;
export declare function runRepositoryHealthChecks(cwd: string): CheckResult[];
