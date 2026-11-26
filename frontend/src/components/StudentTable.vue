<script setup>
defineProps({
  students: { type: Array, required: true },
  busyId: { type: String, default: '' },
  selectedId: { type: String, default: '' },
});
defineEmits(['delete', 'view']);
</script>

<template>
  <div class="table-wrap">
    <table class="data-table">
      <caption class="sr-only">Students</caption>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Student ID</th>
          <th scope="col">Phone</th>
          <th scope="col">ZIP</th>
          <th scope="col">Courses</th>
          <th scope="col"><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="s in students" :key="s.studentId" :class="{ selected: s.studentId === selectedId }">
          <td data-label="Name" class="cell-strong">{{ s.name }}</td>
          <td data-label="Student ID">{{ s.studentId }}</td>
          <td data-label="Phone">{{ s.phone }}</td>
          <td data-label="ZIP">{{ s.zip }}</td>
          <td data-label="Courses"><span class="badge">{{ s.enrollmentCount ?? 0 }}</span></td>
          <td class="cell-actions">
            <button type="button" class="btn btn-small btn-secondary" :aria-label="`View details for ${s.name}`" @click="$emit('view', s)">
              Details
            </button>
            <button
              type="button"
              class="btn btn-small btn-danger-outline"
              :disabled="busyId === s.studentId"
              :aria-label="`Delete ${s.name}`"
              @click="$emit('delete', s)"
            >
              {{ busyId === s.studentId ? 'Deleting...' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
