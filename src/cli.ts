#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { AgentCommand } from "./schema.js";
import { normalizeCommand } from "./normalize.js";
import { previewCommand } from "./preview.js";
import { runAgentCommand } from "./execute.js";

async function main(): Promise<void> {
  const [action, file] = process.argv.slice(2);

  if (!action || !file || !["preview", "run"].includes(action)) {
    usage();
    process.exitCode = 2;
    return;
  }

  const commandText = (await readFile(file, "utf8")).replace(/^\uFEFF/, "");
  const command = JSON.parse(commandText) as AgentCommand;

  if (action === "preview") {
    const normalized = await normalizeCommand(command);
    process.stdout.write(previewCommand(normalized, { includeEnv: true, includeScript: true }));
    return;
  }

  const result = await runAgentCommand(command, { rejectOnNonZeroExit: false });
  process.stdout.write(result.stdout);
  process.stderr.write(result.stderr);
  process.exitCode = result.exitCode ?? 1;
}

function usage(): void {
  process.stderr.write([
    "Usage:",
    "  agent-argv preview command.json",
    "  agent-argv run command.json",
    ""
  ].join("\n"));
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.stack ?? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});
