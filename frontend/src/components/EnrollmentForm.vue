<script setup>
import { ref, computed } from 'vue';
import { RouterLink } from 'vue-router';
import StatusMessage from './StatusMessage.vue';
import { useStudentsStore } from '@/stores/students';
import { useCoursesStore } from '@/stores/courses';
import { useEnrollmentsStore } from '@/stores/enrollments';
import { useUiStore } from '@/stores/ui';

const students = useStudentsStore();
const courses = useCoursesStore();
const enrollments = useEnrollmentsStore();
const ui = useUiStore();

const studentId = ref('');
const courseId = ref('');
const error = ref('');
const saving = ref(false);

const missingData = computed(
  () => students.loaded && courses.loaded && (students.count === 0 || courses.count === 0)
);

async function submit() {
  error.value = '';
  if (!studentId.value || !courseId.value) {
    error.value = 'Please select both a student and a course.';
    return;
  }
  saving.value = true;
  try {
    const result = await enrollments.enroll(studentId.value, courseId.value);
    ui.success(result.message);
    studentId.value = '';
  } catch (err) {
    error.value = err.message;
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="submit">
    <StatusMessage v-if="missingData" type="info" message="You need at least one student and one course before you can enroll anyone." />

    <div class="form-grid form-grid-course">
      <div class="field">
        <label for="enroll-student">Student<span class="required" aria-hidden="true"> *</span></label>
        <select id="enroll-student" v-model="studentId" required :disabled="students.loadingAll">
          <option value="">{{ students.loadingAll ? 'Loading students...' : '-- Select student --' }}</option>
          <option v-for="s in students.options" :key="s.studentId" :value="s.studentId">
            {{ s.name }} ({{ s.studentId }})
          </option>
        </select>
      </div>
      <div class="field">
        <label for="enroll-course">Course<span class="required" aria-hidden="true"> *</span></label>
        <select id="enroll-course" v-model="courseId" required :disabled="courses.loading && !courses.loaded">
          <option value="">{{ courses.loading && !courses.loaded ? 'Loading courses...' : '-- Select course --' }}</option>
          <option v-for="c in courses.options" :key="c.courseId" :value="c.courseId">
            {{ c.name }} ({{ c.courseId }})
          </option>
        </select>
      </div>
    </div>

    <StatusMessage v-if="error" type="error" :message="error" />

    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="saving || missingData">
        {{ saving ? 'Enrolling...' : 'Enroll student' }}
      </button>
      <span v-if="missingData" class="muted">
        Add <RouterLink to="/students">students</RouterLink> or <RouterLink to="/courses">courses</RouterLink> first.
      </span>
    </div>
  </form>
</template>
