<script setup lang="ts">
import { Sparkles } from '@lucide/vue'
import { RouterLink, RouterView } from 'vue-router'

import ThemeToggle from '@/shared/components/ui/ThemeToggle.vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
</script>

<template>
  <div class="flex min-h-screen flex-col bg-background text-foreground">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:border focus:border-border focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-md"
    >
      Skip to content
    </a>

    <header class="border-b border-border bg-background/80 backdrop-blur">
      <div class="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-4">
        <RouterLink to="/" class="flex items-center gap-2 font-semibold text-foreground">
          <Sparkles class="size-5 text-primary" aria-hidden="true" />
          <span>{{ appStore.appName }}</span>
        </RouterLink>

        <div class="flex items-center gap-1">
          <nav aria-label="Main navigation">
            <RouterLink
              to="/"
              class="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              Home
            </RouterLink>
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>

    <main
      id="main-content"
      tabindex="-1"
      class="mx-auto w-full max-w-5xl flex-1 px-6 py-12 focus:outline-hidden"
    >
      <RouterView />
    </main>

    <footer class="border-t border-border px-6 py-6 text-center text-sm text-muted-foreground">
      Vue Starter · Phase 6 — Quality &amp; Integration
    </footer>
  </div>
</template>
