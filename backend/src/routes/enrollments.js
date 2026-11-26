const express = require('express');
const mongoose = require('mongoose');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { HttpError } = require('../middleware/errors');
const { formatStudent, formatCourse, str } = require('./helpers');
const { normalizeCourseId } = require('./courses');

const router = express.Router();

// GET /api/enrollments?courseId=CIS%203339 -> roster of students in a course
router.get('/', async (req, res) => {
  const courseId = normalizeCourseId(req.query.courseId);
  if (!courseId) throw new HttpError(400, 'Please choose a course (courseId query parameter).');

  const course = await Course.findOne({ courseId }).lean();
  if (!course) throw new HttpError(404, `Course ${courseId} was not found.`);

  const enrollments = await Enrollment.find({ course: course._id }).populate('student').lean();
  const students = enrollments
    .filter((e) => e.student) // skip anything orphaned
    .map((e) => ({ ...formatStudent(e.student), enrollmentId: String(e._id), enrolledAt: e.createdAt }))
    .sort((a, b) => a.name.localeCompare(b.name));

  res.json({ course: formatCourse(course, students.length), students });
});

// POST /api/enrollments { studentId, courseId } -> enroll a student in a course
router.post('/', async (req, res) => {
  const body = req.body || {};
  const studentId = str(body.studentId);
  const courseId = normalizeCourseId(body.courseId);

  if (!studentId || !courseId) throw new HttpError(400, 'Please select both a student and a course.');

  // Referential integrity: both sides must exist
  const [student, course] = await Promise.all([
    Student.findOne({ studentId }).lean(),
    Course.findOne({ courseId }).lean(),
  ]);
  if (!student) throw new HttpError(404, `Student ${studentId} does not exist.`);
  if (!course) throw new HttpError(404, `Course ${courseId} does not exist.`);

  const duplicateMsg = `${student.name} is already enrolled in ${course.courseId}.`;
  if (await Enrollment.exists({ student: student._id, course: course._id })) {
    throw new HttpError(409, duplicateMsg);
  }

  try {
    const enrollment = await Enrollment.create({ student: student._id, course: course._id });
    res.status(201).json({
      message: `${student.name} enrolled in ${course.courseId}.`,
      enrollment: { id: String(enrollment._id), student: formatStudent(student), course: formatCourse(course) },
    });
  } catch (err) {
    if (err.code === 11000) throw new HttpError(409, duplicateMsg);
    throw err;
  }
});

// DELETE /api/enrollments/:id -> drop a single enrollment
router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Invalid enrollment id.');

  const enrollment = await Enrollment.findByIdAndDelete(req.params.id).populate(['student', 'course']).lean();
  if (!enrollment) throw new HttpError(404, 'Enrollment was not found.');

  const who = enrollment.student ? enrollment.student.name : 'Student';
  const what = enrollment.course ? enrollment.course.courseId : 'the course';
  res.json({ message: `${who} was removed from ${what}.` });
});

module.exports = router;
