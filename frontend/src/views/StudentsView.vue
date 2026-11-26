<script setup>
import { ref, onMounted } from 'vue';
import PageHeader from '@/components/PageHeader.vue';
import BaseCard from '@/components/BaseCard.vue';
import StudentForm from '@/components/StudentForm.vue';
import StudentSearch from '@/components/StudentSearch.vue';
import StudentTable from '@/components/StudentTable.vue';
import StudentDetails from '@/components/StudentDetails.vue';
import LoadingState from '@/components/LoadingState.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import EmptyState from '@/components/EmptyState.vue';
import { useStudentsStore } from '@/stores/students';
import { useUiStore } from '@/stores/ui';

const students = useStudentsStore();
const ui = useUiStore();
const busyId = ref('');
const selectedId = ref('');

onMounted(() => {
  // Show every student by default (or re-run the last search) so the list is fresh
  students.search(students.searchTerm);
  if (!students.loaded) students.fetchAll();
});

async function remove(student) {
  const ok = await ui.confirm({
    title: 'Delete student?',
    message: `Delete ${student.name} (ID ${student.studentId})? Their course enrollments will also be removed. This cannot be undone.`,
  });
  if (!ok) return;

  busyId.value = student.studentId;
  try {
    const result = await students.deleteStudent(student.studentId);
    if (selectedId.value === student.studentId) selectedId.value = '';
    ui.success(result.message);
  } catch (err) {
    ui.error(err.message);
  } finally {
    busyId.value = '';
  }
}
</script>

<template>
  <PageHeader title="Students" subtitle="Add, search for and remove students." />

  <div class="layout-2col">
    <BaseCard title="Add a student" description="All fields are required. Student IDs must be unique.">
      <StudentForm />
    </BaseCard>

    <BaseCard title="Find students" description="Search by full or partial name, or by exact student ID.">
      <StudentSearch />

      <LoadingState v-if="students.searching" text="Searching..." />
      <StatusMessage
        v-else-if="students.searchError"
        type="error"
        :message="students.searchError"
        retryable
        @retry="students.search()"
      />
      <template v-else-if="students.hasSearched">
        <p class="result-count" aria-live="polite">
          {{ students.results.length }} result{{ students.results.length === 1 ? '' : 's' }}
          <span v-if="students.searchTerm">for "{{ students.searchTerm }}"</span>
        </p>
        <EmptyState
          v-if="!students.results.length"
          :title="students.searchTerm ? 'No students match your search' : 'No students yet'"
          :message="students.searchTerm ? 'Check the spelling or try a student ID.' : 'Add your first student with the form.'"
        />
        <StudentTable
          v-else
          :students="students.results"
          :busy-id="busyId"
          :selected-id="selectedId"
          @delete="remove"
          @view="(s) => (selectedId = s.studentId)"
        />
      </template>

      <StudentDetails v-if="selectedId" :student-id="selectedId" @close="selectedId = ''" />
    </BaseCard>
  </div>
</template>
