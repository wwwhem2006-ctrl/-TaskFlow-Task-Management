const mongoose = require('mongoose');

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let lastError = null;
let listenersAttached = false;

/**
 * Sanitize error messages so connection strings or credentials are never exposed.
 */
function sanitizeErrorMessage(err) {
  if (!err || !err.message) {
    return 'Unable to connect to MongoDB.';
  }
  return err.message.replace(/mongodb(\+srv)?:\/\/[^\s]+/gi, '[MONGODB_URI]');
}

function attachListeners() {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('connected', () => {
    lastError = null;
    console.log('MongoDB connected.');
  });

  mongoose.connection.on('reconnected', () => {
    lastError = null;
    console.log('MongoDB reconnected.');
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected.');
  });

  mongoose.connection.on('error', (err) => {
    lastError = sanitizeErrorMessage(err);
    console.error('MongoDB connection error:', lastError);
  });
}

/**
 * Connect to MongoDB using MONGODB_URI without crashing the server on failure.
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri || !uri.trim()) {
    lastError = 'MONGODB_URI is not configured in environment variables.';
    console.error(lastError);
    return false;
  }

  attachListeners();

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    lastError = null;
    return true;
  } catch (err) {
    lastError = sanitizeErrorMessage(err);
    console.error('Failed to connect to MongoDB:', lastError);
    return false;
  }
}

/**
 * Return current database connection status from Mongoose readyState.
 */
function getDbStatus() {
  const readyState = mongoose.connection.readyState;
  const connected = readyState === 1;
  return {
    connected,
    state: READY_STATE_LABELS[readyState] || 'unknown',
    error: connected ? null : lastError || 'MongoDB is not connected.',
  };
}

module.exports = {
  connectDB,
  getDbStatus,
};
