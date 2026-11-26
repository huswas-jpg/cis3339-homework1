<script setup>
import { RouterLink } from 'vue-router';

defineProps({
  courses: { type: Array, required: true },
  busyId: { type: String, default: '' },
});
defineEmits(['delete']);
</script>

<template>
  <div class="table-wrap">
    <table class="data-table">
      <caption class="sr-only">Courses</caption>
      <thead>
        <tr>
          <th scope="col">Course ID</th>
          <th scope="col">Course name</th>
          <th scope="col">Enrolled</th>
          <th scope="col"><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="c in courses" :key="c.courseId">
          <td data-label="Course ID" class="cell-strong">{{ c.courseId }}</td>
          <td data-label="Course name">{{ c.name }}</td>
          <td data-label="Enrolled"><span class="badge">{{ c.enrollmentCount ?? 0 }}</span></td>
          <td class="cell-actions">
            <RouterLink
              class="btn btn-small btn-secondary"
              :to="{ path: '/enrollments', query: { course: c.courseId } }"
              :aria-label="`View roster for ${c.courseId}`"
            >
              Roster
            </RouterLink>
            <button
              type="button"
              class="btn btn-small btn-danger-outline"
              :disabled="busyId === c.courseId"
              :aria-label="`Delete ${c.courseId}`"
              @click="$emit('delete', c)"
            >
              {{ busyId === c.courseId ? 'Deleting...' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
