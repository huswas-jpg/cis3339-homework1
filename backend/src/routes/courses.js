const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { HttpError } = require('../middleware/errors');
const { formatCourse, countEnrollments, str } = require('./helpers');

const router = express.Router();

/** "cis  3339" -> "CIS 3339" so lookups match how course IDs are stored. */
const normalizeCourseId = (value) => str(value).replace(/\s+/g, ' ').toUpperCase();

// GET /api/courses -> all courses with how many students are enrolled
router.get('/', async (req, res) => {
  const courses = await Course.find().sort({ courseId: 1 }).lean();
  const counts = await countEnrollments('course', courses.map((c) => c._id));
  res.json(courses.map((c) => formatCourse(c, counts.get(String(c._id)) || 0)));
});

// POST /api/courses -> add a course
router.post('/', async (req, res) => {
  const body = req.body || {};
  const data = { courseId: normalizeCourseId(body.courseId), name: str(body.name) };

  const missing = [];
  if (!data.courseId) missing.push('Course ID');
  if (!data.name) missing.push('Course name');
  if (missing.length) throw new HttpError(400, `Required: ${missing.join(', ')}.`);

  if (await Course.exists({ courseId: data.courseId })) {
    throw new HttpError(409, `Course ${data.courseId} already exists.`);
  }

  try {
    const course = await Course.create(data);
    res.status(201).json({ message: `Course ${course.courseId} added.`, course: formatCourse(course.toObject(), 0) });
  } catch (err) {
    if (err.code === 11000) throw new HttpError(409, `Course ${data.courseId} already exists.`);
    throw err;
  }
});

// DELETE /api/courses/:courseId -> delete a course and its enrollments
router.delete('/:courseId', async (req, res) => {
  const courseId = normalizeCourseId(req.params.courseId);
  const course = await Course.findOneAndDelete({ courseId }).lean();
  if (!course) throw new HttpError(404, `Course ${courseId} was not found.`);

  const { deletedCount } = await Enrollment.deleteMany({ course: course._id });
  res.json({
    message: `Course ${course.courseId} deleted${deletedCount ? ` along with ${deletedCount} enrollment(s)` : ''}.`,
    course: formatCourse(course, 0),
    removedEnrollments: deletedCount,
  });
});

module.exports = { router, normalizeCourseId };
