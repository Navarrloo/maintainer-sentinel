export interface ParsedCommit {
    type: string;
    scope?: string;
    breaking: boolean;
    description: string;
    raw: string;
}
export type ChangelogGroups = Record<string, ParsedCommit[]>;
export declare function getCommitSubjects(from: string, to?: string, cwd?: string): string[];
export declare function parseCommitSubject(subject: string): ParsedCommit;
export declare function groupCommits(subjects: string[]): ChangelogGroups;
