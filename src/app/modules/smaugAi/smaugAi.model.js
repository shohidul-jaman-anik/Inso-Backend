const mongoose = require('mongoose');

const smaugAiSessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  sessionId: String,
  responses: [
    {
      response: String,
      prompt: String,
      done: Boolean,
      total_duration: Number,
      load_duration: Number,
      created_at: { type: Date, default: Date.now },
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

const SmaugAiSession = mongoose.model('SmaugAiSession', smaugAiSessionSchema);

module.exports = SmaugAiSession;
