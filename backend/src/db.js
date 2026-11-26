const mongoose = require('mongoose');
const Student = require('./models/Student');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');

const RETRY_MS = 5000;

/**
 * Create the collections and indexes if they don't exist yet.
 * This lets the app run against a brand-new, empty database with no
 * manual setup, migration or seed step.
 */
async function initCollections() {
  for (const model of [Student, Course, Enrollment]) {
    try {
      await model.createCollection();
    } catch (err) {
      // 48 = NamespaceExists (collection is already there) - that's fine
      if (err.code !== 48) throw err;
    }
    await model.syncIndexes();
  }
}

/**
 * Connect to MongoDB. If MongoDB isn't running yet we keep retrying
 * instead of crashing, and the API answers 503 until it's connected.
 */
async function connectWithRetry(uri) {
  for (;;) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      await initCollections();
      console.log(`Connected to MongoDB: ${mongoose.connection.name}`);
      return;
    } catch (err) {
      console.error(`MongoDB connection failed (${err.message}). Retrying in ${RETRY_MS / 1000}s...`);
      console.error('Make sure MongoDB Community Edition is running and MONGODB_URI in .env is correct.');
      await mongoose.disconnect().catch(() => {});
      await new Promise((resolve) => setTimeout(resolve, RETRY_MS));
    }
  }
}

mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));
mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected'));

const isConnected = () => mongoose.connection.readyState === 1;

module.exports = { connectWithRetry, isConnected };
