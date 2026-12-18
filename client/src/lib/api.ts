export class ApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(status: number, body: unknown) {
    super(`API request failed with status ${status}`)
    this.name = "ApiError"
    this.status = status
    this.body = body
  }
}

/**
 * Fetch JSON from the API. Sends cookies, parses the response body and throws
 * an ApiError for non-2xx responses (the parsed body is kept on the error).
 */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  const res = await fetch(`/api${path}`, {
    ...init,
    headers,
    credentials: "include",
  })

  const text = await res.text()
  const body: unknown = text ? JSON.parse(text) : undefined

  if (!res.ok) throw new ApiError(res.status, body)
  return body as T
}
