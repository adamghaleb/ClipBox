type LogLevel = "error" | "warn" | "info" | "debug";

function shouldLog(level: LogLevel): boolean {
  // In development, log everything. In production, only errors.
  if (process.env.NODE_ENV === "development") return true;
  return level === "error";
}

export function logError(context: string, error: unknown): void {
  if (shouldLog("error")) {
    console.error(`[${context}]`, error);
  }
  // TODO: In production, send to Sentry/LogRocket
}

export function logWarn(context: string, message: string): void {
  if (shouldLog("warn")) {
    console.warn(`[${context}]`, message);
  }
}

export function logInfo(context: string, message: string): void {
  if (shouldLog("info")) {
    console.info(`[${context}]`, message);
  }
}
