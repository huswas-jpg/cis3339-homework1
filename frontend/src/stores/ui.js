import { defineStore } from 'pinia';
import { ref } from 'vue';

// App-wide UI state: toast notifications and the confirm dialog.
export const useUiStore = defineStore('ui', () => {
  const toasts = ref([]);
  let nextId = 1;

  function notify(type, message, timeout = 4500) {
    const id = nextId++;
    toasts.value.push({ id, type, message });
    if (timeout) setTimeout(() => dismiss(id), timeout);
  }
  const success = (message) => notify('success', message);
  const error = (message) => notify('error', message, 7000);

  function dismiss(id) {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }

  // Confirm dialog - confirm() returns a promise that resolves true/false
  const dialog = ref(null);
  function confirm({ title, message, confirmText = 'Delete' }) {
    return new Promise((resolve) => {
      dialog.value = { title, message, confirmText, resolve };
    });
  }
  function closeDialog(answer) {
    dialog.value?.resolve(answer);
    dialog.value = null;
  }

  return { toasts, notify, success, error, dismiss, dialog, confirm, closeDialog };
});
