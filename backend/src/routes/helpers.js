const Enrollment = require('../models/Enrollment');

/** Safely turn a request value into a trimmed string. */
const str = (value) => (value === undefined || value === null ? '' : String(value).trim());

/** Escape user text so it can be used inside a RegExp search. */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const formatStudent = (s, enrollmentCount) => ({
  id: String(s._id),
  name: s.name,
  studentId: s.studentId,
  phone: s.phone,
  zip: s.zip,
  ...(enrollmentCount !== undefined && { enrollmentCount }),
});

const formatCourse = (c, enrollmentCount) => ({
  id: String(c._id),
  courseId: c.courseId,
  name: c.name,
  ...(enrollmentCount !== undefined && { enrollmentCount }),
});

/** Returns a Map of id -> number of enrollments for a list of student or course ids. */
async function countEnrollments(field, ids) {
  if (!ids.length) return new Map();
  const rows = await Enrollment.aggregate([
    { $match: { [field]: { $in: ids } } },
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((r) => [String(r._id), r.count]));
}

module.exports = { str, escapeRegex, formatStudent, formatCourse, countEnrollments };
