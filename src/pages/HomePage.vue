<script setup lang="ts">
import { Info, Sparkles } from '@lucide/vue'
import { ref } from 'vue'

import {
  Badge,
  Button,
  Card,
  Checkbox,
  Dialog,
  Field,
  Input,
  Skeleton,
  Switch,
  Textarea,
  Tooltip,
} from '@/shared/components/ui'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

const dialogOpen = ref(false)
const email = ref('')
const message = ref('')
const notifications = ref(true)
const emailUpdates = ref(false)

const colorTokens = [
  { label: 'Primary', class: 'bg-primary' },
  { label: 'Secondary', class: 'bg-secondary' },
  { label: 'Muted', class: 'bg-muted' },
  { label: 'Accent', class: 'bg-accent' },
  { label: 'Destructive', class: 'bg-destructive' },
  { label: 'Success', class: 'bg-success' },
  { label: 'Warning', class: 'bg-warning' },
  { label: 'Info', class: 'bg-info' },
]
</script>

<template>
  <section class="space-y-12">
    <div class="max-w-2xl space-y-5">
      <Badge variant="primary">
        <Sparkles class="size-3.5" aria-hidden="true" />
        Phase 6 — Quality &amp; Integration
      </Badge>

      <h1 class="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
        Semantic foundations, accessible primitives.
      </h1>

      <p class="text-lg leading-8 text-muted-foreground">
        {{ appStore.appName }} now ships with token-driven theming, light/dark/system modes, and a
        focused set of accessible components built on Reka UI.
      </p>

      <div class="flex flex-wrap items-center gap-3">
        <Dialog
          v-model:open="dialogOpen"
          title="Example dialog"
          description="Reka UI manages focus, escape handling, and the modal layer."
        >
          <template #trigger>
            <Button>Open dialog</Button>
          </template>

          <div class="space-y-4">
            <Field
              v-slot="{ id, describedBy, invalid }"
              label="Email address"
              description="Demo only — nothing is submitted."
            >
              <Input
                :id="id"
                v-model="email"
                type="email"
                placeholder="you@example.com"
                :aria-describedby="describedBy"
                :invalid="invalid"
              />
            </Field>

            <Checkbox
              v-model="notifications"
              label="Product updates"
              description="A checkbox uses the same semantic tokens and focus ring."
            />
          </div>

          <template #footer>
            <Button variant="secondary" @click="dialogOpen = false">Cancel</Button>
            <Button @click="dialogOpen = false">Continue</Button>
          </template>
        </Dialog>

        <Tooltip content="Theme controls are available in the header.">
          <Button variant="outline" size="icon" aria-label="Theme information">
            <Info class="size-4" aria-hidden="true" />
          </Button>
        </Tooltip>
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <Card
        title="Semantic color tokens"
        description="Components consume roles, not raw palette values."
      >
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div v-for="token in colorTokens" :key="token.label">
            <div :class="['h-12 rounded-md border border-border', token.class]" />
            <p class="mt-2 text-xs text-muted-foreground">{{ token.label }}</p>
          </div>
        </div>
      </Card>

      <Card title="Controls" description="Focus, disabled, and validation states are shared.">
        <div class="space-y-5">
          <Field
            v-slot="{ id, describedBy, invalid }"
            label="Email address"
            description="Input uses the same control tokens."
          >
            <Input
              :id="id"
              v-model="email"
              type="email"
              placeholder="you@example.com"
              :aria-describedby="describedBy"
              :invalid="invalid"
            />
          </Field>

          <Field
            v-slot="{ id, describedBy, invalid }"
            label="Message"
            description="Textarea shares typography, spacing, and radius conventions."
          >
            <Textarea
              :id="id"
              v-model="message"
              placeholder="Write a short message..."
              :aria-describedby="describedBy"
              :invalid="invalid"
            />
          </Field>

          <div class="space-y-3">
            <Switch
              v-model="notifications"
              label="Notifications"
              description="Switch uses Reka UI and semantic tokens."
            />
            <Checkbox
              v-model="emailUpdates"
              label="Also receive email updates"
              description="Checkbox shares the same focus treatment."
            />
          </div>
        </div>
      </Card>
    </div>

    <Card
      title="Feedback and loading"
      description="Small building blocks for future screens and data states."
    >
      <div class="flex flex-wrap items-center gap-2">
        <Badge>Neutral</Badge>
        <Badge variant="primary">Primary</Badge>
        <Badge variant="success">Success</Badge>
        <Badge variant="warning">Warning</Badge>
        <Badge variant="destructive">Destructive</Badge>
        <Badge variant="outline">Outline</Badge>
      </div>

      <div class="mt-6 space-y-2">
        <Skeleton class="h-3 w-2/3" />
        <Skeleton class="h-3 w-full" />
        <Skeleton class="h-3 w-1/2" />
      </div>
    </Card>
  </section>
</template>
