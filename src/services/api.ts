/**
 * Small HTTP client for the existing Botsplanet backend.
 * Set EXPO_PUBLIC_API_URL (for example in a .env file) to the backend base URL.
 */
const BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

/** True when a backend address is set, so requests can be made. */
export const isApiConfigured = BASE_URL.length > 0;

export type ApiResponse<T> = {
  status: number;
  data: T;
  /** Response headers, with lower-case names. */
  headers: Record<string, string>;
};

/** Error data the backend sends, for example `{ message, error }`. */
export type ApiErrorData = {
  message?: string;
  error?: string;
};

export class ApiError extends Error {
  status: number;
  data: ApiErrorData;

  constructor(message: string, status: number, data: ApiErrorData = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export type RequestOptions = {
  headers?: Record<string, string>;
  params?: Record<string, string>;
};

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

async function request<T>(
  method: Method,
  path: string,
  body?: unknown,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  if (!BASE_URL) {
    throw new ApiError('The server address is not configured.', 0, {
      message: 'The server address is not configured.',
    });
  }

  const query = options.params ? `?${new URLSearchParams(options.params).toString()}` : '';
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}${query}`, {
      method,
      headers: {
        Accept: 'application/json',
        // FormData sets its own multipart Content-Type with the boundary.
        ...(body !== undefined && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Network error', 0, {
      message: 'Unable to reach the server. Check your connection and try again.',
    });
  }

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const errorData = (data ?? {}) as ApiErrorData;
    throw new ApiError(errorData.message ?? `Request failed (${response.status})`, response.status, errorData);
  }

  const headers: Record<string, string> = {};
  response.headers.forEach((value, key) => {
    headers[key.toLowerCase()] = value;
  });

  return { status: response.status, data: data as T, headers };
}

const api = {
  get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, undefined, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>('POST', path, body, options),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>('PUT', path, body, options),
  delete: <T>(path: string, options?: RequestOptions) => request<T>('DELETE', path, undefined, options),
};

export default api;
