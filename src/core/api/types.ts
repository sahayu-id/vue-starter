export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS'

export type QueryValue = string | number | boolean | null | undefined

export type QueryParams = Record<string, QueryValue | readonly QueryValue[]>

export type ApiResponseType = 'json' | 'text' | 'blob' | 'arrayBuffer' | 'none'

export interface ApiRequestOptions extends Omit<RequestInit, 'body' | 'method' | 'signal'> {
  method?: HttpMethod
  body?: unknown
  params?: QueryParams
  timeoutMs?: number
  signal?: AbortSignal
  responseType?: ApiResponseType
}

export type ApiRequestOptionsWithoutBody = Omit<ApiRequestOptions, 'body' | 'method'>

export interface ApiClientOptions {
  baseUrl: string
  fetch?: typeof fetch
  timeoutMs?: number
  headers?: HeadersInit
  credentials?: RequestCredentials
}

export interface ApiClient {
  request: <T>(path: string, options?: ApiRequestOptions) => Promise<T>
  get: <T>(path: string, options?: ApiRequestOptionsWithoutBody) => Promise<T>
  delete: <T>(path: string, options?: ApiRequestOptionsWithoutBody) => Promise<T>
  post: <T>(path: string, body?: unknown, options?: ApiRequestOptionsWithoutBody) => Promise<T>
  put: <T>(path: string, body?: unknown, options?: ApiRequestOptionsWithoutBody) => Promise<T>
  patch: <T>(path: string, body?: unknown, options?: ApiRequestOptionsWithoutBody) => Promise<T>
}
