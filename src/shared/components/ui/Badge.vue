<script setup lang="ts">
import { computed } from 'vue'

type BadgeVariant = 'neutral' | 'primary' | 'success' | 'warning' | 'destructive' | 'outline'

const props = withDefaults(defineProps<{ variant?: BadgeVariant }>(), {
  variant: 'neutral',
})

const variants: Record<BadgeVariant, string> = {
  neutral: 'border-transparent bg-secondary text-secondary-foreground',
  primary: 'border-transparent bg-primary text-primary-foreground',
  success: 'border-transparent bg-success text-success-foreground',
  warning: 'border-transparent bg-warning text-warning-foreground',
  destructive: 'border-transparent bg-destructive text-destructive-foreground',
  outline: 'border-border bg-transparent text-foreground',
}

const classes = computed(() => [
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
  variants[props.variant],
])
</script>

<template>
  <span :class="classes"><slot /></span>
</template>
