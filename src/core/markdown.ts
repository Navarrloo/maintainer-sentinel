import type { ChangelogGroups } from "./git.js";

const headings: Record<string, string> = {
  feat: "Features",
  fix: "Fixes",
  docs: "Documentation",
  chore: "Maintenance",
  test: "Tests",
  refactor: "Refactors",
  security: "Security",
  other: "Other",
};

export function renderChangelogMarkdown(groups: ChangelogGroups): string {
  const sections: string[] = ["# Release Notes"];

  for (const [type, commits] of Object.entries(groups)) {
    if (commits.length === 0) {
      continue;
    }

    sections.push(`\n## ${headings[type] ?? type}`);

    for (const commit of commits) {
      const scope = commit.scope ? `**${commit.scope}:** ` : "";
      const breaking = commit.breaking ? " **BREAKING**" : "";
      sections.push(`- ${scope}${commit.description}${breaking}`);
    }
  }

  if (sections.length === 1) {
    sections.push("\nNo commits found for the selected range.");
  }

  return sections.join("\n");
}
