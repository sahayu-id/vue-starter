<script setup lang="ts">
import { Label, SwitchRoot, SwitchThumb } from 'reka-ui'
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

// Reka handles Enter natively; Space activation is browser-specific, so make it
// explicit to keep keyboard behavior consistent across environments.
function handleKeydown(event: KeyboardEvent): void {
  if (event.key !== ' ') {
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
    <SwitchRoot
      :id="id"
      v-model="model"
      :disabled="disabled"
      :aria-label="ariaLabel"
      :aria-describedby="description ? descriptionId : undefined"
      class="inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent bg-input transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary"
      @keydown="handleKeydown"
    >
      <SwitchThumb
        class="pointer-events-none block size-4 rounded-full bg-background shadow-sm ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0.5"
      />
    </SwitchRoot>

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
