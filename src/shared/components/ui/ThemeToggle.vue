<script setup lang="ts">
import { Check, Monitor, Moon, Sun } from '@lucide/vue'
import {
  DropdownMenuContent,
  DropdownMenuItemIndicator,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuRoot,
  DropdownMenuTrigger,
  type AcceptableValue,
} from 'reka-ui'
import { computed } from 'vue'

import { isThemeMode, useThemeStore } from '@/stores/theme'
import Button from './Button.vue'

const theme = useThemeStore()

const options = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
] as const

const currentIcon = computed(() => (theme.resolvedTheme === 'dark' ? Moon : Sun))
const triggerLabel = computed(() => `Theme: ${theme.mode}`)

function handleModeChange(value: AcceptableValue): void {
  if (isThemeMode(value)) {
    theme.setMode(value)
  }
}
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger as-child>
      <Button variant="ghost" size="icon" :aria-label="triggerLabel">
        <component :is="currentIcon" class="size-4" aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>

    <DropdownMenuPortal>
      <DropdownMenuContent
        align="end"
        :side-offset="6"
        class="z-50 min-w-44 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md"
      >
        <DropdownMenuLabel
          class="px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground"
        >
          Theme
        </DropdownMenuLabel>

        <DropdownMenuRadioGroup :model-value="theme.mode" @update:model-value="handleModeChange">
          <DropdownMenuRadioItem
            v-for="option in options"
            :key="option.value"
            :value="option.value"
            class="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
          >
            <component :is="option.icon" class="size-4 text-muted-foreground" aria-hidden="true" />
            {{ option.label }}
            <DropdownMenuItemIndicator class="ml-auto">
              <Check class="size-4" aria-hidden="true" />
            </DropdownMenuItemIndicator>
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
