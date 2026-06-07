import { runRepositoryHealthChecks } from "../core/fileChecks.js";
import { formatCheck, hasFailures } from "../core/result.js";
export function createDoctorReport(cwd = process.cwd()) {
    const checks = runRepositoryHealthChecks(cwd);
    const summary = {
        pass: checks.filter((check) => check.status === "pass").length,
        warn: checks.filter((check) => check.status === "warn").length,
        fail: checks.filter((check) => check.status === "fail").length,
    };
    return {
        healthy: !hasFailures(checks),
        summary,
        checks,
    };
}
export function runDoctor(args, cwd = process.cwd()) {
    const report = createDoctorReport(cwd);
    if (args.includes("--json")) {
        console.log(JSON.stringify(report, null, 2));
    }
    else {
        console.log("Repository health check\n");
        for (const check of report.checks) {
            console.log(formatCheck(check));
        }
        console.log(`\nSummary: ${report.summary.pass} passed, ${report.summary.warn} warnings, ${report.summary.fail} failed`);
    }
    return report.healthy ? 0 : 1;
}
//# sourceMappingURL=doctor.js.map