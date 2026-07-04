import { rm } from "node:fs/promises";
import { AgentCommand, NormalizedCommand } from "./schema.js";
import { CommandValidationError } from "./errors.js";
import { materializeTempScript } from "./temp-script.js";
import { shellArgs, shellProgram } from "./shell.js";

export async function normalizeCommand(command: AgentCommand): Promise<NormalizedCommand> {
  validateCommandShape(command);

  if (command.tempScript) {
    const materialized = await materializeTempScript(command.tempScript);
    return {
      program: materialized.program,
      args: materialized.args,
      cwd: command.cwd,
      env: normalizeEnv(command.env),
      stdin: command.stdin,
      shell: false,
      timeoutMs: command.timeoutMs,
      cleanupPaths: materialized.cleanupPaths
    };
  }

  if (command.shell) {
    return {
      program: shellProgram(command.shell.dialect),
      args: shellArgs(command.shell),
      cwd: command.cwd,
      env: normalizeEnv(command.env),
      stdin: command.stdin,
      shell: command.shell,
      timeoutMs: command.timeoutMs,
      cleanupPaths: []
    };
  }

  if (!command.program) {
    throw new CommandValidationError("Command requires program, shell, or tempScript.");
  }

  return {
    program: command.program,
    args: command.args ?? [],
    cwd: command.cwd,
    env: normalizeEnv(command.env),
    stdin: command.stdin,
    shell: false,
    timeoutMs: command.timeoutMs,
    cleanupPaths: []
  };
}

export async function cleanupCommand(command: NormalizedCommand): Promise<void> {
  await Promise.all(command.cleanupPaths.map((path) => rm(path, { recursive: true, force: true })));
}

function validateCommandShape(command: AgentCommand): void {
  const modes = [
    Boolean(command.program),
    Boolean(command.shell),
    Boolean(command.tempScript)
  ].filter(Boolean).length;

  if (modes !== 1) {
    throw new CommandValidationError("Command must use exactly one of program, shell, or tempScript.");
  }

  if (command.args && !command.program) {
    throw new CommandValidationError("args can only be used with program. Use tempScript.args for temp scripts.");
  }

  if (command.program && command.program.trim() === "") {
    throw new CommandValidationError("program cannot be empty.");
  }

  if (command.args?.some((arg) => typeof arg !== "string")) {
    throw new CommandValidationError("Every arg must be a string.");
  }
}

function normalizeEnv(env: AgentCommand["env"]): Record<string, string | undefined> | undefined {
  if (!env) {
    return undefined;
  }

  const normalized: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(env)) {
    normalized[key] = value == null ? undefined : value;
  }
  return normalized;
}
