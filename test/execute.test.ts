import test from "node:test";
import assert from "node:assert/strict";
import { runAgentCommand } from "../src/index.js";

test("passes difficult strings as one argv item without shell quoting", async () => {
  const tricky = 'space "quote" $dollar & amp | pipe ` tick {json: true}';
  const result = await runAgentCommand({
    program: process.execPath,
    args: ["-e", "console.log(JSON.stringify(process.argv[1]))", tricky]
  });

  assert.equal(JSON.parse(result.stdout.trim()), tricky);
});

test("passes stdin without shell quoting", async () => {
  const input = '{"message":"hello \\"agent\\"","symbol":"&|$`"}';
  const result = await runAgentCommand({
    program: process.execPath,
    args: ["-e", "process.stdin.pipe(process.stdout)"],
    stdin: input
  });

  assert.equal(result.stdout, input);
});

test("can run a temp node script instead of inline command text", async () => {
  const result = await runAgentCommand({
    tempScript: {
      language: "node",
      content: "console.log(JSON.stringify(process.argv.slice(2)))",
      args: ['value with "quotes"', "a&b", "$HOME"]
    }
  });

  assert.deepEqual(JSON.parse(result.stdout.trim()), ['value with "quotes"', "a&b", "$HOME"]);
});
