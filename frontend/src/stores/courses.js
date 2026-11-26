import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@/api/http';
import { useEnrollmentsStore } from './enrollments';

export const useCoursesStore = defineStore('courses', () => {
  const courses = ref([]);
  const loading = ref(false);
  const error = ref('');
  const loaded = ref(false);

  const count = computed(() => courses.value.length);
  const totalEnrollments = computed(() => courses.value.reduce((sum, c) => sum + (c.enrollmentCount || 0), 0));
  const options = computed(() => [...courses.value].sort((a, b) => a.courseId.localeCompare(b.courseId)));

  async function fetchCourses() {
    loading.value = true;
    error.value = '';
    try {
      courses.value = await api.get('/courses');
      loaded.value = true;
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function addCourse(course) {
    const data = await api.post('/courses', course);
    courses.value.push(data.course);
    return data;
  }

  async function deleteCourse(courseId) {
    const data = await api.del(`/courses/${encodeURIComponent(courseId)}`);
    courses.value = courses.value.filter((c) => c.courseId !== courseId);
    useEnrollmentsStore().courseDeleted(courseId);
    return data;
  }

  /** Keep the enrollment count badge in sync without refetching everything. */
  function adjustCount(courseId, delta) {
    const course = courses.value.find((c) => c.courseId === courseId);
    if (course) course.enrollmentCount = Math.max(0, (course.enrollmentCount || 0) + delta);
  }

  return { courses, loading, error, loaded, count, totalEnrollments, options, fetchCourses, addCourse, deleteCourse, adjustCount };
});
