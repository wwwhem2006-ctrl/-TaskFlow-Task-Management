const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, 'Task text is required.'],
      trim: true,
      minlength: [1, 'Task text cannot be empty or whitespace-only.'],
      maxlength: [200, 'Task text must be 200 characters or fewer.'],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Task', taskSchema);
