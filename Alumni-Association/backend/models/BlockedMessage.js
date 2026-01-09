const mongoose = require('mongoose');

const blockedMessageSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  originalText: {
    type: String,
    required: true,
    trim: true
  },
  reason: {
    type: String,
    required: true,
    trim: true
  },
  reasonType: {
    type: String,
    enum: ['banned_words', 'spam', 'low_value', 'pii', 'other'],
    required: true
  },
  intent: {
    type: String,
    enum: ['resume', 'career', 'internship', 'project', 'interview', 'education', 'mentorship', 'greeting', 'networking', 'other'],
    default: 'other'
  },
  riskScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for performance
blockedMessageSchema.index({ userId: 1, timestamp: -1 });
blockedMessageSchema.index({ reasonType: 1, timestamp: -1 });
blockedMessageSchema.index({ timestamp: -1 });

module.exports = mongoose.model('BlockedMessage', blockedMessageSchema);