<script setup>
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import LoadingState from './LoadingState.vue';
import StatusMessage from './StatusMessage.vue';
import EmptyState from './EmptyState.vue';
import { useCoursesStore } from '@/stores/courses';
import { useEnrollmentsStore } from '@/stores/enrollments';
import { useUiStore } from '@/stores/ui';

const courses = useCoursesStore();
const enrollments = useEnrollmentsStore();
const ui = useUiStore();
const route = useRoute();
const router = useRouter();

const selected = ref(enrollments.selectedCourseId);
const busyId = ref('');
const formError = ref('');

function listStudents() {
  formError.value = '';
  if (!selected.value) {
    formError.value = 'Please select a course.';
    return;
  }
  // Keep the selected course in the URL so refresh/back keeps the roster
  if (route.query.course === selected.value) enrollments.fetchRoster(selected.value);
  else router.replace({ query: { course: selected.value } });
}

// React to ?course=... (from the Courses page "Roster" button or a refresh)
watch(
  () => route.query.course,
  (course) => {
    if (typeof course === 'string' && course) {
      selected.value = course;
      enrollments.fetchRoster(course);
    }
  },
  { immediate: true }
);

async function drop(student) {
  const ok = await ui.confirm({
    title: 'Remove from course?',
    message: `Remove ${student.name} (${student.studentId}) from ${enrollments.roster.course.courseId}?`,
    confirmText: 'Remove',
  });
  if (!ok) return;
  busyId.value = student.enrollmentId;
  try {
    const result = await enrollments.unenroll(student.enrollmentId);
    ui.success(result.message);
  } catch (err) {
    ui.error(err.message);
  } finally {
    busyId.value = '';
  }
}
</script>

<template>
  <div>
    <form class="inline-form" novalidate @submit.prevent="listStudents">
      <div class="field grow">
        <label for="roster-course">Course</label>
        <select id="roster-course" v-model="selected" :aria-invalid="formError ? 'true' : 'false'">
          <option value="">-- Select course --</option>
          <option v-for="c in courses.options" :key="c.courseId" :value="c.courseId">
            {{ c.name }} ({{ c.courseId }})
          </option>
        </select>
      </div>
      <button type="submit" class="btn btn-primary" :disabled="enrollments.loading">List students</button>
    </form>
    <StatusMessage v-if="formError" type="error" :message="formError" />

    <LoadingState v-if="enrollments.loading" text="Loading roster..." />
    <StatusMessage
      v-else-if="enrollments.error"
      type="error"
      :message="enrollments.error"
      retryable
      @retry="enrollments.fetchRoster()"
    />

    <template v-else-if="enrollments.roster">
      <p class="roster-summary">
        <strong>{{ enrollments.roster.course.courseId }}</strong> &middot; {{ enrollments.roster.course.name }}
        &middot; {{ enrollments.roster.students.length }} student{{ enrollments.roster.students.length === 1 ? '' : 's' }}
      </p>

      <EmptyState
        v-if="!enrollments.roster.students.length"
        title="No students enrolled yet"
        message="Use the form above to enroll a student in this course."
      />

      <div v-else class="table-wrap">
        <table class="data-table">
          <caption class="sr-only">Students enrolled in {{ enrollments.roster.course.courseId }}</caption>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Student ID</th>
              <th scope="col">Phone</th>
              <th scope="col">ZIP</th>
              <th scope="col"><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in enrollments.roster.students" :key="s.enrollmentId">
              <td data-label="Name" class="cell-strong">{{ s.name }}</td>
              <td data-label="Student ID">{{ s.studentId }}</td>
              <td data-label="Phone">{{ s.phone }}</td>
              <td data-label="ZIP">{{ s.zip }}</td>
              <td class="cell-actions">
                <button
                  type="button"
                  class="btn btn-small btn-danger-outline"
                  :disabled="busyId === s.enrollmentId"
                  :aria-label="`Remove ${s.name} from course`"
                  @click="drop(s)"
                >
                  {{ busyId === s.enrollmentId ? 'Removing...' : 'Remove' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <EmptyState v-else title="Pick a course" message="Select a course and click List students to see who is enrolled." />
  </div>
</template>
