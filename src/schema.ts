export type ShellDialect = "powershell" | "pwsh" | "cmd" | "bash" | "sh";

export type ShellSpec = {
  dialect: ShellDialect;
  script: string;
};

export type TempScriptSpec = {
  language: "powershell" | "cmd" | "bash" | "sh" | "python" | "node";
  content: string;
  args?: string[];
  keep?: boolean;
  dir?: string;
};

export type AgentCommand = {
  program?: string;
  args?: string[];
  cwd?: string;
  env?: Record<string, string | null | undefined>;
  stdin?: string | null;
  shell?: false | ShellSpec;
  tempScript?: TempScriptSpec;
  timeoutMs?: number;
};

export type NormalizedCommand = {
  program: string;
  args: string[];
  cwd?: string;
  env?: Record<string, string | undefined>;
  stdin?: string | null;
  shell: false | ShellSpec;
  timeoutMs?: number;
  cleanupPaths: string[];
};

export type RunOptions = {
  signal?: AbortSignal;
  rejectOnNonZeroExit?: boolean;
};

export type RunResult = {
  command: NormalizedCommand;
  exitCode: number | null;
  signal: NodeJS.Signals | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
};

export type PreviewOptions = {
  includeEnv?: boolean;
  includeScript?: boolean;
};
