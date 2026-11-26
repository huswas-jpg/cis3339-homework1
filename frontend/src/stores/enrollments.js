import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api, ApiError } from '@/api/http';
import { useCoursesStore } from './courses';

export const useEnrollmentsStore = defineStore('enrollments', () => {
  // Roster for the course currently selected on the Enrollments page
  const selectedCourseId = ref('');
  const roster = ref(null); // { course, students }
  const loading = ref(false);
  const error = ref('');

  async function fetchRoster(courseId = selectedCourseId.value) {
    if (!courseId) return;
    selectedCourseId.value = courseId;
    loading.value = true;
    error.value = '';
    try {
      roster.value = await api.get(`/enrollments?courseId=${encodeURIComponent(courseId)}`);
    } catch (err) {
      error.value = err.message;
      roster.value = null;
    } finally {
      loading.value = false;
    }
  }

  async function enroll(studentId, courseId) {
    // Check the course roster first so a duplicate is caught before posting
    // (the server also rejects duplicates with 409 Conflict)
    const current = await api.get(`/enrollments?courseId=${encodeURIComponent(courseId)}`);
    const existing = current.students.find((s) => s.studentId === studentId);
    if (existing) throw new ApiError(`${existing.name} is already enrolled in ${current.course.courseId}.`, 409);

    const data = await api.post('/enrollments', { studentId, courseId });
    useCoursesStore().adjustCount(courseId, 1);
    if (roster.value && selectedCourseId.value === courseId) await fetchRoster(courseId);
    return data;
  }

  async function unenroll(enrollmentId) {
    const courseId = selectedCourseId.value;
    const data = await api.del(`/enrollments/${encodeURIComponent(enrollmentId)}`);
    useCoursesStore().adjustCount(courseId, -1);
    if (roster.value) {
      roster.value.students = roster.value.students.filter((s) => s.enrollmentId !== enrollmentId);
    }
    return data;
  }

  /** Called after a student is deleted elsewhere (their enrollments are gone too). */
  function refreshIfLoaded() {
    if (roster.value && selectedCourseId.value) fetchRoster(selectedCourseId.value);
  }

  /** Called after a course is deleted - clear its roster if it was showing. */
  function courseDeleted(courseId) {
    if (selectedCourseId.value === courseId) {
      selectedCourseId.value = '';
      roster.value = null;
    }
  }

  return { selectedCourseId, roster, loading, error, fetchRoster, enroll, unenroll, refreshIfLoaded, courseDeleted };
});
