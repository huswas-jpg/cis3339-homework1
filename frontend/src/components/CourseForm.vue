<script setup>
import { reactive, ref } from 'vue';
import FormField from './FormField.vue';
import StatusMessage from './StatusMessage.vue';
import { useCoursesStore } from '@/stores/courses';
import { useUiStore } from '@/stores/ui';
import { validateCourse, hasErrors } from '@/composables/validators';

const courses = useCoursesStore();
const ui = useUiStore();

const form = reactive({ courseId: '', name: '' });
const errors = ref({});
const serverError = ref('');
const saving = ref(false);

async function submit() {
  serverError.value = '';
  errors.value = validateCourse(form);
  if (hasErrors(errors.value)) return;

  // Quick duplicate check against the loaded list (the server checks again)
  const normalized = form.courseId.trim().replace(/\s+/g, ' ').toUpperCase();
  if (courses.courses.some((c) => c.courseId === normalized)) {
    errors.value = { courseId: `Course ${normalized} already exists.` };
    return;
  }

  saving.value = true;
  try {
    const result = await courses.addCourse({ ...form });
    ui.success(result.message);
    form.courseId = '';
    form.name = '';
  } catch (err) {
    if (err.status === 409) errors.value = { courseId: err.message };
    else if (err.details) errors.value = err.details;
    serverError.value = err.message;
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="submit">
    <div class="form-grid form-grid-course">
      <FormField v-model="form.courseId" label="Course ID" placeholder="e.g. CIS 3339" required :error="errors.courseId" maxlength="20" />
      <FormField
        v-model="form.name"
        label="Course name"
        placeholder="e.g. Enterprise Applications Development"
        required
        :error="errors.name"
        maxlength="120"
      />
    </div>
    <StatusMessage v-if="serverError" type="error" :message="serverError" />
    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="saving">
        {{ saving ? 'Adding...' : 'Add course' }}
      </button>
    </div>
  </form>
</template>
