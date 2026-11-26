<script setup>
import { reactive, ref } from 'vue';
import FormField from './FormField.vue';
import StatusMessage from './StatusMessage.vue';
import { useStudentsStore } from '@/stores/students';
import { useUiStore } from '@/stores/ui';
import { validateStudent, hasErrors } from '@/composables/validators';

const students = useStudentsStore();
const ui = useUiStore();

const emptyForm = () => ({ name: '', studentId: '', phone: '', zip: '' });
const form = reactive(emptyForm());
const errors = ref({});
const serverError = ref('');
const saving = ref(false);

async function submit() {
  serverError.value = '';
  errors.value = validateStudent(form);
  if (hasErrors(errors.value)) return;

  // Quick duplicate check against the loaded list (the server checks again)
  if (students.all.some((s) => s.studentId === form.studentId.trim())) {
    errors.value = { studentId: `A student with ID ${form.studentId.trim()} already exists.` };
    return;
  }

  saving.value = true;
  try {
    const result = await students.addStudent({ ...form });
    ui.success(result.message);
    Object.assign(form, emptyForm());
  } catch (err) {
    // 409 = duplicate student ID -> show it next to the ID field
    if (err.status === 409) errors.value = { studentId: err.message };
    else if (err.details) errors.value = err.details;
    serverError.value = err.message;
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="submit">
    <div class="form-grid">
      <FormField v-model="form.name" label="Full name" placeholder="e.g. John Smith" autocomplete="name" required :error="errors.name" maxlength="100" />
      <FormField v-model="form.studentId" label="Student ID" placeholder="e.g. 1001" inputmode="numeric" required :error="errors.studentId" maxlength="10" />
      <FormField v-model="form.phone" label="Phone" type="tel" placeholder="e.g. 555-1234" autocomplete="tel" required :error="errors.phone" maxlength="20" />
      <FormField v-model="form.zip" label="ZIP code" placeholder="e.g. 77001" inputmode="numeric" autocomplete="postal-code" required :error="errors.zip" maxlength="10" />
    </div>
    <StatusMessage v-if="serverError" type="error" :message="serverError" />
    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="saving">
        {{ saving ? 'Adding...' : 'Add student' }}
      </button>
    </div>
  </form>
</template>
