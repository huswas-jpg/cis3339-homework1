<script setup>
import { ref, watch, nextTick } from 'vue';
import { useUiStore } from '@/stores/ui';

const ui = useUiStore();
const dialogEl = ref(null);
const cancelBtn = ref(null);

// Open/close the native <dialog> whenever the store asks for a confirmation
watch(
  () => ui.dialog,
  async (value) => {
    await nextTick();
    if (!dialogEl.value) return;
    if (value && !dialogEl.value.open) {
      dialogEl.value.showModal();
      cancelBtn.value?.focus();
    } else if (!value && dialogEl.value.open) {
      dialogEl.value.close();
    }
  }
);

// Esc key / clicking the backdrop counts as "Cancel"
function onCancel(event) {
  event.preventDefault();
  ui.closeDialog(false);
}
function onBackdropClick(event) {
  if (event.target === dialogEl.value) ui.closeDialog(false);
}
</script>

<template>
  <dialog
    ref="dialogEl"
    class="confirm-dialog"
    aria-labelledby="confirm-title"
    aria-describedby="confirm-message"
    @cancel="onCancel"
    @click="onBackdropClick"
  >
    <div v-if="ui.dialog" class="confirm-body">
      <h2 id="confirm-title">{{ ui.dialog.title }}</h2>
      <p id="confirm-message">{{ ui.dialog.message }}</p>
      <div class="confirm-actions">
        <button ref="cancelBtn" type="button" class="btn btn-secondary" @click="ui.closeDialog(false)">Cancel</button>
        <button type="button" class="btn btn-danger" @click="ui.closeDialog(true)">{{ ui.dialog.confirmText }}</button>
      </div>
    </div>
  </dialog>
</template>
