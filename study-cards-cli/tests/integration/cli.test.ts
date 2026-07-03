import { describe, it, expect } from "vitest";
import { execSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const cliPath = resolve(__dirname, "../../src/cli/index.ts");
const fixturesDir = resolve(__dirname, "../../test-fixtures");

function runCli(input: string, args: string[]): { stdout: string; stderr: string; exitCode: number } {
  const tsxCmd = resolve(__dirname, "../../node_modules/.bin/tsx.cmd");
  const cmd = `"${tsxCmd}" "${cliPath}" ${args.join(" ")}`;
  try {
    const stdout = execSync(cmd, {
      input,
      encoding: "utf-8",
      timeout: 10000,
      shell: true,
      env: { ...process.env, CI: "true" },
    });
    return { stdout, stderr: "", exitCode: 0 };
  } catch (e: any) {
    const stderr = e.stderr ? (Buffer.isBuffer(e.stderr) ? e.stderr.toString() : e.stderr) : "";
    const stdout = e.stdout ? (Buffer.isBuffer(e.stdout) ? e.stdout.toString() : e.stdout) : "";
    return { stdout, stderr, exitCode: e.status ?? 1 };
  }
}

describe("CLI integration", () => {
  it("rejects non-existent file", () => {
    const { stderr, exitCode } = runCli("", ["nonexistent.md"]);
    expect(exitCode).toBe(1);
    expect(stderr).toContain("Error");
  });

  it("rejects empty file", () => {
    const { stderr, exitCode } = runCli("", [resolve(fixturesDir, "empty.md")]);
    expect(exitCode).toBe(1);
    expect(stderr).toContain("Error");
  });

  it("rejects file with no valid questions", () => {
    const { stderr, exitCode } = runCli("", [resolve(fixturesDir, "no-questions.md")]);
    expect(exitCode).toBe(1);
    expect(stderr).toContain("Error");
  });

  it("runs two rounds with failed questions retried", () => {
    const samplePath = resolve(fixturesDir, "sample-questions.md");
    const lines = [
      "Paris",   // Q1 correct
      "",         // Enter to continue
      "X",        // Q2 incorrect
      "",         // Enter to continue
      "Y",        // Q3 incorrect
      "",         // Enter to continue → round 2 starts
      "4",        // Q2 correct this time
      "",         // Enter to continue
      "JavaScript", // Q3 correct
      "",         // Enter to continue → summary
    ];
    const input = lines.join("\n");
    const { stdout, exitCode } = runCli(input, [samplePath]);
    expect(exitCode).toBe(0);
    expect(stdout).toContain("Correcto");
    expect(stdout).toContain("Incorrecto");
    expect(stdout).toContain("Segunda ronda");
    expect(stdout).toContain("Resumen final");
  });
});
