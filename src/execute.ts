import { spawn } from "node:child_process";
import { cleanupCommand, normalizeCommand } from "./normalize.js";
import { AgentCommand, RunOptions, RunResult } from "./schema.js";
import { CommandExecutionError } from "./errors.js";

export async function runAgentCommand(command: AgentCommand, options: RunOptions = {}): Promise<RunResult> {
  const normalized = await normalizeCommand(command);
  let timedOut = false;
  let timeout: NodeJS.Timeout | undefined;

  try {
    const result = await new Promise<RunResult>((resolve, reject) => {
      const child = spawn(normalized.program, normalized.args, {
        cwd: normalized.cwd,
        env: { ...process.env, ...normalized.env },
        shell: false,
        windowsHide: true,
        signal: options.signal
      });

      const stdout: Buffer[] = [];
      const stderr: Buffer[] = [];

      child.stdout?.on("data", (chunk: Buffer) => stdout.push(chunk));
      child.stderr?.on("data", (chunk: Buffer) => stderr.push(chunk));
      child.on("error", reject);

      if (normalized.stdin != null) {
        child.stdin?.end(normalized.stdin);
      } else {
        child.stdin?.end();
      }

      if (normalized.timeoutMs != null) {
        timeout = setTimeout(() => {
          timedOut = true;
          child.kill("SIGTERM");
        }, normalized.timeoutMs);
      }

      child.on("close", (exitCode, signal) => {
        if (timeout) {
          clearTimeout(timeout);
        }

        resolve({
          command: normalized,
          exitCode,
          signal,
          stdout: Buffer.concat(stdout).toString("utf8"),
          stderr: Buffer.concat(stderr).toString("utf8"),
          timedOut
        });
      });
    });

    if (options.rejectOnNonZeroExit !== false && result.exitCode !== 0) {
      throw new CommandExecutionError(`Command exited with code ${result.exitCode}.`, {
        exitCode: result.exitCode,
        signal: result.signal,
        stdout: result.stdout,
        stderr: result.stderr
      });
    }

    return result;
  } finally {
    await cleanupCommand(normalized);
  }
}
