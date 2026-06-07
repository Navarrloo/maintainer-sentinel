import { execFileSync } from "node:child_process";

export interface ParsedCommit {
  type: string;
  scope?: string;
  breaking: boolean;
  description: string;
  raw: string;
}

export type ChangelogGroups = Record<string, ParsedCommit[]>;

const knownTypes = ["feat", "fix", "docs", "chore", "test", "refactor", "security", "other"] as const;

export function getCommitSubjects(from: string, to = "HEAD", cwd = process.cwd()): string[] {
  let output: string;

  try {
    output = execFileSync("git", ["log", "--format=%s", `${from}..${to}`], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch {
    throw new Error(`Unable to read git commits for range ${from}..${to}. Check that both refs exist.`);
  }

  return output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function parseCommitSubject(subject: string): ParsedCommit {
  const match = /^(?<type>[a-z]+)(?:\((?<scope>[^)]+)\))?(?<breaking>!)?:\s*(?<description>.+)$/i.exec(subject);

  if (!match?.groups) {
    return {
      type: "other",
      breaking: false,
      description: subject,
      raw: subject,
    };
  }

  const normalizedType = match.groups.type.toLowerCase();
  const type = knownTypes.includes(normalizedType as (typeof knownTypes)[number]) ? normalizedType : "other";

  return {
    type,
    scope: match.groups.scope,
    breaking: match.groups.breaking === "!",
    description: match.groups.description.trim(),
    raw: subject,
  };
}

export function groupCommits(subjects: string[]): ChangelogGroups {
  const groups = Object.fromEntries(knownTypes.map((type) => [type, []])) as ChangelogGroups;

  for (const subject of subjects) {
    const parsed = parseCommitSubject(subject);
    groups[parsed.type].push(parsed);
  }

  return groups;
}
