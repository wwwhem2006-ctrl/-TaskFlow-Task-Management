require('dotenv').config();
const path = require('path');
const express = require('express');
const { connectDB, getDbStatus } = require('./config/db');
const taskRoutes = require('./routes/tasks');

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const PUBLIC_DIR = path.join(__dirname, 'public');

app.use(express.json());

// GET /api/health - Server and database connection status
app.get('/api/health', (req, res) => {
  const dbStatus = getDbStatus();
  const statusCode = dbStatus.connected ? 200 : 503;

  res.status(statusCode).json({
    status: dbStatus.connected ? 'ok' : 'degraded',
    server: 'running',
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
});

// REST API routes
app.use('/api/tasks', taskRoutes);

// Handle unknown API routes as JSON 404
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Serve frontend static assets from a single localhost origin
app.use(express.static(PUBLIC_DIR));

app.get('*', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

// Centralized error handling middleware
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }

  if (err.name === 'ValidationError') {
    const firstMessage = Object.values(err.errors)[0]?.message || 'Validation failed.';
    return res.status(400).json({ error: firstMessage });
  }

  console.error('Unhandled server error:', err.message);
  return res.status(500).json({ error: 'An unexpected server error occurred.' });
});

async function startServer() {
  const server = app.listen(PORT, () => {
    console.log(`TaskFlow server running at http://localhost:${PORT}`);
  });

  await connectDB();
  return server;
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
