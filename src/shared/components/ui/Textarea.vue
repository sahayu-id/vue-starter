<script setup lang="ts">
const model = defineModel<string>({ default: '' })

withDefaults(
  defineProps<{
    rows?: number
    invalid?: boolean
    disabled?: boolean
    required?: boolean
  }>(),
  {
    rows: 4,
    invalid: false,
    disabled: false,
    required: false,
  },
)
</script>

<template>
  <textarea
    v-model="model"
    :rows="rows"
    :disabled="disabled"
    :required="required || undefined"
    :aria-invalid="invalid || undefined"
    class="flex min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
  />
</template>
