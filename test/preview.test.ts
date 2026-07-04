import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCommand, previewCommand } from "../src/index.js";

test("preview prints numbered argv entries", async () => {
  const command = await normalizeCommand({
    program: "git",
    args: ["commit", "-m", 'fix "quoted" message'],
    cwd: "C:\\repo"
  });

  assert.equal(previewCommand(command), [
    "program: git",
    "args:",
    '  [0] "commit"',
    '  [1] "-m"',
    '  [2] "fix \\"quoted\\" message"',
    "cwd: C:\\repo",
    "shell: false",
    ""
  ].join("\n"));
});

test("normalizes explicit shell command into shell executable argv", async () => {
  const command = await normalizeCommand({
    shell: {
      dialect: "powershell",
      script: "Get-ChildItem | Select-Object -First 1"
    }
  });

  assert.equal(command.program, "powershell.exe");
  assert.equal(command.shell ? command.shell.dialect : "", "powershell");
  assert.deepEqual(command.args.slice(0, 4), ["-NoLogo", "-NoProfile", "-NonInteractive", "-Command"]);
});
