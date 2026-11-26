<script setup>
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import PageHeader from '@/components/PageHeader.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import { useStudentsStore } from '@/stores/students';
import { useCoursesStore } from '@/stores/courses';
import { api } from '@/api/http';

const students = useStudentsStore();
const courses = useCoursesStore();
const dbStatus = ref('checking');

async function load() {
  try {
    const health = await api.get('/health');
    dbStatus.value = health.database;
  } catch {
    dbStatus.value = 'offline';
  }
  await Promise.all([students.fetchAll(), courses.fetchCourses()]);
}
onMounted(load);

const cards = [
  { to: '/students', title: 'Students', text: 'Add, search for and delete students.' },
  { to: '/courses', title: 'Courses', text: 'Add, list and delete courses.' },
  { to: '/enrollments', title: 'Enrollments', text: 'Enroll students and view course rosters.' },
];
</script>

<template>
  <PageHeader title="Dashboard" subtitle="Manage students, courses and enrollments in one place." />

  <StatusMessage
    v-if="dbStatus === 'offline'"
    type="error"
    message="Cannot reach the server. Make sure the backend is running."
    retryable
    @retry="load"
  />
  <StatusMessage
    v-else-if="dbStatus === 'disconnected'"
    type="error"
    message="The server is running but cannot connect to MongoDB. Start MongoDB and try again."
    retryable
    @retry="load"
  />

  <div class="stats" aria-label="Summary">
    <div class="stat">
      <span class="stat-value">{{ students.loaded ? students.count : '–' }}</span>
      <span class="stat-label">Students</span>
    </div>
    <div class="stat">
      <span class="stat-value">{{ courses.loaded ? courses.count : '–' }}</span>
      <span class="stat-label">Courses</span>
    </div>
    <div class="stat">
      <span class="stat-value">{{ courses.loaded ? courses.totalEnrollments : '–' }}</span>
      <span class="stat-label">Enrollments</span>
    </div>
  </div>

  <div class="quick-links">
    <RouterLink v-for="card in cards" :key="card.to" :to="card.to" class="quick-link">
      <span class="quick-link-title">{{ card.title }} &rarr;</span>
      <span class="quick-link-text">{{ card.text }}</span>
    </RouterLink>
  </div>
</template>
