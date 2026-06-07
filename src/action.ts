#!/usr/bin/env node
import { runChangelog } from "./commands/changelog.js";
import { runDoctor } from "./commands/doctor.js";
import { runPrCheck } from "./commands/prCheck.js";
import { runTriage } from "./commands/triage.js";
import { appendOption } from "./core/args.js";

function input(name: string): string | undefined {
  const value = process.env[`INPUT_${name.toUpperCase().replaceAll("-", "_")}`];
  return value?.trim() ? value.trim() : undefined;
}

function booleanInput(name: string, fallback: boolean): boolean {
  const value = input(name);
  if (value === undefined) {
    return fallback;
  }

  return value.toLowerCase() === "true";
}

function actionArgs(): string[] {
  const args: string[] = [];

  if (booleanInput("json", false)) {
    args.push("--json");
  }

  return args;
}

function run(): number {
  const mode = input("mode") ?? "doctor";
  const baseArgs = actionArgs();

  switch (mode) {
    case "doctor":
      return runDoctor(baseArgs);
    case "triage":
      return runTriage(
        appendOption(
          appendOption(appendOption(baseArgs, "--title", input("title")), "--body", input("body")),
          "--file",
          input("file"),
        ),
      );
    case "pr-check":
      return runPrCheck(
        appendOption(
          appendOption(appendOption(baseArgs, "--title", input("title")), "--body", input("body")),
          "--changed-files",
          input("changed-files"),
        ),
      );
    case "changelog":
      return runChangelog(appendOption(appendOption(baseArgs, "--from", input("from")), "--to", input("to")));
    default:
      console.error(`Unsupported maintainer-sentinel mode: ${mode}`);
      return 1;
  }
}

const exitCode = run();
process.exitCode = booleanInput("fail-on-error", true) ? exitCode : 0;
