import { readFileSync } from "node:fs";
const labelRules = [
    {
        label: "security",
        keywords: [/security/i, /vulnerab/i, /\bcve\b/i, /token/i, /secret/i, /credential/i, /xss/i, /csrf/i],
        reason: "security-sensitive language was found",
    },
    {
        label: "bug",
        keywords: [/bug/i, /crash/i, /error/i, /throws?/i, /exception/i, /broken/i, /fails?/i, /regression/i],
        reason: "failure or regression language was found",
    },
    {
        label: "feature",
        keywords: [/feature/i, /enhancement/i, /request/i, /\badd\b/i, /support/i, /would like/i],
        reason: "feature request language was found",
    },
    {
        label: "question",
        keywords: [/\bhow\b/i, /question/i, /help/i, /can i/i, /usage/i],
        reason: "question or usage language was found",
    },
    {
        label: "documentation",
        keywords: [/\bdocs?\b/i, /documentation/i, /readme/i, /typo/i, /example/i],
        reason: "documentation language was found",
    },
    {
        label: "maintenance",
        keywords: [/dependency/i, /\bdeps\b/i, /ci/i, /workflow/i, /build/i, /lint/i, /refactor/i, /cleanup/i],
        reason: "maintenance or repository upkeep language was found",
    },
    {
        label: "good-first-issue",
        keywords: [/typo/i, /small/i, /simple/i, /beginner/i, /good first/i],
        reason: "small or beginner-friendly language was found",
    },
];
function hasReproductionDetails(text) {
    return /repro|steps|expected|actual|version|environment|minimal/i.test(text);
}
export function parseIssueFile(filePath) {
    const content = readFileSync(filePath, "utf8").trim();
    if (!content) {
        return {};
    }
    const lines = content.split(/\r?\n/);
    const headingIndex = lines.findIndex((line) => line.trim().startsWith("# "));
    if (headingIndex >= 0) {
        return {
            title: lines[headingIndex].replace(/^#\s+/, "").trim(),
            body: lines
                .slice(headingIndex + 1)
                .join("\n")
                .trim(),
        };
    }
    return {
        title: lines[0]?.trim(),
        body: lines.slice(1).join("\n").trim(),
    };
}
export function suggestLabels(input) {
    const text = `${input.title ?? ""}\n${input.body ?? ""}`.trim();
    if (!text) {
        return {
            suggestedLabels: [],
            confidence: 0,
            reason: "No issue title or body was provided.",
        };
    }
    const labels = [];
    const reasons = [];
    for (const rule of labelRules) {
        if (rule.keywords.some((keyword) => keyword.test(text))) {
            labels.push(rule.label);
            reasons.push(rule.reason);
        }
    }
    if (labels.includes("bug") && !hasReproductionDetails(text)) {
        labels.push("needs-repro");
        reasons.push("bug report does not appear to include reproduction details");
    }
    const uniqueLabels = [...new Set(labels)];
    if (uniqueLabels.length === 0) {
        return {
            suggestedLabels: [],
            confidence: 0.15,
            reason: "No strong deterministic label signals were found.",
        };
    }
    const confidence = Math.min(0.95, 0.35 + uniqueLabels.length * 0.15);
    return {
        suggestedLabels: uniqueLabels,
        confidence: Number(confidence.toFixed(2)),
        reason: [...new Set(reasons)].join("; "),
    };
}
//# sourceMappingURL=labels.js.map