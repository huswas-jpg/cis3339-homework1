<script setup>
import { ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import LoadingState from './LoadingState.vue';
import StatusMessage from './StatusMessage.vue';
import { useStudentsStore } from '@/stores/students';

const props = defineProps({
  studentId: { type: String, required: true },
});
defineEmits(['close']);

const students = useStudentsStore();
const details = ref(null);
const loading = ref(false);
const error = ref('');

async function load() {
  loading.value = true;
  error.value = '';
  try {
    details.value = await students.getDetails(props.studentId);
  } catch (err) {
    error.value = err.message;
    details.value = null;
  } finally {
    loading.value = false;
  }
}

watch(() => props.studentId, load, { immediate: true });
</script>

<template>
  <div class="details-panel">
    <div class="details-header">
      <h3>Student details</h3>
      <button type="button" class="btn btn-small btn-secondary" @click="$emit('close')">Close</button>
    </div>

    <LoadingState v-if="loading" text="Loading student..." />
    <StatusMessage v-else-if="error" type="error" :message="error" retryable @retry="load" />

    <template v-else-if="details">
      <dl class="details-list">
        <div><dt>Name</dt><dd>{{ details.name }}</dd></div>
        <div><dt>Student ID</dt><dd>{{ details.studentId }}</dd></div>
        <div><dt>Phone</dt><dd>{{ details.phone }}</dd></div>
        <div><dt>ZIP code</dt><dd>{{ details.zip }}</dd></div>
      </dl>
      <h4>Enrolled courses ({{ details.courses.length }})</h4>
      <ul v-if="details.courses.length" class="chip-list">
        <li v-for="c in details.courses" :key="c.courseId" class="chip">
          <strong>{{ c.courseId }}</strong> {{ c.name }}
        </li>
      </ul>
      <p v-else class="muted">
        Not enrolled in any courses yet.
        <RouterLink to="/enrollments">Enroll this student</RouterLink>
      </p>
    </template>
  </div>
</template>
