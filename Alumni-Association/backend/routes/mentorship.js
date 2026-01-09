const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const MentorshipController = require('../controllers/mentorshipController');

// Add a new mentorship request
router.post('/request', auth, MentorshipController.addMentorshipRequest);

// Get mentorship requests for the current user
router.get('/requests', auth, MentorshipController.getMentorshipRequests);

// Update mentorship request status (generic endpoint)
router.post('/requests/:requestId/:status', auth, MentorshipController.updateMentorshipRequestStatus);

module.exports = router;