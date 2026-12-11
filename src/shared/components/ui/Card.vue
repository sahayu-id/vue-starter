<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string
    description?: string
  }>(),
  {
    title: undefined,
    description: undefined,
  },
)
</script>

<template>
  <div class="rounded-xl border border-border bg-card text-card-foreground shadow-sm">
    <div
      v-if="title || description || $slots.header"
      class="space-y-1.5 border-b border-border p-6"
    >
      <slot name="header">
        <h3 v-if="title" class="text-base font-semibold tracking-tight">{{ title }}</h3>
        <p v-if="description" class="text-sm text-muted-foreground">{{ description }}</p>
      </slot>
    </div>

    <div class="p-6">
      <slot />
    </div>

    <div v-if="$slots.footer" class="border-t border-border px-6 py-4">
      <slot name="footer" />
    </div>
  </div>
</template>
