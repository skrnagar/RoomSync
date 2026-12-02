import { ENV_CONFIG } from '@/constants/env';
import type { ApiErrorPayload, AuthTokenProvider, RequestConfig } from '@/types/api';

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: ApiErrorPayload['details'];
  public readonly isNetworkError: boolean;
  public readonly isTimeout: boolean;

  constructor(options: {
    message: string;
    status?: number;
    code?: string;
    details?: ApiErrorPayload['details'];
    isNetworkError?: boolean;
    isTimeout?: boolean;
  }) {
    super(options.message);
    this.name = 'ApiError';
    this.status = options.status ?? 0;
    this.code = options.code ?? 'API_ERROR';
    this.details = options.details;
    this.isNetworkError = options.isNetworkError ?? false;
    this.isTimeout = options.isTimeout ?? false;
  }
}

class RoomSyncApiClient {
  private readonly baseUrl: string;
  private readonly defaultTimeoutMs: number;
  private tokenProvider: AuthTokenProvider | null = null;

  constructor(baseUrl: string, defaultTimeoutMs: number) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.defaultTimeoutMs = defaultTimeoutMs;
  }

  public setTokenProvider(provider: AuthTokenProvider | null): void {
    this.tokenProvider = provider;
  }

  public getBaseUrl(): string {
    return this.baseUrl;
  }

  private buildUrl(path: string, params?: RequestConfig['params']): string {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const fullPath = `${this.baseUrl}${normalizedPath}`;

    if (!params) {
      return fullPath;
    }

    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') {
        searchParams.set(key, String(value));
      }
    }

    const query = searchParams.toString();
    return query ? `${fullPath}?${query}` : fullPath;
  }

  public async request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    body?: unknown,
    config: RequestConfig = {},
  ): Promise<T> {
    const controller = new AbortController();
    const timeoutMs = config.timeoutMs ?? this.defaultTimeoutMs;
    const timeoutId = globalThis.setTimeout(() => controller.abort(), timeoutMs);

    if (config.signal) {
      config.signal.addEventListener('abort', () => controller.abort(), { once: true });
    }

    try {
      const headers: Record<string, string> = {
        Accept: 'application/json',
        ...config.headers,
      };

      if (body !== undefined && !(body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
      }

      if (!config.skipAuth && this.tokenProvider) {
        const token = await this.tokenProvider.getAccessToken();
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }
      }

      const response = await fetch(this.buildUrl(path, config.params), {
        method,
        headers,
        body:
          body === undefined
            ? undefined
            : body instanceof FormData
              ? body
              : JSON.stringify(body),
        signal: controller.signal,
      });

      const contentType = response.headers.get('content-type') ?? '';
      const isJson = contentType.includes('application/json');
      const payload = isJson ? await response.json().catch(() => null) : null;

      if (!response.ok) {
        const errPayload = payload as Partial<ApiErrorPayload> | null;
        throw new ApiError({
          status: response.status,
          code: errPayload?.code ?? `HTTP_${response.status}`,
          message:
            errPayload?.message ??
            `Request failed with status ${response.status} from ${this.baseUrl}.`,
          details: errPayload?.details,
        });
      }

      return payload as T;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new ApiError({
          code: 'REQUEST_TIMEOUT',
          message: `FastAPI request timed out after ${timeoutMs}ms.`,
          isTimeout: true,
        });
      }

      throw new ApiError({
        code: 'NETWORK_ERROR',
        message:
          'Unable to reach the RoomSync FastAPI backend. Ensure VITE_API_BASE_URL is running or enable VITE_DEVELOPMENT_MOCK_MODE.',
        isNetworkError: true,
      });
    } finally {
      globalThis.clearTimeout(timeoutId);
    }
  }

  public get<T>(path: string, config?: RequestConfig): Promise<T> {
    return this.request<T>('GET', path, undefined, config);
  }

  public post<T>(path: string, body?: unknown, config?: RequestConfig): Promise<T> {
    return this.request<T>('POST', path, body, config);
  }

  public patch<T>(path: string, body?: unknown, config?: RequestConfig): Promise<T> {
    return this.request<T>('PATCH', path, body, config);
  }

  public delete<T>(path: string, config?: RequestConfig): Promise<T> {
    return this.request<T>('DELETE', path, undefined, config);
  }
}

export const apiClient = new RoomSyncApiClient(
  ENV_CONFIG.apiBaseUrl,
  ENV_CONFIG.requestTimeoutMs,
);
