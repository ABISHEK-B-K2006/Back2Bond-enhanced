const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const User = require('../models/User');
const Message = require('../models/Message');
const { recommendMentor } = require('../ai/recommendMentor');
const { summarizeChat } = require('../ai/summarizeChat');
const { analyzeFeedback } = require('../ai/analyzeFeedback');
const { suggestSchedule } = require('../ai/suggestSchedule');
const { balanceLoad } = require('../ai/balanceLoad');

// Get AI-recommended mentors for a student
router.post('/recommend-mentors', auth, async (req, res) => {
  try {
    const { department, interests, helpNeeded } = req.body;
    const studentId = req.user.id;

    // Get student profile
    const student = await User.findById(studentId);
    if (!student || student.userType !== 'student') {
      return res.status(400).json({
        success: false,
        message: 'Only students can request mentor recommendations'
      });
    }

    // Find eligible alumni mentors
    const mentors = await User.find({
      userType: 'alumni',
      status: 'approved',
      department: department || student.department,
      // Add other filters as needed
    }).limit(20); // Limit to reasonable number for AI processing

    if (mentors.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No mentors found matching your criteria'
      });
    }

    // Get AI recommendations
    const recommendations = await recommendMentor(
      {
        _id: student._id,
        department: student.department,
        interests: student.interests,
        skills: student.skills,
        helpNeeded: helpNeeded
      },
      mentors.map(mentor => ({
        _id: mentor._id,
        firstName: mentor.firstName,
        lastName: mentor.lastName,
        department: mentor.department,
        currentPosition: mentor.currentPosition,
        company: mentor.company,
        skills: mentor.skills,
        interests: mentor.interests,
        experiences: mentor.experiences
      }))
    );

    res.json({
      success: true,
      data: recommendations
    });
  } catch (error) {
    console.error('Mentor recommendation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get mentor recommendations'
    });
  }
});

// Get AI-generated chat summary
router.post('/summarize-chat', auth, async (req, res) => {
  try {
    const { userId } = req.body; // The other user in the conversation
    const currentUserId = req.user.id;

    // Get messages between the two users
    const messages = await Message.find({
      $or: [
        { senderId: currentUserId, receiverId: userId },
        { senderId: userId, receiverId: currentUserId }
      ]
    })
    .sort({ timestamp: -1 })
    .limit(10); // Last 10 messages

    if (messages.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No conversation found'
      });
    }

    // Generate AI summary
    const summary = await summarizeChat(messages, req.user.userType === 'alumni');

    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error('Chat summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate chat summary'
    });
  }
});

// Submit feedback for AI analysis
router.post('/submit-feedback', auth, async (req, res) => {
  try {
    const { sessionId, studentFeedback, alumniFeedback, sessionDetails } = req.body;
    
    // Get participants
    const student = await User.findById(sessionDetails.studentId);
    const alumni = await User.findById(sessionDetails.alumniId);
    
    if (!student || !alumni) {
      return res.status(404).json({
        success: false,
        message: 'Participants not found'
      });
    }

    // Prepare feedback data for AI analysis
    const feedbackData = {
      studentFeedback,
      alumniFeedback,
      sessionDetails,
      participants: {
        student: {
          department: student.department,
          interests: student.interests
        },
        alumni: {
          expertise: alumni.skills,
          company: alumni.company,
          position: alumni.currentPosition
        }
      }
    };

    // Analyze feedback with AI
    const analysis = await analyzeFeedback(feedbackData);

    res.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    console.error('Feedback analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to analyze feedback'
    });
  }
});

// Get AI-suggested schedule
router.post('/suggest-schedule', auth, async (req, res) => {
  try {
    const { participantAvailabilities, meetingPreferences } = req.body;

    // Get AI scheduling suggestions
    const scheduleSuggestions = await suggestSchedule(participantAvailabilities, meetingPreferences);

    res.json({
      success: true,
      data: scheduleSuggestions
    });
  } catch (error) {
    console.error('Schedule suggestion error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate schedule suggestions'
    });
  }
});

// Get AI load balancing recommendations
router.post('/balance-mentors', auth, async (req, res) => {
  try {
    const { mentors, studentRequest } = req.body;

    // Get AI load balancing recommendations
    const loadBalancing = await balanceLoad(mentors, studentRequest);

    res.json({
      success: true,
      data: loadBalancing
    });
  } catch (error) {
    console.error('Load balancing error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to balance mentor load'
    });
  }
});

module.exports = router;