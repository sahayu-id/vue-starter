<script setup lang="ts">
import { Label } from 'reka-ui'
import { computed, useId } from 'vue'

const props = withDefaults(
  defineProps<{
    label: string
    description?: string
    error?: string
    id?: string
    required?: boolean
  }>(),
  {
    required: false,
  },
)

const generatedId = useId()
const fieldId = computed(() => props.id ?? generatedId)
const descriptionId = computed(() => `${fieldId.value}-description`)
const errorId = computed(() => `${fieldId.value}-error`)

const describedBy = computed(() => {
  const ids: string[] = []

  if (props.description) {
    ids.push(descriptionId.value)
  }

  if (props.error) {
    ids.push(errorId.value)
  }

  return ids.length > 0 ? ids.join(' ') : undefined
})
</script>

<template>
  <div class="space-y-1.5">
    <Label :for="fieldId" class="text-sm font-medium text-foreground">
      {{ label }}
      <span v-if="required" class="text-destructive" aria-hidden="true">*</span>
    </Label>

    <slot :id="fieldId" :describedBy="describedBy" :invalid="Boolean(error)" :required="required" />

    <p v-if="error" :id="errorId" role="alert" class="text-xs text-destructive">
      {{ error }}
    </p>
    <p v-else-if="description" :id="descriptionId" class="text-xs text-muted-foreground">
      {{ description }}
    </p>
  </div>
</template>
