import { defineStore } from 'pinia'
import { ref } from 'vue'

import { appConfig } from '@/core/config'

export const useAppStore = defineStore('app', () => {
  const appName = ref(appConfig.appName)

  return { appName }
})
