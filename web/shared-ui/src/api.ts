export type ApiError = Error & { status?: number }

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  const data = await response.json().catch(() => ({ error: 'Invalid server response' }))

  if (!response.ok) {
    const error = new Error(data.error ?? `Request failed (${response.status})`) as ApiError
    error.status = response.status
    throw error
  }

  return data as T
}
