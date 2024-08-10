const mongoose = require('mongoose');

const llamaAiSessionSchema = new mongoose.Schema({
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

const LlamaAiSession = mongoose.model('LlamaAiSession', llamaAiSessionSchema);

module.exports = LlamaAiSession;
