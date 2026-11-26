<script setup>
import { RouterLink } from 'vue-router';
import EmptyState from '@/components/EmptyState.vue';
</script>

<template>
  <EmptyState title="Page not found" message="The page you're looking for doesn't exist.">
    <RouterLink to="/" class="btn btn-primary">Back to dashboard</RouterLink>
  </EmptyState>
</template>
