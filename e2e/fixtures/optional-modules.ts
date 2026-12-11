import '@/styles/main.css'

import { createApp } from 'vue'

import { installQuery } from '@/modules/query'
import OptionalModulesFixture from './OptionalModulesFixture.vue'

// Test-only entry point. This page is served by Vite for Playwright and is not
// referenced by index.html, so optional modules never enter the app bundle.
const app = createApp(OptionalModulesFixture)

installQuery(app)
app.mount('#app')
