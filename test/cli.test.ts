import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

test("cli accepts UTF-8 BOM JSON files", async () => {
  const dir = await mkdtemp(join(tmpdir(), "agent-argv-cli-test-"));
  try {
    const commandPath = join(dir, "command.json");
    const command = {
      program: process.execPath,
      args: ["-e", "console.log(JSON.stringify(process.argv[1]))", "bom & quote \" test"]
    };

    await writeFile(commandPath, `\uFEFF${JSON.stringify(command)}`, "utf8");

    const cliPath = fileURLToPath(new URL("../src/cli.js", import.meta.url));
    const result = spawnSync(process.execPath, [cliPath, "run", commandPath], {
      encoding: "utf8"
    });

    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout.trim()), "bom & quote \" test");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
