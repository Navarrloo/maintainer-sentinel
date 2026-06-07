import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createDoctorReport } from "../src/commands/doctor.js";

function makeRepo(name: string): string {
  const root = join(tmpdir(), `maintainer-sentinel-${name}-${Date.now()}-${Math.random()}`);
  mkdirSync(root, { recursive: true });
  return root;
}

function write(root: string, file: string, content = "content"): void {
  const fullPath = join(root, file);
  mkdirSync(join(fullPath, ".."), { recursive: true });
  writeFileSync(fullPath, content);
}

describe("doctor", () => {
  it("fails when critical repository files are missing", () => {
    const root = makeRepo("missing-critical");
    write(root, "package.json", JSON.stringify({ scripts: { test: "vitest", build: "tsc", lint: "biome check ." } }));

    const report = createDoctorReport(root);

    expect(report.healthy).toBe(false);
    expect(report.checks).toContainEqual(
      expect.objectContaining({
        name: "README",
        status: "fail",
      }),
    );
  });

  it("passes critical checks and warns for missing optional maintenance files", () => {
    const root = makeRepo("warnings");
    for (const file of ["README.md", "LICENSE", "CONTRIBUTING.md", "SECURITY.md", "CODE_OF_CONDUCT.md"]) {
      write(root, file);
    }
    write(root, "package.json", JSON.stringify({ scripts: { test: "vitest", build: "tsc", lint: "biome check ." } }));

    const report = createDoctorReport(root);

    expect(report.healthy).toBe(true);
    expect(report.checks.some((check) => check.status === "warn")).toBe(true);
  });

  it("warns when expected package scripts are missing", () => {
    const root = makeRepo("scripts");
    for (const file of ["README.md", "LICENSE", "CONTRIBUTING.md", "SECURITY.md", "CODE_OF_CONDUCT.md"]) {
      write(root, file);
    }
    write(root, "package.json", JSON.stringify({ scripts: { test: "vitest" } }));

    const report = createDoctorReport(root);

    expect(report.checks).toContainEqual(
      expect.objectContaining({
        name: "npm script: build",
        status: "warn",
      }),
    );
  });

  it("warns instead of crashing on invalid package.json", () => {
    const root = makeRepo("invalid-package");
    for (const file of ["README.md", "LICENSE", "CONTRIBUTING.md", "SECURITY.md", "CODE_OF_CONDUCT.md"]) {
      write(root, file);
    }
    write(root, "package.json", "{not valid json");

    const report = createDoctorReport(root);

    expect(report.healthy).toBe(true);
    expect(report.summary.warn).toBeGreaterThan(0);
    expect(report.checks).toContainEqual(
      expect.objectContaining({
        name: "npm script: test",
        status: "warn",
      }),
    );
  });
});
