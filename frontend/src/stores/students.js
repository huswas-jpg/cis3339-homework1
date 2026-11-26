import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@/api/http';
import { useEnrollmentsStore } from './enrollments';
import { useCoursesStore } from './courses';

export const useStudentsStore = defineStore('students', () => {
  // Full list - used by the enrollment dropdown and dashboard
  const all = ref([]);
  const loadingAll = ref(false);
  const loadError = ref('');
  const loaded = ref(false);

  // Search results shown on the Students page
  const results = ref([]);
  const searchTerm = ref('');
  const searching = ref(false);
  const searchError = ref('');
  const hasSearched = ref(false);

  const count = computed(() => all.value.length);
  const options = computed(() =>
    [...all.value].sort((a, b) => a.name.localeCompare(b.name) || a.studentId.localeCompare(b.studentId))
  );

  async function fetchAll() {
    loadingAll.value = true;
    loadError.value = '';
    try {
      all.value = await api.get('/students');
      loaded.value = true;
    } catch (err) {
      loadError.value = err.message;
    } finally {
      loadingAll.value = false;
    }
  }

  async function search(term = searchTerm.value) {
    searchTerm.value = term.trim();
    searching.value = true;
    searchError.value = '';
    try {
      const query = searchTerm.value ? `?search=${encodeURIComponent(searchTerm.value)}` : '';
      results.value = await api.get(`/students${query}`);
      hasSearched.value = true;
    } catch (err) {
      searchError.value = err.message;
      results.value = [];
    } finally {
      searching.value = false;
    }
  }

  async function addStudent(student) {
    const data = await api.post('/students', student);
    all.value.push(data.student);
    // Refresh the visible results so the new student shows up if it matches
    if (hasSearched.value) await search();
    return data;
  }

  async function deleteStudent(studentId) {
    const data = await api.del(`/students/${encodeURIComponent(studentId)}`);
    all.value = all.value.filter((s) => s.studentId !== studentId);
    results.value = results.value.filter((s) => s.studentId !== studentId);

    // The server also removed this student's enrollments, so other stores are stale
    if (data.removedEnrollments) {
      useEnrollmentsStore().refreshIfLoaded();
      useCoursesStore().fetchCourses();
    }
    return data;
  }

  function getDetails(studentId) {
    return api.get(`/students/${encodeURIComponent(studentId)}`);
  }

  return {
    all,
    loadingAll,
    loadError,
    loaded,
    results,
    searchTerm,
    searching,
    searchError,
    hasSearched,
    count,
    options,
    fetchAll,
    search,
    addStudent,
    deleteStudent,
    getDetails,
  };
});
