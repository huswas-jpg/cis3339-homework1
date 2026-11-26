<script setup>
import { RouterView } from 'vue-router';
import AppHeader from '@/components/AppHeader.vue';
import ToastContainer from '@/components/ToastContainer.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
</script>

<template>
  <a class="skip-link" href="#main">Skip to main content</a>
  <AppHeader />
  <main id="main" class="container" tabindex="-1">
    <RouterView />
  </main>
  <footer class="site-footer">
    <div class="container">CIS 3339 &middot; Student Management System &middot; Vue 3 + Express + MongoDB</div>
  </footer>
  <ToastContainer />
  <ConfirmDialog />
</template>
