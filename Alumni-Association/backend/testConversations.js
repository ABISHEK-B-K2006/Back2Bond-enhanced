const mongoose = require('mongoose');
const User = require('./models/User');
const Message = require('./models/Message');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/alumni-association')
.then(async () => {
  console.log('Connected to MongoDB');
  
  // Test the aggregation pipeline
  try {
    // Get a sample user
    const user = await User.findOne({ userType: 'alumni', status: 'approved' });
    if (!user) {
      console.log('No alumni user found');
      process.exit(1);
    }
    
    console.log('Testing with user:', user._id);
    
    // Test the aggregation pipeline
    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [
            { senderId: user._id },
            { receiverId: user._id }
          ]
        }
      },
      {
        $sort: { timestamp: -1 }
      },
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ['$senderId', user._id] },
              '$receiverId',
              '$senderId'
            ]
          },
          lastMessage: { $first: '$messageText' },
          timestamp: { $first: '$timestamp' },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$receiverId', user._id] },
                    { $eq: ['$readStatus', 'sent'] }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $unwind: '$user'
      },
      {
        $project: {
          userId: '$_id',
          name: { $concat: ['$user.firstName', ' ', '$user.lastName'] },
          lastMessage: { $substr: ['$lastMessage', 0, 50] },
          timestamp: 1,
          unreadCount: 1
        }
      },
      {
        $sort: { timestamp: -1 }
      }
    ]);
    
    console.log('Conversations found:', conversations);
    process.exit(0);
  } catch (error) {
    console.error('Test error:', error);
    process.exit(1);
  }
})
.catch(err => {
  console.error('Database connection error:', err);
  process.exit(1);
});