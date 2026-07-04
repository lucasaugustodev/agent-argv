import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { TempScriptSpec } from "./schema.js";

type TempScriptMaterialized = {
  program: string;
  args: string[];
  cleanupPaths: string[];
};

const EXTENSIONS: Record<TempScriptSpec["language"], string> = {
  powershell: "ps1",
  cmd: "cmd",
  bash: "sh",
  sh: "sh",
  python: "py",
  node: "js"
};

export async function materializeTempScript(spec: TempScriptSpec): Promise<TempScriptMaterialized> {
  const baseDir = spec.dir ?? tmpdir();
  const dir = await mkdtemp(join(baseDir, "agent-argv-"));
  const extension = EXTENSIONS[spec.language];
  const scriptPath = join(dir, `script.${extension}`);
  await writeFile(scriptPath, spec.content, "utf8");

  return {
    program: scriptProgram(spec.language),
    args: [...scriptProgramArgs(spec.language, scriptPath), ...(spec.args ?? [])],
    cleanupPaths: spec.keep ? [] : [dir]
  };
}

function scriptProgram(language: TempScriptSpec["language"]): string {
  switch (language) {
    case "powershell":
      return "powershell.exe";
    case "cmd":
      return "cmd.exe";
    case "bash":
      return "bash";
    case "sh":
      return "sh";
    case "python":
      return "python";
    case "node":
      return "node";
    default:
      return assertNever(language);
  }
}

function scriptProgramArgs(language: TempScriptSpec["language"], scriptPath: string): string[] {
  switch (language) {
    case "powershell":
      return ["-NoLogo", "-NoProfile", "-NonInteractive", "-File", scriptPath];
    case "cmd":
      return ["/d", "/s", "/c", scriptPath];
    case "bash":
    case "sh":
    case "python":
    case "node":
      return [scriptPath];
    default:
      return assertNever(language);
  }
}

function assertNever(value: never): never {
  throw new Error(`Unsupported temp script language: ${String(value)}`);
}
