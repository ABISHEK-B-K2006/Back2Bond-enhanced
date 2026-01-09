const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const { auth } = require('./middleware/auth');
const { MessageController } = require('./controllers/messageController');

// Mock Express app
const app = express();
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/alumni-association')
.then(async () => {
  console.log('Connected to MongoDB');
  
  // Get a sample alumni user
  const user = await User.findOne({ userType: 'alumni', status: 'approved' });
  if (!user) {
    console.log('No alumni user found');
    process.exit(1);
  }
  
  console.log('Testing with user:', user._id);
  
  // Create a mock request object
  const mockReq = {
    user: {
      id: user._id.toString(),
      _id: user._id
    }
  };
  
  // Create a mock response object
  const mockRes = {
    json: function(data) {
      console.log('Response data:', data);
      process.exit(0);
    },
    status: function(code) {
      console.log('Status code:', code);
      return this;
    }
  };
  
  // Test the getConversations method
  try {
    await MessageController.getConversations(mockReq, mockRes);
  } catch (error) {
    console.error('Controller error:', error);
    process.exit(1);
  }
})
.catch(err => {
  console.error('Database connection error:', err);
  process.exit(1);
});