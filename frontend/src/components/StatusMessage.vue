<script setup>
defineProps({
  type: { type: String, default: 'info' }, // info | success | error
  message: { type: String, required: true },
  retryable: { type: Boolean, default: false },
});
defineEmits(['retry']);
</script>

<template>
  <div class="status" :class="`status-${type}`" :role="type === 'error' ? 'alert' : 'status'">
    <span>{{ message }}</span>
    <button v-if="retryable" type="button" class="btn btn-small btn-secondary" @click="$emit('retry')">Try again</button>
  </div>
</template>
