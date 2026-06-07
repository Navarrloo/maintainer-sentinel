export interface TriageInput {
    title?: string;
    body?: string;
}
export interface TriageSuggestion {
    suggestedLabels: string[];
    confidence: number;
    reason: string;
}
export declare function parseIssueFile(filePath: string): TriageInput;
export declare function suggestLabels(input: TriageInput): TriageSuggestion;
