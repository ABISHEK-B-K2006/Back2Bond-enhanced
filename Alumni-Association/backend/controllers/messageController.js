const User = require('../models/User');
const Message = require('../models/Message');
const Follow = require('../models/Follow');
const BlockedMessage = require('../models/BlockedMessage');
const { analyzeMessage } = require('../ai/analyzeMessage');
const { protectPrivacy } = require('../ai/protectPrivacy');
const { classifyIntent } = require('../ai/classifyIntent');
const { aiModerateMessage } = require('../ai/aiModeration');
const mongoose = require('mongoose');

// We'll initialize this when the server starts
let webSocketServer = null;

// Function to set the WebSocket server instance
const setWebSocketServer = (wss) => {
  webSocketServer = wss;
};

class MessageController {
  // Send a message
  static async sendMessage(req, res) {
    try {
      const { receiverId, messageText } = req.body;
      const senderId = req.user.id;

      console.log('SendMessage called with:', { senderId, receiverId, messageText: messageText?.substring(0, 50) });

      // Validate input
      if (!receiverId || !messageText) {
        return res.status(400).json({
          success: false,
          message: 'Receiver ID and message text are required'
        });
      }

      // Check if sender is trying to message themselves
      if (senderId === receiverId) {
        return res.status(400).json({
          success: false,
          message: 'You cannot send a message to yourself'
        });
      }

      // Check if receiver exists and is approved
      // More flexible user lookup as per troubleshooting guide
      let receiver = await User.findOne({
        _id: receiverId
      });

      if (!receiver) {
        // Check if this ID exists in the database at all
        const userExists = await User.findById(receiverId);
        if (userExists) {
          return res.status(404).json({
            success: false,
            message: `User found but with ID mismatch. User exists with ID: ${userExists._id}, Type: ${userExists.userType}, Status: ${userExists.status}`
          });
        }
        
        return res.status(404).json({
          success: false,
          message: `User not found with ID: ${receiverId}. Please verify the receiver ID is correct.`
        });
      }
      
      console.log('Receiver details:', { id: receiver._id, userType: receiver.userType, status: receiver.status });

      // Check if user is approved
      if (receiver.status !== 'approved') {
        return res.status(403).json({
          success: false,
          message: `User found but not approved. Status: ${receiver.status}, Type: ${receiver.userType}. Please wait for admin approval.`
        });
      }

      // Check if user type is valid
      if (!['student', 'alumni'].includes(receiver.userType)) {
        return res.status(403).json({
          success: false,
          message: `User has invalid type: ${receiver.userType}`
        });
      }

      // Check if sender can message the receiver based on user types
      const sender = await User.findById(senderId);
      
      if (!sender) {
        return res.status(404).json({
          success: false,
          message: 'Sender not found. Authentication may have expired.'
        });
      }
      
      console.log('Sender details:', { id: sender._id, userType: sender.userType, status: sender.status });
      
      // Validate sender user type
      if (!['student', 'alumni'].includes(sender.userType)) {
        return res.status(403).json({
          success: false,
          message: `Invalid sender user type: ${sender.userType}`
        });
      }
      
      // Validate sender status
      if (sender.status !== 'approved') {
        return res.status(403).json({
          success: false,
          message: `Sender account not approved. Status: ${sender.status}`
        });
      }

      console.log('SendMessage - Sender:', { id: senderId, userType: sender.userType });
      console.log('SendMessage - Receiver:', { id: receiverId, userType: receiver.userType });

      let followRecord;
      
      // Enhanced follow relationship validation with better error messages
      if (sender.userType === 'student' && receiver.userType === 'alumni') {
        console.log('Checking student -> alumni follow relationship for sending');
        // Student messaging alumni - student must follow alumni
        followRecord = await Follow.findOne({
          followerId: senderId,
          followingId: receiverId,
          status: 'approved'
        });
        console.log('Student -> alumni follow record for sending:', followRecord);
      } else if (sender.userType === 'alumni' && receiver.userType === 'student') {
        console.log('Checking alumni -> student follow relationship for sending');
        // Alumni messaging student - student must follow alumni
        followRecord = await Follow.findOne({
          followerId: receiverId,
          followingId: senderId,
          status: 'approved'
        });
        console.log('Alumni -> student follow record for sending:', followRecord);
      } else if (sender.userType === 'student' && receiver.userType === 'student') {
        // Student to student messaging - might be allowed in some cases
        console.log('Student to student messaging');
        return res.status(403).json({
          success: false,
          message: 'Student to student messaging is not allowed'
        });
      } else if (sender.userType === 'alumni' && receiver.userType === 'alumni') {
        // Alumni to alumni messaging - might be allowed in some cases
        console.log('Alumni to alumni messaging');
        return res.status(403).json({
          success: false,
          message: 'Alumni to alumni messaging is not allowed'
        });
      } else {
        console.log('Invalid user type combination for sending:', sender.userType, '->', receiver.userType);
        return res.status(403).json({
          success: false,
          message: `Invalid messaging combination: ${sender.userType} -> ${receiver.userType}`
        });
      }

      if (!followRecord) {
        console.log('No follow record found for message sending');
        // Provide more specific error messages
        const pendingFollow = await Follow.findOne({
          $or: [
            { followerId: senderId, followingId: receiverId },
            { followerId: receiverId, followingId: senderId }
          ],
          status: 'pending'
        });
        
        if (pendingFollow) {
          return res.status(403).json({
            success: false,
            message: 'Follow request is pending approval'
          });
        }
        
        return res.status(403).json({
          success: false,
          message: 'You must follow this user to send a message. Please send a follow request first.'
        });
      }

      // Create message with sender and receiver roles
      const message = new Message({
        senderId,
        receiverId,
        messageText,
        senderRole: sender.userType,
        receiverRole: receiver.userType  // Add receiver role
      });

      // 🔐 LEVEL 1: AI Message Moderation (SMART MODERATION)
      
      // ✅ Check if this is the first message between these users
      const previousMessages = await Message.countDocuments({
        $or: [
          { senderId: senderId, receiverId: receiverId },
          { senderId: receiverId, receiverId: senderId }
        ]
      });
      
      const isFirstMessage = previousMessages === 0;
      
      // ✅ Smart AI Moderation (replaces keyword-based filtering)
      // Only apply strict moderation for non-first messages
      if (!isFirstMessage) {
        try {
          const moderationResult = await aiModerateMessage(messageText, sender.userType, receiver.userType);
          
          if (!moderationResult.allow) {
            // Log blocked message for learning
            await BlockedMessage.create({
              userId: senderId,
              originalText: messageText,
              reason: moderationResult.reason,
              reasonType: 'ai_moderation',
              intent: 'other',
              riskScore: 50
            });
            
            // Increment user warning count (but not for alumni sending to students)
            if (!(sender.userType === 'alumni' && receiver.userType === 'student')) {
              await User.findByIdAndUpdate(senderId, { $inc: { aiWarnings: 1 } });
            }
            
            // Return flagged message with friendly system message
            let systemMessage = moderationResult.reason;
            
            // Customize system messages based on role combinations
            if (sender.userType === 'student' && receiver.userType === 'alumni') {
              systemMessage = "⚠️ Your message may be inappropriate. Please keep the conversation professional.";
            } else if (sender.userType === 'alumni' && receiver.userType === 'student') {
              systemMessage = "⚠️ Message blocked due to potential safety concern. Please rephrase respectfully.";
            } else {
              systemMessage = "⚠️ Please rephrase your message.";
            }
            
            return res.status(200).json({
              success: true,
              flagged: true,
              systemMessage: systemMessage
            });
          }
        } catch (moderationError) {
          console.error('AI moderation error:', moderationError);
          // Continue without moderation if AI fails
        }
      }
      
      // 🛡️ LEVEL 2: AI Privacy + Auto Masking (Already GOOD — Enhance It)
      let piiDetected = false;
      let senderWarnings = 0;
      
      // Step 1: Privacy Protection
      try {
        const privacyResult = await protectPrivacy(messageText);
        if (privacyResult.containsPII) {
          piiDetected = true;
          // Replace message with sanitized version
          message.messageText = privacyResult.sanitizedMessage;
          console.log('PII detected and masked:', privacyResult.warningMessage);
          
          // Log blocked message for learning
          await BlockedMessage.create({
            userId: senderId,
            originalText: messageText,
            reason: 'PII detected and masked',
            reasonType: 'pii',
            intent: 'other',
            riskScore: 30
          });
          
          // Increment user warning count
          await User.findByIdAndUpdate(senderId, { $inc: { aiWarnings: 1 } });
        }
      } catch (privacyError) {
        console.error('Privacy protection error:', privacyError);
        // Continue without privacy protection if it fails
      }
      
      // Step 2: Message Formatting and Intent Classification
      try {
        const analysis = await analyzeMessage(messageText);
        const intentClassification = await classifyIntent(messageText);
        
        // Update message with AI analysis results
        message.intent = intentClassification.intent || analysis.intent || 'other';
        message.summary = analysis.summary || messageText.substring(0, 200);
        
        // Use formatted message if significantly improved
        if (analysis.formattedMessage && analysis.formattedMessage.length > messageText.length * 1.2) {
          message.messageText = analysis.formattedMessage;
        }
      } catch (aiError) {
        console.error('AI analysis error:', aiError);
        // Continue without enhanced formatting if it fails
      }
      
      // 🧠 LEVEL 3: AI Learning System
      // Check if user has too many warnings (but be more lenient with alumni)
      const updatedSender = await User.findById(senderId);
      const maxWarnings = sender.userType === 'alumni' ? 50 : 25; // Much higher limits for testing
      
      if (updatedSender.aiWarnings > maxWarnings) {
        // Restrict account
        await User.findByIdAndUpdate(senderId, { accountRestricted: true });
        
        // Return flagged message with friendly system message
        return res.status(200).json({
          success: true,
          flagged: true,
          systemMessage: "⚠️ Too many policy violations. Please review community guidelines."
        });
      }

      await message.save();

      // Populate sender and receiver details
      await message.populate('senderId', 'firstName lastName profilePicture');
      await message.populate('receiverId', 'firstName lastName profilePicture');

      // Send real-time update via WebSocket
      if (webSocketServer) {
        webSocketServer.sendToUser(receiverId, {
          type: 'new_message',
          data: message
        });
      }

      res.status(201).json({
        success: true,
        message: 'Message sent successfully',
        data: { message }
      });
    } catch (error) {
      console.error('Send message error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to send message'
      });
    }
  }

  // Get conversation between two users
  static async getConversation(req, res) {
    try {
      console.log('Get conversation called with params:', req.params);
      console.log('User ID from auth:', req.user.id);
      
      const { userId } = req.params; // The other user in the conversation
      const currentUserId = req.user.id;

      // Validate userId parameter
      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'User ID is required'
        });
      }

      console.log('Validating conversation between:', currentUserId, 'and', userId);

      // Check if current user can message the other user
      // For students: they must follow the alumni
      // For alumni: students must follow them
      
      // First, get the user types
      const currentUser = await User.findById(currentUserId);
      const otherUser = await User.findById(userId);
      
      console.log('Current user:', { id: currentUserId, userType: currentUser?.userType });
      console.log('Other user:', { id: userId, userType: otherUser?.userType });
      
      if (!currentUser || !otherUser) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      let followRecord;
      
      // Role-aware follow relationship validation
      if (currentUser.userType === 'student' && otherUser.userType === 'alumni') {
        console.log('Checking student -> alumni follow relationship');
        // Student messaging alumni - student must follow alumni
        followRecord = await Follow.findOne({
          followerId: currentUserId,
          followingId: userId,
          status: 'approved'
        });
        console.log('Student -> alumni follow record:', followRecord);
      } else if (currentUser.userType === 'alumni' && otherUser.userType === 'student') {
        console.log('Checking alumni -> student follow relationship');
        // Alumni messaging student - student must follow alumni
        followRecord = await Follow.findOne({
          followerId: userId,
          followingId: currentUserId,
          status: 'approved'
        });
        console.log('Alumni -> student follow record:', followRecord);
      } else if (currentUser.userType === 'student' && otherUser.userType === 'student') {
        // Student to student messaging - not allowed in this implementation
        console.log('Student to student messaging not allowed');
        return res.status(403).json({
          success: false,
          message: 'Messaging between students is not allowed'
        });
      } else if (currentUser.userType === 'alumni' && otherUser.userType === 'alumni') {
        // Alumni to alumni messaging - not allowed in this implementation
        console.log('Alumni to alumni messaging not allowed');
        return res.status(403).json({
          success: false,
          message: 'Messaging between alumni is not allowed'
        });
      } else {
        console.log('Invalid user type combination:', currentUser.userType, '->', otherUser.userType);
        return res.status(403).json({
          success: false,
          message: 'Messaging not allowed between these user types'
        });
      }

      console.log('Follow record found:', followRecord);

      if (!followRecord) {
        return res.status(403).json({
          success: false,
          message: 'You must follow this user to view the conversation'
        });
      }

      // Get messages between the two users
      const messages = await Message.find({
        $or: [
          { senderId: currentUserId, receiverId: userId },
          { senderId: userId, receiverId: currentUserId }
        ]
      })
      .populate('senderId', 'firstName lastName profilePicture')
      .populate('receiverId', 'firstName lastName profilePicture')
      .sort({ timestamp: 1 }); // Oldest first

      console.log('Messages found:', messages.length);

      // Mark messages as read if current user is the receiver
      await Message.updateMany(
        { receiverId: currentUserId, senderId: userId, readStatus: 'sent' },
        { readStatus: 'read' }
      );

      res.json({
        success: true,
        data: { messages }
      });
    } catch (error) {
      console.error('Get conversation error:', error);
      // More detailed error response
      res.status(500).json({
        success: false,
        message: 'Failed to fetch conversation: ' + error.message
      });
    }
  }

  // Get unread message count
  static async getUnreadCount(req, res) {
    try {
      const userId = req.user.id;

      const unreadCount = await Message.countDocuments({
        receiverId: userId,
        readStatus: 'sent'
      });

      res.json({
        success: true,
        data: { unreadCount }
      });
    } catch (error) {
      console.error('Get unread count error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch unread message count'
      });
    }
  }

  // Get conversations for a user (alumni or student)
  static async getConversations(req, res) {
    try {
      const userId = req.user.id;
      
      // Add validation
      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'User ID missing from request'
        });
      }

      console.log('Getting conversations for user:', userId);

      // Get all unique users that have messaged this user
      const conversations = await Message.aggregate([
        {
          $match: {
            $or: [
              { senderId: new mongoose.Types.ObjectId(userId) },
              { receiverId: new mongoose.Types.ObjectId(userId) }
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
                { $eq: ['$senderId', new mongoose.Types.ObjectId(userId)] },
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
                      { $eq: ['$receiverId', new mongoose.Types.ObjectId(userId)] },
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

      console.log('Conversations found:', conversations.length);

      res.json({
        success: true,
        data: { conversations }
      });
    } catch (error) {
      console.error('Get conversations error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch conversations: ' + error.message
      });
    }
  }

  // Mark message as read
  static async markAsRead(req, res) {
    try {
      const { messageId } = req.body;
      const userId = req.user.id;

      const message = await Message.findOneAndUpdate(
        { _id: messageId, receiverId: userId },
        { readStatus: 'read' },
        { new: true }
      );

      if (!message) {
        return res.status(404).json({
          success: false,
          message: 'Message not found'
        });
      }

      res.json({
        success: true,
        message: 'Message marked as read',
        data: { message }
      });
    } catch (error) {
      console.error('Mark as read error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to mark message as read'
      });
    }
  }
}

module.exports = { MessageController, setWebSocketServer };