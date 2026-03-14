/**
 * Retry utility with exponential backoff + jitter.
 * Pattern: 3 retries, 1s → 2s → 4s, retry on 500/502/503/504 + network errors.
 */

const RETRYABLE_STATUS_CODES = new Set([500, 502, 503, 504]);

type RetryOptions = {
  maxRetries?: number;
  baseDelay?: number;
  onRetry?: (attempt: number, error: unknown) => void;
};

function isRetryableError(error: unknown): boolean {
  if (error instanceof TypeError && error.message.includes("fetch"))
    return true;
  if (
    error &&
    typeof error === "object" &&
    "status" in error &&
    typeof (error as { status: number }).status === "number"
  ) {
    return RETRYABLE_STATUS_CODES.has((error as { status: number }).status);
  }
  return false;
}

function jitter(delay: number): number {
  return delay + Math.random() * delay * 0.3;
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {},
): Promise<T> {
  const { maxRetries = 3, baseDelay = 1000, onRetry } = options;

  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt === maxRetries || !isRetryableError(error)) {
        throw error;
      }
      const delay = jitter(baseDelay * Math.pow(2, attempt));
      onRetry?.(attempt + 1, error);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastError;
}

/**
 * Wrapper for Supabase operations. Checks the `error` field on the response
 * and throws retryable errors, returns data on success.
 */
export async function withSupabaseRetry<T>(
  fn: () => Promise<{
    data: T;
    error: { status?: number; message: string } | null;
  }>,
  options: RetryOptions = {},
): Promise<T> {
  const { maxRetries = 3, baseDelay = 1000, onRetry } = options;

  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const result = await fn();
    if (!result.error) return result.data;

    lastError = result.error;
    const status = result.error.status ?? 0;
    if (attempt === maxRetries || !RETRYABLE_STATUS_CODES.has(status)) {
      throw result.error;
    }
    const delay = jitter(baseDelay * Math.pow(2, attempt));
    onRetry?.(attempt + 1, result.error);
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
  throw lastError;
}
