const mongoose = require('mongoose');
const { isConnected } = require('../db');

class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/** Reject API calls with 503 while the database is unavailable. */
function requireDatabase(req, res, next) {
  if (!isConnected()) {
    return res.status(503).json({ error: 'Database is not available. Please make sure MongoDB is running.' });
  }
  next();
}

function notFoundApi(req, res) {
  res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, ...(err.details && { details: err.details }) });
  }

  // Schema validation failed -> 400 with a message per field
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.fromEntries(Object.entries(err.errors).map(([field, e]) => [field, e.message]));
    return res.status(400).json({ error: Object.values(details).join('. '), details });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: `Invalid value for ${err.path}` });
  }

  // Unique index violation -> 409 Conflict
  if (err && err.code === 11000) {
    return res.status(409).json({ error: 'That record already exists.' });
  }

  // Malformed JSON body
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON.' });
  }

  if (err instanceof mongoose.Error.MongooseServerSelectionError || err?.name === 'MongoNetworkError') {
    return res.status(503).json({ error: 'Database is not available. Please make sure MongoDB is running.' });
  }

  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
}

module.exports = { HttpError, requireDatabase, notFoundApi, errorHandler };
