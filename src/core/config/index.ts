export interface AppConfig {
  readonly appName: string
}

const DEFAULT_APP_NAME = 'Vue Starter'

export const appConfig: AppConfig = {
  appName: import.meta.env.VITE_APP_NAME?.trim() || DEFAULT_APP_NAME,
}
