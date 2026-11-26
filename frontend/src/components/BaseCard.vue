<script setup>
import { useId } from 'vue';

defineProps({
  title: { type: String, default: '' },
  description: { type: String, default: '' },
});

const headingId = useId();
</script>

<template>
  <section class="card" :aria-labelledby="title ? headingId : undefined">
    <header v-if="title || $slots.actions" class="card-header">
      <div>
        <h2 v-if="title" :id="headingId" class="card-title">{{ title }}</h2>
        <p v-if="description" class="card-description">{{ description }}</p>
      </div>
      <div v-if="$slots.actions" class="card-actions"><slot name="actions" /></div>
    </header>
    <slot />
  </section>
</template>
