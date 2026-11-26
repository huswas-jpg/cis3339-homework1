const express = require('express');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');
const { HttpError } = require('../middleware/errors');
const { formatStudent, formatCourse, countEnrollments, escapeRegex, str } = require('./helpers');

const router = express.Router();

// GET /api/students?search=john  -> list (or search by name / student ID)
router.get('/', async (req, res) => {
  const search = str(req.query.search);
  const filter = search
    ? { $or: [{ name: { $regex: escapeRegex(search), $options: 'i' } }, { studentId: search }] }
    : {};

  const students = await Student.find(filter).sort({ name: 1, studentId: 1 }).lean();
  const counts = await countEnrollments('student', students.map((s) => s._id));
  res.json(students.map((s) => formatStudent(s, counts.get(String(s._id)) || 0)));
});

// GET /api/students/:studentId -> one student plus their courses
router.get('/:studentId', async (req, res) => {
  const student = await Student.findOne({ studentId: str(req.params.studentId) }).lean();
  if (!student) throw new HttpError(404, `Student ${req.params.studentId} was not found.`);

  const enrollments = await Enrollment.find({ student: student._id }).populate('course').lean();
  const courses = enrollments.filter((e) => e.course).map((e) => formatCourse(e.course));
  res.json({ ...formatStudent(student, courses.length), courses });
});

// POST /api/students -> add a student
router.post('/', async (req, res) => {
  const body = req.body || {};
  const data = {
    name: str(body.name),
    studentId: str(body.studentId ?? body.id),
    phone: str(body.phone),
    zip: str(body.zip),
  };

  const missing = Object.entries({ Name: data.name, 'Student ID': data.studentId, Phone: data.phone, 'ZIP code': data.zip })
    .filter(([, v]) => !v)
    .map(([k]) => k);
  if (missing.length) throw new HttpError(400, `Required: ${missing.join(', ')}.`);

  if (await Student.exists({ studentId: data.studentId })) {
    throw new HttpError(409, `A student with ID ${data.studentId} already exists.`);
  }

  try {
    const student = await Student.create(data);
    res.status(201).json({ message: `Student ${student.name} added.`, student: formatStudent(student.toObject(), 0) });
  } catch (err) {
    // Race condition: unique index caught a duplicate that slipped past the check above
    if (err.code === 11000) throw new HttpError(409, `A student with ID ${data.studentId} already exists.`);
    throw err;
  }
});

// DELETE /api/students/:studentId -> delete a student and their enrollments
router.delete('/:studentId', async (req, res) => {
  const student = await Student.findOneAndDelete({ studentId: str(req.params.studentId) }).lean();
  if (!student) throw new HttpError(404, `Student ${req.params.studentId} was not found.`);

  const { deletedCount } = await Enrollment.deleteMany({ student: student._id });
  res.json({
    message: `Student ${student.name} deleted${deletedCount ? ` along with ${deletedCount} enrollment(s)` : ''}.`,
    student: formatStudent(student, 0),
    removedEnrollments: deletedCount,
  });
});

module.exports = router;
