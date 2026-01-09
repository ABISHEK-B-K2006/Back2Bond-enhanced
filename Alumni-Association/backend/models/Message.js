const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  receiverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  messageText: {
    type: String,
    required: true,
    trim: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  readStatus: {
    type: String,
    enum: ['sent', 'delivered', 'read'],
    default: 'sent'
  },
  // Sender role for clearer identification
  senderRole: {
    type: String,
    enum: ['student', 'alumni'],
    required: true
  },
  // Receiver role for clearer identification
  receiverRole: {
    type: String,
    enum: ['student', 'alumni'],
    required: true
  },
  // AI metadata for message analysis
  intent: {
    type: String,
    enum: ['resume', 'resume_help', 'higher_studies', 'project_guidance', 'interview_prep', 'startup_guidance', 'general_mentorship', 'career', 'internship', 'education', 'greeting', 'networking', 'other'],
    default: 'other'
  },
  summary: {
    type: String,
    default: ''
  },
  riskScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes for performance
messageSchema.index({ senderId: 1, receiverId: 1, timestamp: -1 });
messageSchema.index({ receiverId: 1, readStatus: 1 });
messageSchema.index({ timestamp: -1 });

module.exports = mongoose.model('Message', messageSchema);