<script setup lang="ts">
import { Check } from '@lucide/vue'
import { CheckboxIndicator, CheckboxRoot, Label } from 'reka-ui'
import { computed, useId } from 'vue'

const model = defineModel<boolean>({ default: false })

const props = withDefaults(
  defineProps<{
    label?: string
    description?: string
    disabled?: boolean
    ariaLabel?: string
  }>(),
  {
    disabled: false,
  },
)

const id = useId()
const descriptionId = computed(() => `${id}-description`)

// Reka relies on native button activation; make Space and Enter explicit so the
// control behaves consistently and can be verified in tests.
function handleKeydown(event: KeyboardEvent): void {
  if (event.key !== ' ' && event.key !== 'Enter') {
    return
  }

  event.preventDefault()

  if (!props.disabled) {
    model.value = !model.value
  }
}
</script>

<template>
  <div class="flex items-start gap-3">
    <CheckboxRoot
      :id="id"
      v-model="model"
      :disabled="disabled"
      :aria-label="ariaLabel"
      :aria-describedby="description ? descriptionId : undefined"
      class="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-sm border border-input bg-background text-primary-foreground shadow-xs transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary"
      @keydown="handleKeydown"
    >
      <CheckboxIndicator class="flex items-center justify-center">
        <Check class="size-3.5" :stroke-width="3" aria-hidden="true" />
      </CheckboxIndicator>
    </CheckboxRoot>

    <div v-if="label || description || $slots.default" class="space-y-0.5">
      <Label v-if="label" :for="id" class="text-sm font-medium text-foreground">
        {{ label }}
      </Label>
      <p v-if="description" :id="descriptionId" class="text-xs text-muted-foreground">
        {{ description }}
      </p>
      <slot />
    </div>
  </div>
</template>
