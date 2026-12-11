<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Toaster, type ToastClasses, type ToasterProps } from 'vue-sonner'

import 'vue-sonner/style.css'

const props = withDefaults(defineProps<ToasterProps>(), {
  position: 'bottom-right',
  theme: 'system',
  closeButton: true,
  richColors: false,
})

type ResolvedTheme = 'light' | 'dark'

function readDocumentTheme(): ResolvedTheme {
  if (typeof document === 'undefined') {
    return 'light'
  }

  const root = document.documentElement
  return root.dataset.theme === 'dark' || root.classList.contains('dark') ? 'dark' : 'light'
}

// Sonner's own theme flag controls a few internal colors that are not exposed
// as CSS variables. Follow the resolved DOM theme so those details stay in sync
// without coupling this optional module to the Pinia theme store.
const documentTheme = ref<ResolvedTheme>(readDocumentTheme())
const resolvedTheme = computed<ResolvedTheme>(() =>
  props.theme === 'system' ? documentTheme.value : props.theme,
)

let themeObserver: MutationObserver | undefined

onMounted(() => {
  documentTheme.value = readDocumentTheme()

  if (typeof MutationObserver === 'undefined') {
    return
  }

  themeObserver = new MutationObserver(() => {
    documentTheme.value = readDocumentTheme()
  })

  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-theme'],
  })
})

onBeforeUnmount(() => {
  themeObserver?.disconnect()
  themeObserver = undefined
})

const defaultClasses: ToastClasses = {
  toast: 'font-sans',
  title: 'text-sm font-medium',
  description: 'text-sm',
  actionButton: 'font-medium',
  cancelButton: 'font-medium',
}

const toastOptions = computed<ToasterProps['toastOptions']>(() => {
  const classes: ToastClasses = { ...defaultClasses }
  const overrides = props.toastOptions?.classes ?? {}

  for (const [key, value] of Object.entries(overrides)) {
    const className = key as keyof ToastClasses
    classes[className] = [defaultClasses[className], value].filter(Boolean).join(' ')
  }

  return { ...props.toastOptions, classes }
})

// Sonner ships its own palette. Map its variables to the starter's semantic
// tokens so toasts follow light/dark themes without reading the theme store.
const semanticVariables = {
  '--normal-bg': 'var(--popover)',
  '--normal-text': 'var(--popover-foreground)',
  '--normal-border': 'var(--border)',
  '--border-radius': 'var(--radius-md-value)',
  '--success-bg': 'var(--success)',
  '--success-border': 'var(--success)',
  '--success-text': 'var(--success-foreground)',
  '--info-bg': 'var(--info)',
  '--info-border': 'var(--info)',
  '--info-text': 'var(--info-foreground)',
  '--warning-bg': 'var(--warning)',
  '--warning-border': 'var(--warning)',
  '--warning-text': 'var(--warning-foreground)',
  '--error-bg': 'var(--destructive)',
  '--error-border': 'var(--destructive)',
  '--error-text': 'var(--destructive-foreground)',
} as const

const toasterStyle = computed(() => ({ ...semanticVariables, ...props.style }))
</script>

<template>
  <Toaster
    v-bind="props"
    :theme="resolvedTheme"
    :toast-options="toastOptions"
    :style="toasterStyle"
    class="app-toaster font-sans"
  />
</template>

<style>
.app-toaster
  [data-sonner-toast][data-styled='true']:not([data-rich-colors='true'])
  [data-description] {
  color: var(--toast-description);
}

.app-toaster [data-sonner-toast][data-styled='true'] [data-close-button] {
  color: inherit;
  border-color: var(--border);
  width: 24px;
  height: 24px;
}

.app-toaster [data-sonner-toast][data-styled='true'] [data-close-button]:hover {
  color: var(--accent-foreground);
  border-color: var(--border);
  background: var(--accent);
}

.app-toaster [data-sonner-toast][data-type='success'] [data-icon] {
  color: var(--success);
}

.app-toaster [data-sonner-toast][data-type='error'] [data-icon] {
  color: var(--destructive);
}

.app-toaster [data-sonner-toast][data-type='warning'] [data-icon] {
  color: var(--warning);
}

.app-toaster [data-sonner-toast][data-type='info'] [data-icon] {
  color: var(--info);
}

.app-toaster [data-sonner-toast][data-type='loading'] [data-icon] {
  color: var(--muted-foreground);
}
</style>
