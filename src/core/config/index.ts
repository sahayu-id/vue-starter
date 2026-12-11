export interface AppConfig {
  readonly appName: string
  readonly apiBaseUrl: string
}

const DEFAULT_APP_NAME = 'Vue Starter'
const DEFAULT_API_BASE_URL = '/api'

function readEnv(value: string | undefined): string | undefined {
  const normalized = value?.trim()
  return normalized || undefined
}

function resolveApiBaseUrl(value: string | undefined): string {
  const normalized = readEnv(value) ?? DEFAULT_API_BASE_URL

  if (!normalized.startsWith('/') && !/^https?:\/\//i.test(normalized)) {
    throw new Error('VITE_API_BASE_URL must be an absolute http(s) URL or a root-relative path.')
  }

  return normalized
}

export const appConfig: AppConfig = {
  appName: readEnv(import.meta.env.VITE_APP_NAME) ?? DEFAULT_APP_NAME,
  apiBaseUrl: resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL),
}
