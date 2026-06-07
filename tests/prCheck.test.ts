import { describe, expect, it } from "vitest";
import { createPrCheckReport, evaluatePr } from "../src/commands/prCheck.js";

describe("pr-check", () => {
  it("fails missing PR title and body", () => {
    const report = evaluatePr({ changedFiles: [] });

    expect(report.ok).toBe(false);
    expect(report.checks).toContainEqual(expect.objectContaining({ name: "PR title", status: "fail" }));
    expect(report.checks).toContainEqual(expect.objectContaining({ name: "PR body", status: "fail" }));
  });

  it("warns when source changes do not include tests", () => {
    const report = evaluatePr({
      title: "fix doctor JSON output",
      body: "Fixes JSON output handling and describes manual verification.",
      changedFiles: ["src/commands/doctor.ts"],
    });

    expect(report.ok).toBe(true);
    expect(report.checks).toContainEqual(
      expect.objectContaining({
        name: "Tests for source changes",
        status: "warn",
      }),
    );
  });

  it("passes source change test check when tests are included", () => {
    const report = evaluatePr({
      title: "fix doctor JSON output",
      body: "Fixes JSON output handling and includes regression coverage.",
      changedFiles: ["src/commands/doctor.ts", "tests/doctor.test.ts", "CHANGELOG.md"],
    });

    expect(report.checks).toContainEqual(
      expect.objectContaining({
        name: "Tests for source changes",
        status: "pass",
      }),
    );
  });

  it("warns for security-sensitive changes without a security note", () => {
    const report = evaluatePr({
      title: "update workflow permissions",
      body: "Updates the CI workflow for the project.",
      changedFiles: [".github/workflows/ci.yml"],
    });

    expect(report.checks).toContainEqual(
      expect.objectContaining({
        name: "Security-sensitive changes",
        status: "warn",
      }),
    );
  });

  it("warns when public-facing command changes do not include docs", () => {
    const report = evaluatePr({
      title: "feat triage file input",
      body: "Adds issue file input support for the triage command.",
      changedFiles: ["src/commands/triage.ts", "tests/triage.test.ts"],
    });

    expect(report.checks).toContainEqual(
      expect.objectContaining({
        name: "Documentation for public-facing changes",
        status: "warn",
      }),
    );
  });

  it("does not treat another flag as a missing PR title value", () => {
    const report = createPrCheckReport([
      "--title",
      "--body",
      "This body is long enough to be meaningful for the PR check.",
    ]);

    expect(report.checks).toContainEqual(expect.objectContaining({ name: "PR title", status: "fail" }));
  });
});
