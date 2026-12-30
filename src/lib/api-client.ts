export class HttpError extends Error {
  readonly status: number;
  readonly retryAfter: string | null;

  constructor(response: Response) {
    super(`HTTP ${response.status}`);
    this.status = response.status;
    this.retryAfter = response.headers.get("Retry-After");
  }
}

export async function getList<T>(
  url: string,
  signal: AbortSignal,
  isRow: (value: unknown) => value is T,
): Promise<T[]> {
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
  });
  if (!response.ok) throw new HttpError(response);
  const rows: unknown = await response.json();
  if (!Array.isArray(rows) || !rows.every(isRow)) throw new Error("Invalid list response");
  return rows;
}

export function retryRead(failures: number, error: Error) {
  if (failures >= 2) return false;
  if (error instanceof HttpError) {
    return [408, 429, 500, 502, 503, 504].includes(error.status);
  }
  return error instanceof TypeError || error.name === "TimeoutError";
}

export function retryDelay(attempt: number, error: Error) {
  const backoff = 1000 * 2 ** attempt;
  const header = error instanceof HttpError && error.retryAfter;
  if (!header) return backoff;
  const delay = /^\d+$/.test(header) ? Number(header) * 1000 : Date.parse(header) - Date.now();
  return Number.isNaN(delay) ? backoff : Math.min(5000, Math.max(backoff, delay));
}
