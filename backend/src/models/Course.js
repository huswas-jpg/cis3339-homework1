const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    courseId: {
      type: String,
      required: [true, 'Course ID is required'],
      trim: true,
      uppercase: true,
      unique: true,
      maxlength: [20, 'Course ID must be 20 characters or fewer'],
      // e.g. "CIS 3339" - letters, numbers, spaces and hyphens
      match: [/^[A-Z0-9][A-Z0-9 -]*$/, 'Course ID can only contain letters, numbers, spaces and hyphens'],
    },
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
      maxlength: [120, 'Course name must be 120 characters or fewer'],
    },
  },
  { timestamps: true }
);

// Normalize spacing so "cis  3339" and "CIS 3339" count as the same course
courseSchema.pre('validate', function normalize() {
  if (typeof this.courseId === 'string') {
    this.courseId = this.courseId.trim().replace(/\s+/g, ' ').toUpperCase();
  }
});

module.exports = mongoose.model('Course', courseSchema);
