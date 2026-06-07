import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { CheckResult } from "./result.js";

interface RepositoryFileCheck {
  name: string;
  path: string;
  type: "file" | "directory";
  critical: boolean;
}

const repositoryChecks: RepositoryFileCheck[] = [
  { name: "README", path: "README.md", type: "file", critical: true },
  { name: "License", path: "LICENSE", type: "file", critical: true },
  { name: "Contributing guide", path: "CONTRIBUTING.md", type: "file", critical: true },
  { name: "Security policy", path: "SECURITY.md", type: "file", critical: true },
  { name: "Code of conduct", path: "CODE_OF_CONDUCT.md", type: "file", critical: true },
  { name: "Changelog", path: "CHANGELOG.md", type: "file", critical: false },
  { name: "Issue templates", path: ".github/ISSUE_TEMPLATE", type: "directory", critical: false },
  { name: "Pull request template", path: ".github/PULL_REQUEST_TEMPLATE.md", type: "file", critical: false },
  { name: "GitHub workflows", path: ".github/workflows", type: "directory", critical: false },
  { name: "Tests", path: "tests", type: "directory", critical: false },
];

function pathMatches(cwd: string, check: RepositoryFileCheck): boolean {
  const absolutePath = join(cwd, check.path);

  if (!existsSync(absolutePath)) {
    return false;
  }

  const stat = statSync(absolutePath);
  return check.type === "file" ? stat.isFile() : stat.isDirectory();
}

export function readPackageScripts(cwd: string): Record<string, string> | undefined {
  const packagePath = join(cwd, "package.json");

  if (!existsSync(packagePath)) {
    return undefined;
  }

  try {
    const packageJson = JSON.parse(readFileSync(packagePath, "utf8")) as {
      scripts?: Record<string, string>;
    };

    return packageJson.scripts ?? {};
  } catch {
    return {};
  }
}

export function runRepositoryHealthChecks(cwd: string): CheckResult[] {
  const checks: CheckResult[] = repositoryChecks.map((check) => {
    const exists = pathMatches(cwd, check);

    if (exists) {
      return {
        name: check.name,
        status: "pass",
        message: `${check.path} exists`,
      };
    }

    return {
      name: check.name,
      status: check.critical ? "fail" : "warn",
      message: `${check.path} is missing`,
      suggestion: `add ${check.path}`,
    };
  });

  const scripts = readPackageScripts(cwd);

  if (scripts === undefined) {
    checks.push({
      name: "package.json",
      status: "warn",
      message: "package.json is missing, so npm scripts could not be checked",
      suggestion: "add package.json with build, test, and lint scripts",
    });
    return checks;
  }

  for (const scriptName of ["test", "build", "lint"]) {
    checks.push({
      name: `npm script: ${scriptName}`,
      status: scripts[scriptName] ? "pass" : "warn",
      message: scripts[scriptName]
        ? `package.json defines "${scriptName}"`
        : `package.json does not define "${scriptName}"`,
      suggestion: scripts[scriptName] ? undefined : `add npm run ${scriptName}`,
    });
  }

  return checks;
}
