#!/usr/bin/env node
import { runChangelog } from "./commands/changelog.js";
import { runDoctor } from "./commands/doctor.js";
import { runPrCheck } from "./commands/prCheck.js";
import { runTriage } from "./commands/triage.js";
function printHelp() {
    console.log(`maintainer-sentinel

Usage:
  maintainer-sentinel doctor [--json]
  maintainer-sentinel triage [--title "..."] [--body "..."] [--file issue.md] [--json]
  maintainer-sentinel pr-check [--title "..."] [--body "..."] [--changed-files file1,file2] [--json]
  maintainer-sentinel changelog --from <git-ref> [--to <git-ref>] [--json] [--markdown]
`);
}
export function main(argv = process.argv.slice(2)) {
    const [command, ...args] = argv;
    if (!command || command === "--help" || command === "-h") {
        printHelp();
        return 0;
    }
    switch (command) {
        case "doctor":
            return runDoctor(args);
        case "triage":
            return runTriage(args);
        case "pr-check":
            return runPrCheck(args);
        case "changelog":
            return runChangelog(args);
        default:
            console.error(`Unknown command: ${command}`);
            printHelp();
            return 1;
    }
}
process.exitCode = main();
//# sourceMappingURL=index.js.map