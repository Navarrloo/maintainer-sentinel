import { readOption } from "../core/args.js";
import { type ChangelogGroups, getCommitSubjects, groupCommits } from "../core/git.js";
import { renderChangelogMarkdown } from "../core/markdown.js";

export interface ChangelogReport {
  from: string;
  to: string;
  groups: ChangelogGroups;
  markdown: string;
}

export function createChangelogReport(args: string[], cwd = process.cwd()): ChangelogReport {
  const from = readOption(args, "--from");
  const to = readOption(args, "--to") ?? "HEAD";

  if (!from) {
    throw new Error("Missing required --from <git-ref> argument.");
  }

  const subjects = getCommitSubjects(from, to, cwd);
  const groups = groupCommits(subjects);
  const markdown = renderChangelogMarkdown(groups);

  return {
    from,
    to,
    groups,
    markdown,
  };
}

export function runChangelog(args: string[], cwd = process.cwd()): number {
  try {
    const report = createChangelogReport(args, cwd);

    if (args.includes("--json")) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(report.markdown);
    }

    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown changelog error";
    console.error(`changelog failed: ${message}`);
    return 1;
  }
}
