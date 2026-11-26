<script setup>
defineProps({
  text: { type: String, default: 'Loading...' },
});
</script>

<template>
  <div class="loading" role="status" aria-live="polite">
    <span class="spinner" aria-hidden="true"></span>
    <span>{{ text }}</span>
  </div>
</template>
