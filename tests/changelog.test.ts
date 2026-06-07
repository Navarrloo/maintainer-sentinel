import { describe, expect, it } from "vitest";
import { groupCommits, parseCommitSubject } from "../src/core/git.js";
import { renderChangelogMarkdown } from "../src/core/markdown.js";

describe("changelog", () => {
  it("parses conventional commit subjects", () => {
    expect(parseCommitSubject("feat(cli): add doctor command")).toEqual({
      type: "feat",
      scope: "cli",
      breaking: false,
      description: "add doctor command",
      raw: "feat(cli): add doctor command",
    });
  });

  it("groups conventional commits and falls back to other", () => {
    const groups = groupCommits([
      "feat: add triage command",
      "fix: handle empty body",
      "security: document reporting",
      "plain commit subject",
    ]);

    expect(groups.feat).toHaveLength(1);
    expect(groups.fix).toHaveLength(1);
    expect(groups.security).toHaveLength(1);
    expect(groups.other).toHaveLength(1);
  });

  it("renders grouped changelog markdown", () => {
    const markdown = renderChangelogMarkdown(
      groupCommits(["feat(cli): add doctor command", "docs: add examples", "plain commit subject"]),
    );

    expect(markdown).toContain("## Features");
    expect(markdown).toContain("**cli:** add doctor command");
    expect(markdown).toContain("## Documentation");
    expect(markdown).toContain("## Other");
  });

  it("renders a clear message for an empty changelog range", () => {
    const markdown = renderChangelogMarkdown(groupCommits([]));

    expect(markdown).toContain("No commits found for the selected range.");
  });
});
