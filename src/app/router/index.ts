import { createRouter, createWebHistory, type Router, type RouterHistory } from 'vue-router'

import { appConfig } from '@/core/config'
import { reportError } from '@/app/errors'
import { appRoutes } from './routes'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
  }
}

export function createAppRouter(
  history: RouterHistory = createWebHistory(import.meta.env.BASE_URL),
): Router {
  const router = createRouter({
    history,
    routes: appRoutes,
    scrollBehavior: () => ({ top: 0 }),
  })

  router.onError((error) => reportError(error, 'router'))

  router.afterEach((to) => {
    if (typeof document === 'undefined') {
      return
    }

    document.title = to.meta.title ? `${to.meta.title} | ${appConfig.appName}` : appConfig.appName
  })

  return router
}
