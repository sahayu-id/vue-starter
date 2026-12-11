<script setup lang="ts">
const model = defineModel<string>({ default: '' })

withDefaults(
  defineProps<{
    type?: string
    invalid?: boolean
    disabled?: boolean
    required?: boolean
  }>(),
  {
    type: 'text',
    invalid: false,
    disabled: false,
    required: false,
  },
)
</script>

<template>
  <input
    v-model="model"
    :type="type"
    :disabled="disabled"
    :required="required || undefined"
    :aria-invalid="invalid || undefined"
    class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
  />
</template>
