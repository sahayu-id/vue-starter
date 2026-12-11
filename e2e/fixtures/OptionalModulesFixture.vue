<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed, ref } from 'vue'

import { api, isApiError } from '@/core/api'
import { AppToaster, notify } from '@/modules/notifications'
import { Button } from '@/shared/components/ui'

interface FixtureItem {
  id: number
  name: string
}

const queryEnabled = ref(false)
const plainResult = ref('')
const theme = ref<'light' | 'dark'>(
  document.documentElement.classList.contains('dark') ? 'dark' : 'light',
)

const query = useQuery({
  queryKey: ['fixture-item'],
  queryFn: ({ signal }) => api.get<FixtureItem>('/items/1', { signal }),
  enabled: queryEnabled,
})

const queryState = computed(() => {
  if (query.isPending.value) {
    return 'Query loading'
  }

  if (query.isError.value) {
    const error = query.error.value

    return isApiError(error)
      ? `Query error: ${error.kind}${error.status === undefined ? '' : ` ${error.status}`}`
      : `Query error: ${error instanceof Error ? error.message : String(error)}`
  }

  return `Query item: ${query.data.value?.name ?? ''}`
})

async function loadItem(): Promise<void> {
  plainResult.value = 'Request loading'

  try {
    const item = await api.get<FixtureItem>('/items/1')
    plainResult.value = `Request item: ${item.name}`
  } catch (error) {
    plainResult.value = `Request error: ${isApiError(error) ? error.kind : 'unknown'}`
  }
}

function showSuccessToast(): void {
  notify.success('Fixture saved', { duration: 60_000 })
}

function showErrorToast(): void {
  notify.error('Fixture failed', {
    description: 'Check the connection.',
    duration: 60_000,
  })
}

function toggleTheme(): void {
  const next = theme.value === 'dark' ? 'light' : 'dark'

  theme.value = next
  document.documentElement.classList.toggle('dark', next === 'dark')
  document.documentElement.dataset.theme = next
  document.documentElement.style.colorScheme = next
}
</script>

<template>
  <main class="mx-auto max-w-3xl space-y-8 p-6">
    <h1 class="text-3xl font-semibold tracking-tight">Optional modules fixture</h1>

    <section aria-labelledby="notifications-heading" class="space-y-3">
      <h2 id="notifications-heading" class="text-xl font-semibold">Notifications</h2>
      <div class="flex flex-wrap gap-2">
        <Button @click="showSuccessToast">Show success toast</Button>
        <Button variant="destructive" @click="showErrorToast">Show error toast</Button>
      </div>
    </section>

    <section aria-labelledby="theme-heading" class="space-y-3">
      <h2 id="theme-heading" class="text-xl font-semibold">Theme</h2>
      <Button variant="outline" @click="toggleTheme">Toggle theme</Button>
      <p data-testid="theme-state" class="text-sm text-muted-foreground">Theme: {{ theme }}</p>
    </section>

    <section aria-labelledby="api-heading" class="space-y-3">
      <h2 id="api-heading" class="text-xl font-semibold">API client</h2>
      <Button variant="secondary" @click="loadItem">Load item</Button>
      <p data-testid="plain-result" role="status" class="text-sm text-muted-foreground">
        {{ plainResult }}
      </p>
    </section>

    <section aria-labelledby="query-heading" class="space-y-3">
      <h2 id="query-heading" class="text-xl font-semibold">Query</h2>
      <Button variant="secondary" @click="queryEnabled = true">Load with query</Button>
      <p data-testid="query-result" role="status" class="text-sm text-muted-foreground">
        {{ queryState }}
      </p>
    </section>

    <AppToaster />
  </main>
</template>
