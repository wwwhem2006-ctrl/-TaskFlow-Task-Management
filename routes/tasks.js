const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');

const router = express.Router();

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function ensureDbConnected(res) {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      error:
        'Database is not connected. Verify MongoDB is running and MONGODB_URI is configured.',
    });
    return false;
  }
  return true;
}

// GET /api/tasks - Retrieve all tasks
router.get(
  '/',
  asyncHandler(async (req, res) => {
    if (!ensureDbConnected(res)) return;

    const tasks = await Task.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({ tasks });
  })
);

// POST /api/tasks - Add a new task
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const rawText = req.body && req.body.text;
    if (typeof rawText !== 'string') {
      return res.status(400).json({
        error: 'Task text must be a valid string.',
      });
    }

    const text = rawText.trim();
    if (!text) {
      return res.status(400).json({
        error: 'Task text cannot be empty or whitespace-only.',
      });
    }

    if (text.length > 200) {
      return res.status(400).json({
        error: 'Task text must be 200 characters or fewer.',
      });
    }

    if (!ensureDbConnected(res)) return;

    const task = await Task.create({ text });
    return res.status(201).json({ task });
  })
);

// DELETE /api/tasks/:id - Delete a task
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: 'Invalid task ID format.',
      });
    }

    if (!ensureDbConnected(res)) return;

    const deleted = await Task.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        error: 'Task not found.',
      });
    }

    return res.status(200).json({
      message: 'Task deleted successfully.',
      id: deleted._id,
    });
  })
);

module.exports = router;
