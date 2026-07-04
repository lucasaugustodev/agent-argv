import { ShellDialect, ShellSpec } from "./schema.js";

export function shellProgram(dialect: ShellDialect): string {
  switch (dialect) {
    case "powershell":
      return "powershell.exe";
    case "pwsh":
      return "pwsh";
    case "cmd":
      return "cmd.exe";
    case "bash":
      return "bash";
    case "sh":
      return "sh";
    default:
      return assertNever(dialect);
  }
}

export function shellArgs(shell: ShellSpec): string[] {
  switch (shell.dialect) {
    case "powershell":
    case "pwsh":
      return ["-NoLogo", "-NoProfile", "-NonInteractive", "-Command", shell.script];
    case "cmd":
      return ["/d", "/s", "/c", shell.script];
    case "bash":
    case "sh":
      return ["-c", shell.script];
    default:
      return assertNever(shell.dialect);
  }
}

function assertNever(value: never): never {
  throw new Error(`Unsupported shell dialect: ${String(value)}`);
}
