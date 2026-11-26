<script setup>
import { ref, onMounted } from 'vue';
import PageHeader from '@/components/PageHeader.vue';
import BaseCard from '@/components/BaseCard.vue';
import CourseForm from '@/components/CourseForm.vue';
import CourseTable from '@/components/CourseTable.vue';
import LoadingState from '@/components/LoadingState.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import EmptyState from '@/components/EmptyState.vue';
import { useCoursesStore } from '@/stores/courses';
import { useUiStore } from '@/stores/ui';

const courses = useCoursesStore();
const ui = useUiStore();
const busyId = ref('');

onMounted(() => courses.fetchCourses());

async function remove(course) {
  const enrolled = course.enrollmentCount || 0;
  const ok = await ui.confirm({
    title: 'Delete course?',
    message:
      `Delete ${course.courseId} - ${course.name}?` +
      (enrolled ? ` ${enrolled} enrollment(s) in this course will also be removed.` : '') +
      ' This cannot be undone.',
  });
  if (!ok) return;

  busyId.value = course.courseId;
  try {
    const result = await courses.deleteCourse(course.courseId);
    ui.success(result.message);
  } catch (err) {
    ui.error(err.message);
  } finally {
    busyId.value = '';
  }
}
</script>

<template>
  <PageHeader title="Courses" subtitle="Add, list and remove courses." />

  <div class="layout-2col">
    <BaseCard title="Add a course" description="Course IDs must be unique, e.g. CIS 3339.">
      <CourseForm />
    </BaseCard>

    <BaseCard title="All courses">
      <template #actions>
        <button type="button" class="btn btn-small btn-secondary" :disabled="courses.loading" @click="courses.fetchCourses()">
          Refresh
        </button>
      </template>

      <LoadingState v-if="courses.loading && !courses.loaded" text="Loading courses..." />
      <StatusMessage v-else-if="courses.error" type="error" :message="courses.error" retryable @retry="courses.fetchCourses()" />
      <EmptyState v-else-if="!courses.courses.length" title="No courses yet" message="Add your first course with the form." />
      <CourseTable v-else :courses="courses.options" :busy-id="busyId" @delete="remove" />
    </BaseCard>
  </div>
</template>
