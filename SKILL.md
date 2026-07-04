---
name: agent-argv
description: Use agent-argv when building, fixing, or reviewing AI agent command execution in Node.js/TypeScript, especially when shell quoting, PowerShell, cmd, bash, JSON arguments, inline scripts, paths with spaces, or command retries are causing failures. Prefer this skill when an agent needs to run external programs predictably, avoid shell parsing by default, preview argv, or replace fragile command strings with structured command objects.
---

# agent-argv

Use `agent-argv` to execute external commands from Node.js/TypeScript agents without asking the model to construct fragile shell strings.

## Core Rule

Prefer structured argv over shell strings.

```ts
import { runAgentCommand } from "agent-argv";

await runAgentCommand({
  program: "git",
  args: ["commit", "-m", 'message with "quotes" and spaces']
});
```

Do not build this unless shell syntax is truly required:

```ts
// Avoid for ordinary commands.
exec('git commit -m "message with \\"quotes\\""');
```

## Decision Rules

Use `program` + `args` when invoking one executable with known arguments:

```ts
await runAgentCommand({
  program: "node",
  args: ["script.js", "--name", 'value with "quotes"', "--json", '{"a":1}']
});
```

Use `stdin` for large or structured input instead of embedding it in command-line arguments:

```ts
await runAgentCommand({
  program: "python",
  args: ["process.py"],
  stdin: JSON.stringify(payload)
});
```

Use `tempScript` instead of long `python -c`, `node -e`, or `powershell -Command` strings:

```ts
await runAgentCommand({
  tempScript: {
    language: "node",
    content: "console.log(JSON.stringify(process.argv.slice(2)))",
    args: ['value with "quotes"', "a&b", "$HOME"]
  }
});
```

Use explicit `shell` only when the command depends on shell features such as pipes, redirection, glob expansion, shell variables, or command chaining:

```ts
await runAgentCommand({
  shell: {
    dialect: "powershell",
    script: "Get-ChildItem | Select-String TODO"
  }
});
```

## Preview Before Risky Runs

For user-visible, destructive, confusing, or previously failing commands, normalize and preview before execution:

```ts
import { normalizeCommand, previewCommand } from "agent-argv";

const command = await normalizeCommand({
  program: "git",
  args: ["commit", "-m", "fix quoting"]
});

console.log(previewCommand(command));
```

Expected preview shape:

```txt
program: git
args:
  [0] "commit"
  [1] "-m"
  [2] "fix quoting"
cwd: C:\repo
shell: false
```

## CLI

Use the CLI when command specs are stored as JSON:

```bash
agent-argv preview command.json
agent-argv run command.json
```

Example `command.json`:

```json
{
  "program": "node",
  "args": ["-e", "console.log(JSON.stringify(process.argv[1]))", "hello \"quoted\" & $value | pipe"]
}
```

## Anti-Patterns To Replace

Replace string concatenation:

```ts
exec(`git commit -m "${message}"`);
```

with argv:

```ts
await runAgentCommand({
  program: "git",
  args: ["commit", "-m", message]
});
```

Replace inline JSON in shell:

```ts
exec(`tool --payload '${JSON.stringify(payload)}'`);
```

with an argv argument or stdin:

```ts
await runAgentCommand({
  program: "tool",
  args: ["--payload", JSON.stringify(payload)]
});
```

## Validation Checklist

Before finishing a change that uses `agent-argv`:

- Verify ordinary commands use `program` + `args`, not `shell`.
- Verify complex input uses `stdin` or `tempScript`.
- Verify explicit shell mode is justified by actual shell syntax.
- Run tests that include spaces, quotes, `$`, `&`, `|`, and JSON-like values.
- Confirm `previewCommand()` output is understandable for debugging.
