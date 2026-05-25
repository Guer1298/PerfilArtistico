type LogPayload = Record<string, unknown> | string | undefined;

function write(level: "info" | "warn" | "error", message: string, payload?: LogPayload) {
  if (process.env.NODE_ENV === "test" && level !== "error") {
    return;
  }

  const line = payload
    ? `[${level}] ${message} ${typeof payload === "string" ? payload : JSON.stringify(payload)}`
    : `[${level}] ${message}`;

  if (level === "error") {
    console.error(line);
    return;
  }

  if (level === "warn") {
    console.warn(line);
    return;
  }

  console.info(line);
}

export const logger = {
  info: (message: string, payload?: LogPayload) => write("info", message, payload),
  warn: (message: string, payload?: LogPayload) => write("warn", message, payload),
  error: (message: string, payload?: LogPayload) => write("error", message, payload)
};
