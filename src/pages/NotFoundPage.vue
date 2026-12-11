<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'
import { RouterLink } from 'vue-router'

import { buttonVariants } from '@/shared/components/ui/button'
</script>

<template>
  <section class="mx-auto max-w-xl space-y-6 py-12 text-center">
    <p class="text-sm font-semibold uppercase tracking-[0.3em] text-primary">404</p>

    <h1 class="text-3xl font-semibold text-foreground sm:text-4xl">Page not found</h1>

    <p class="text-muted-foreground">The page you are looking for does not exist or has moved.</p>

    <RouterLink to="/" :class="buttonVariants({ variant: 'primary' })">
      <ArrowLeft class="size-4" aria-hidden="true" />
      Back to home
    </RouterLink>
  </section>
</template>
