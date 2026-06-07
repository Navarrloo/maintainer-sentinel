import { runRepositoryHealthChecks } from "../core/fileChecks.js";
export interface DoctorReport {
    healthy: boolean;
    summary: {
        pass: number;
        warn: number;
        fail: number;
    };
    checks: ReturnType<typeof runRepositoryHealthChecks>;
}
export declare function createDoctorReport(cwd?: string): DoctorReport;
export declare function runDoctor(args: string[], cwd?: string): number;
