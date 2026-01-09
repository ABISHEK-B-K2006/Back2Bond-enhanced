const express = require('express');
const router = express.Router();
const { MessageController } = require('../controllers/messageController');
const { auth } = require('../middleware/auth');

// Send a message
router.post('/', auth, MessageController.sendMessage);

// Get conversation with a user
router.get('/conversation/:userId', auth, (req, res, next) => {
  console.log('Messages route hit:', req.params);
  console.log('User from auth:', req.user);
  next();
}, MessageController.getConversation);

// Get all conversations for a user
router.get('/conversations', auth, MessageController.getConversations);

// Get unread message count
router.get('/unread-count', auth, MessageController.getUnreadCount);

// Mark message as read
router.put('/mark-as-read', auth, MessageController.markAsRead);

module.exports = router;