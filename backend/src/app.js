const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const { isConnected } = require('./db');
const { requireDatabase, notFoundApi, errorHandler } = require('./middleware/errors');
const studentRoutes = require('./routes/students');
const { router: courseRoutes } = require('./routes/courses');
const enrollmentRoutes = require('./routes/enrollments');

const DIST_DIR = path.join(__dirname, '..', '..', 'frontend', 'dist');

function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  // ---- REST API ----
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', database: isConnected() ? 'connected' : 'disconnected' });
  });
  app.use('/api', requireDatabase);
  app.use('/api/students', studentRoutes);
  app.use('/api/courses', courseRoutes);
  app.use('/api/enrollments', enrollmentRoutes);
  app.use('/api', notFoundApi);

  // ---- Vue production build ----
  const indexHtml = path.join(DIST_DIR, 'index.html');
  app.use(express.static(DIST_DIR));

  // History-mode fallback: any other GET returns index.html so that
  // refreshing /courses or /enrollments doesn't give a 404.
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    if (!fs.existsSync(indexHtml)) {
      return res
        .status(503)
        .type('text')
        .send('Frontend build not found. Run "npm run build" in the project root, then restart the server.');
    }
    res.sendFile(indexHtml);
  });

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
