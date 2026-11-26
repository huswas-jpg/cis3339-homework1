<script setup>
import { onMounted } from 'vue';
import PageHeader from '@/components/PageHeader.vue';
import BaseCard from '@/components/BaseCard.vue';
import EnrollmentForm from '@/components/EnrollmentForm.vue';
import CourseRoster from '@/components/CourseRoster.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import { useStudentsStore } from '@/stores/students';
import { useCoursesStore } from '@/stores/courses';

const students = useStudentsStore();
const courses = useCoursesStore();

// The dropdowns are filled from the backend, so always load fresh lists
function loadLists() {
  students.fetchAll();
  courses.fetchCourses();
}
onMounted(loadLists);
</script>

<template>
  <PageHeader title="Enrollments" subtitle="Enroll students in courses and view course rosters." />

  <StatusMessage
    v-if="students.loadError || courses.error"
    type="error"
    :message="students.loadError || courses.error"
    retryable
    @retry="loadLists"
  />

  <div class="layout-2col">
    <BaseCard title="Enroll a student" description="Choose an existing student and course.">
      <EnrollmentForm />
    </BaseCard>

    <BaseCard title="Students in a course" description="Pick a course to see its roster.">
      <CourseRoster />
    </BaseCard>
  </div>
</template>
