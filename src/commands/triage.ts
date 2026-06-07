import { readOption } from "../core/args.js";
import { type TriageInput, parseIssueFile, suggestLabels } from "../core/labels.js";

export function createTriageSuggestion(args: string[]): ReturnType<typeof suggestLabels> {
  const file = readOption(args, "--file");
  const input: TriageInput = file
    ? parseIssueFile(file)
    : {
        title: readOption(args, "--title"),
        body: readOption(args, "--body"),
      };

  return suggestLabels(input);
}

export function runTriage(args: string[]): number {
  try {
    const suggestion = createTriageSuggestion(args);

    if (args.includes("--json")) {
      console.log(JSON.stringify(suggestion, null, 2));
    } else {
      const labels = suggestion.suggestedLabels.length > 0 ? suggestion.suggestedLabels.join(", ") : "none";
      console.log(`Suggested labels: ${labels}`);
      console.log(`Confidence: ${suggestion.confidence.toFixed(2)}`);
      console.log(`Reason: ${suggestion.reason}`);
    }

    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown triage error";
    console.error(`triage failed: ${message}`);
    return 1;
  }
}
