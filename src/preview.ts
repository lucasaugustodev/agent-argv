import { NormalizedCommand, PreviewOptions } from "./schema.js";

export function previewCommand(command: NormalizedCommand, options: PreviewOptions = {}): string {
  const lines = [
    `program: ${command.program}`,
    "args:"
  ];

  command.args.forEach((arg, index) => {
    lines.push(`  [${index}] ${visible(arg)}`);
  });

  lines.push(`cwd: ${command.cwd ?? process.cwd()}`);
  lines.push(`shell: ${command.shell === false ? "false" : command.shell.dialect}`);

  if (command.stdin != null) {
    lines.push(`stdin: ${command.stdin.length} chars`);
  }

  if (command.timeoutMs != null) {
    lines.push(`timeoutMs: ${command.timeoutMs}`);
  }

  if (options.includeEnv && command.env) {
    lines.push("env:");
    for (const [key, value] of Object.entries(command.env).sort(([a], [b]) => a.localeCompare(b))) {
      lines.push(`  ${key}=${value ?? "<unset>"}`);
    }
  }

  if (options.includeScript && command.shell !== false) {
    lines.push("script:");
    lines.push(command.shell.script);
  }

  return `${lines.join("\n")}\n`;
}

function visible(value: string): string {
  return JSON.stringify(value);
}
