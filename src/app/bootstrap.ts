import { createPinia, type Pinia } from 'pinia'
import { createApp, type App as VueApplication } from 'vue'
import type { Router } from 'vue-router'

import App from '@/App.vue'
import { reportError } from '@/app/errors'
import { createAppRouter } from '@/app/router'
import { useThemeStore } from '@/stores/theme'

export interface ApplicationContext {
  app: VueApplication
  pinia: Pinia
  router: Router
}

export function createApplication(router: Router = createAppRouter()): ApplicationContext {
  const app = createApp(App)
  const pinia = createPinia()

  app.use(pinia)
  app.use(router)
  useThemeStore(pinia).initialize()

  app.config.errorHandler = (error, _instance, info) => {
    reportError(error, `vue:${info}`)
  }

  return { app, pinia, router }
}

export function bootstrap(): void {
  const { app } = createApplication()
  app.mount('#app')
}
