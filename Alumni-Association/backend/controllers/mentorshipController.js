const User = require('../models/User');
const MentorshipRequest = require('../models/MentorshipRequest');
const Notification = require('../models/Notification');
const { NotificationController } = require('./notificationController');

class MentorshipController {
  // Add a new mentorship request
  static async addMentorshipRequest(req, res) {
    try {
      const { mentorId, mentorName, message } = req.body;
      const studentId = req.user.id;

      // Validate input
      if (!mentorId || !mentorName || !message) {
        return res.status(400).json({
          success: false,
          message: 'Mentor ID, mentor name, and message are required'
        });
      }

      // Check if both users exist
      const mentor = await User.findById(mentorId);
      const student = await User.findById(studentId);

      if (!mentor || !student) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Check if student is alumni (mentors should be alumni)
      if (mentor.userType !== 'alumni') {
        return res.status(400).json({
          success: false,
          message: 'Mentor must be an alumni'
        });
      }

      if (student.userType !== 'student') {
        return res.status(400).json({
          success: false,
          message: 'Only students can request mentorship'
        });
      }

      // Check if a request already exists between these users
      const existingRequest = await MentorshipRequest.findOne({
        studentId: studentId,
        mentorId: mentorId,
        status: 'pending'
      });

      if (existingRequest) {
        return res.status(400).json({
          success: false,
          message: 'A pending mentorship request already exists for this mentor'
        });
      }

      // Get student name
      const studentName = `${student.firstName} ${student.lastName}`;

      // Create the mentorship request
      const mentorshipRequest = new MentorshipRequest({
        studentId: studentId,
        studentName: studentName,
        mentorId: mentorId,
        mentorName: mentorName,
        message: message,
        status: 'pending',
        requestedAt: new Date()
      });

      await mentorshipRequest.save();

      // Create notification for the mentor
      await NotificationController.createMentorshipRequestNotification(studentId, mentorId);

      res.status(201).json({
        success: true,
        message: 'Mentorship request sent successfully',
        data: mentorshipRequest
      });
    } catch (error) {
      console.error('Add mentorship request error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to send mentorship request'
      });
    }
  }

  // Get mentorship requests for a user
  static async getMentorshipRequests(req, res) {
    try {
      const userId = req.user.id;
      const user = await User.findById(userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      let requests = [];

      if (user.userType === 'student') {
        // Return student's sent requests
        requests = await MentorshipRequest.find({ studentId: userId })
          .sort({ requestedAt: -1 });
      } else if (user.userType === 'alumni') {
        // Return alumni's received requests
        requests = await MentorshipRequest.find({ mentorId: userId })
          .sort({ requestedAt: -1 });
      }

      res.json({
        success: true,
        data: requests
      });
    } catch (error) {
      console.error('Get mentorship requests error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch mentorship requests'
      });
    }
  }

  // Accept a mentorship request
  static async acceptMentorshipRequest(req, res) {
    try {
      const { requestId } = req.params;
      const alumniId = req.user.id;
      const { scheduledTime, alumniResponse } = req.body;

      // Find the mentorship request
      const mentorshipRequest = await MentorshipRequest.findById(requestId);

      if (!mentorshipRequest) {
        return res.status(404).json({
          success: false,
          message: 'Mentorship request not found'
        });
      }

      // Check if the current user is the mentor for this request
      if (mentorshipRequest.mentorId.toString() !== alumniId) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to accept this request'
        });
      }

      // Check if the request is still pending
      if (mentorshipRequest.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: 'This request has already been processed'
        });
      }

      // Update the request status
      mentorshipRequest.status = 'accepted';
      mentorshipRequest.scheduledTime = scheduledTime ? new Date(scheduledTime) : null;
      mentorshipRequest.alumniResponse = alumniResponse || 'Looking forward to guiding you';
      mentorshipRequest.updatedAt = new Date();

      await mentorshipRequest.save();

      // Create notification for the student
      // await NotificationController.createMentorshipAcceptedNotification(alumniId, requestId);

      res.json({
        success: true,
        message: 'Mentorship request accepted',
        data: mentorshipRequest
      });
    } catch (error) {
      console.error('Accept mentorship request error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to accept mentorship request'
      });
    }
  }

  // Reject a mentorship request
  static async rejectMentorshipRequest(req, res) {
    try {
      const { requestId } = req.params;
      const alumniId = req.user.id;
      const { alumniResponse } = req.body;

      // Find the mentorship request
      const mentorshipRequest = await MentorshipRequest.findById(requestId);

      if (!mentorshipRequest) {
        return res.status(404).json({
          success: false,
          message: 'Mentorship request not found'
        });
      }

      // Check if the current user is the mentor for this request
      if (mentorshipRequest.mentorId.toString() !== alumniId) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to reject this request'
        });
      }

      // Check if the request is still pending
      if (mentorshipRequest.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: 'This request has already been processed'
        });
      }

      // Update the request status
      mentorshipRequest.status = 'declined';
      mentorshipRequest.alumniResponse = alumniResponse || 'Thank you for your request';
      mentorshipRequest.updatedAt = new Date();

      await mentorshipRequest.save();

      res.json({
        success: true,
        message: 'Mentorship request declined',
        data: mentorshipRequest
      });
    } catch (error) {
      console.error('Reject mentorship request error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to reject mentorship request'
      });
    }
  }

  // Update mentorship request status (generic function)
  static async updateMentorshipRequestStatus(req, res) {
    try {
      const { requestId, status } = req.params;
      const userId = req.user.id;
      const { scheduledTime, alumniResponse } = req.body;

      // Validate status
      const validStatuses = ['pending', 'accepted', 'declined'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status'
        });
      }

      // Find the mentorship request
      const mentorshipRequest = await MentorshipRequest.findById(requestId);

      if (!mentorshipRequest) {
        return res.status(404).json({
          success: false,
          message: 'Mentorship request not found'
        });
      }

      // Check if the current user is authorized to update this request
      if (mentorshipRequest.studentId.toString() !== userId && mentorshipRequest.mentorId.toString() !== userId) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to update this request'
        });
      }

      // Update the request status
      mentorshipRequest.status = status;
      if (scheduledTime) {
        mentorshipRequest.scheduledTime = new Date(scheduledTime);
      }
      if (alumniResponse) {
        mentorshipRequest.alumniResponse = alumniResponse;
      }
      mentorshipRequest.updatedAt = new Date();

      await mentorshipRequest.save();

      res.json({
        success: true,
        message: `Mentorship request ${status}`,
        data: mentorshipRequest
      });
    } catch (error) {
      console.error('Update mentorship request status error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update mentorship request status'
      });
    }
  }
}

module.exports = MentorshipController;