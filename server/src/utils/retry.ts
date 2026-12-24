const RETRYABLE_STATUS_CODES = new Set([
  429,
  500,
  502,
  503,
  504,
]);

function isRetryableError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  const apiError = error as {
    status?: number | string;
    code?: number | string;
    message?: string;
  };

  const status = Number(
    apiError.status ?? apiError.code
  );

  if (RETRYABLE_STATUS_CODES.has(status)) {
    return true;
  }

  return /"code"\s*:\s*(429|500|502|503|504)\b/.test(
    apiError.message ?? ""
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) =>
    setTimeout(resolve, ms)
  );
}

export async function withRetry<T>(
  operation: () => Promise<T>,
  maxAttempts = 3
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (
        attempt >= maxAttempts ||
        !isRetryableError(error)
      ) {
        throw error;
      }

      const delay = 1000 * 2 ** (attempt - 1);

      console.warn(
        `[Deskly] Temporary API failure. Retrying in ${delay}ms (${attempt}/${maxAttempts - 1}).`
      );

      await sleep(delay);
    }
  }
}