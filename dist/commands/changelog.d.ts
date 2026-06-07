import { type ChangelogGroups } from "../core/git.js";
export interface ChangelogReport {
    from: string;
    to: string;
    groups: ChangelogGroups;
    markdown: string;
}
export declare function createChangelogReport(args: string[], cwd?: string): ChangelogReport;
export declare function runChangelog(args: string[], cwd?: string): number;
