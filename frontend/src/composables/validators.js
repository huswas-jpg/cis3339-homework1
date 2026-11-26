// Client-side validation rules. They mirror the Mongoose schemas on the
// server so the user gets instant feedback before a request is sent.

export function validateStudent({ name, studentId, phone, zip }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Name is required.';
  else if (name.trim().length > 100) errors.name = 'Name must be 100 characters or fewer.';

  if (!studentId.trim()) errors.studentId = 'Student ID is required.';
  else if (!/^\d{1,10}$/.test(studentId.trim())) errors.studentId = 'Student ID must be 1-10 digits.';

  const digits = phone.replace(/\D/g, '');
  if (!phone.trim()) errors.phone = 'Phone number is required.';
  else if (!/^[0-9()+\-.\s]+$/.test(phone) || digits.length < 7 || digits.length > 15)
    errors.phone = 'Enter 7-15 digits, e.g. 555-1234 or 713-555-1234.';

  if (!zip.trim()) errors.zip = 'ZIP code is required.';
  else if (!/^\d{5}(-\d{4})?$/.test(zip.trim())) errors.zip = 'ZIP code must be 5 digits (e.g. 77001).';

  return errors;
}

export function validateCourse({ courseId, name }) {
  const errors = {};
  if (!courseId.trim()) errors.courseId = 'Course ID is required.';
  else if (!/^[A-Za-z0-9][A-Za-z0-9 -]*$/.test(courseId.trim()))
    errors.courseId = 'Use letters, numbers, spaces and hyphens only (e.g. CIS 3339).';
  else if (courseId.trim().length > 20) errors.courseId = 'Course ID must be 20 characters or fewer.';

  if (!name.trim()) errors.name = 'Course name is required.';
  else if (name.trim().length > 120) errors.name = 'Course name must be 120 characters or fewer.';

  return errors;
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;
