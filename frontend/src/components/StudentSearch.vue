<script setup>
import { ref } from 'vue';
import { useStudentsStore } from '@/stores/students';

const students = useStudentsStore();
const term = ref(students.searchTerm);

function submit() {
  students.search(term.value);
}
function clear() {
  term.value = '';
  students.search('');
}
</script>

<template>
  <form class="search-form" role="search" @submit.prevent="submit">
    <label for="student-search" class="sr-only">Search students by name or ID</label>
    <input
      id="student-search"
      v-model="term"
      type="search"
      placeholder="Search by name or student ID..."
      autocomplete="off"
    />
    <button type="submit" class="btn btn-primary" :disabled="students.searching">
      {{ students.searching ? 'Searching...' : 'Search' }}
    </button>
    <button v-if="students.searchTerm" type="button" class="btn btn-secondary" @click="clear">Show all</button>
  </form>
</template>
