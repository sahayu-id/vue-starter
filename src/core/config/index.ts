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

  const rootRelative = normalized.startsWith('/') && !normalized.startsWith('//')
  const absolute = /^https?:\/\/[^/?#]/i.test(normalized)

  // Check the original spelling before URL parsing can repair malformed input.
  if ((rootRelative || absolute) && !/[\s\p{Cc}\\]|%(?![\da-f]{2})/iu.test(normalized)) {
    try {
      const url = new URL(normalized, rootRelative ? 'https://localhost' : undefined)
      if (!url.username && !url.password) {
        return normalized
      }
    } catch {
      // Use the same configuration error without echoing the supplied value.
    }
  }

  throw new Error(
    'VITE_API_BASE_URL must be an absolute HTTP(S) URL without credentials or a root-relative path.',
  )
}

export const appConfig: AppConfig = {
  appName: readEnv(import.meta.env.VITE_APP_NAME) ?? DEFAULT_APP_NAME,
  apiBaseUrl: resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL),
}
