import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createTriageSuggestion } from "../src/commands/triage.js";
import { parseIssueFile, suggestLabels } from "../src/core/labels.js";

describe("triage", () => {
  it("suggests bug and needs-repro for vague crash reports", () => {
    const suggestion = suggestLabels({
      title: "Crash when running doctor",
      body: "The CLI throws an error",
    });

    expect(suggestion.suggestedLabels).toContain("bug");
    expect(suggestion.suggestedLabels).toContain("needs-repro");
    expect(suggestion.confidence).toBeGreaterThan(0.5);
  });

  it("keeps ambiguous issue text low confidence", () => {
    const suggestion = suggestLabels({
      title: "Thing",
      body: "It is about the project.",
    });

    expect(suggestion.suggestedLabels).toEqual([]);
    expect(suggestion.confidence).toBeLessThan(0.3);
  });

  it("detects security-related issue text", () => {
    const suggestion = suggestLabels({
      title: "Potential token exposure",
      body: "A secret appears in logs and may expose credentials.",
    });

    expect(suggestion.suggestedLabels).toContain("security");
    expect(suggestion.confidence).toBeGreaterThan(0.4);
  });

  it("parses title and body from an issue markdown file", () => {
    const root = mkdtempSync(join(tmpdir(), "maintainer-sentinel-issue-"));
    const file = join(root, "issue.md");
    writeFileSync(file, "# Documentation typo\n\nREADME example has a typo.");

    const input = parseIssueFile(file);
    const suggestion = suggestLabels(input);

    expect(input.title).toBe("Documentation typo");
    expect(suggestion.suggestedLabels).toContain("documentation");
    expect(suggestion.suggestedLabels).toContain("good-first-issue");
  });

  it("does not treat another flag as a missing option value", () => {
    const suggestion = createTriageSuggestion(["--title", "--json"]);

    expect(suggestion.suggestedLabels).toEqual([]);
    expect(suggestion.confidence).toBe(0);
  });
});
