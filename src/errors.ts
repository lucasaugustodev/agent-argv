export class AgentArgvError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AgentArgvError";
  }
}

export class CommandValidationError extends AgentArgvError {
  constructor(message: string) {
    super(message);
    this.name = "CommandValidationError";
  }
}

export class CommandExecutionError extends AgentArgvError {
  readonly exitCode: number | null;
  readonly signal: NodeJS.Signals | null;
  readonly stdout: string;
  readonly stderr: string;

  constructor(message: string, details: {
    exitCode: number | null;
    signal: NodeJS.Signals | null;
    stdout: string;
    stderr: string;
  }) {
    super(message);
    this.name = "CommandExecutionError";
    this.exitCode = details.exitCode;
    this.signal = details.signal;
    this.stdout = details.stdout;
    this.stderr = details.stderr;
  }
}
