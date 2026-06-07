export function hasFailures(checks) {
    return checks.some((check) => check.status === "fail");
}
export function statusSymbol(status) {
    if (status === "pass") {
        return "✓";
    }
    if (status === "warn") {
        return "⚠";
    }
    return "✕";
}
export function formatCheck(check) {
    const suffix = check.suggestion ? ` (${check.suggestion})` : "";
    return `${statusSymbol(check.status)} ${check.name}: ${check.message}${suffix}`;
}
//# sourceMappingURL=result.js.map