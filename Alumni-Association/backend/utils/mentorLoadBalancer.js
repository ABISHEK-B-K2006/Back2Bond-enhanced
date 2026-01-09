/**
 * Mentor load balancer utility
 * 
 * This file contains functions to balance mentor workload and prevent overload
 */

const User = require('../models/User');

/**
 * Check if a mentor is overloaded
 * @param {Object} mentor - The mentor object
 * @returns {boolean} True if mentor is overloaded
 */
function isMentorOverloaded(mentor) {
  // Check if mentor has too many active mentees
  // This is a simplified check - in a real system, you'd check actual mentorship relationships
  return mentor.activeMentees > 10;
}

/**
 * Get mentor load score (lower is better)
 * @param {Object} mentor - The mentor object
 * @returns {number} Load score (0-100)
 */
function getMentorLoadScore(mentor) {
  // Calculate load score based on various factors
  let score = 0;
  
  // Base load from active mentees
  score += (mentor.activeMentees || 0) * 5;
  
  // Load from recent activity
  score += (mentor.recentMessages || 0) * 2;
  
  // Load from pending requests
  score += (mentor.pendingRequests || 0) * 3;
  
  // Capacity factor (mentors with higher capacity get lower scores)
  const capacity = mentor.mentorship?.capacity || 10;
  score = score * (10 / capacity); // Normalize to capacity of 10
  
  return Math.min(score, 100);
}

/**
 * Balance mentor load and suggest alternatives
 * @param {Object[]} mentors - Array of mentor objects
 * @param {Object} studentRequest - Student request details
 * @returns {Object} Load balancing recommendation
 */
async function balanceMentorLoad(mentors, studentRequest) {
  // Sort mentors by load score (ascending - lower load first)
  const mentorsWithLoad = mentors.map(mentor => ({
    ...mentor,
    loadScore: getMentorLoadScore(mentor)
  }));
  
  mentorsWithLoad.sort((a, b) => a.loadScore - b.loadScore);
  
  // Find the best mentors (lowest load, good match)
  const bestMentors = mentorsWithLoad.slice(0, 5);
  
  // Check if the top mentor is overloaded
  const topMentor = bestMentors[0];
  if (topMentor && isMentorOverloaded(topMentor)) {
    return {
      overloaded: true,
      suggestedMentors: bestMentors.slice(1, 4), // Skip the overloaded mentor
      message: "The recommended mentor is currently at full capacity. Here are alternative mentors with similar expertise.",
      delayRequest: true
    };
  }
  
  return {
    overloaded: false,
    suggestedMentors: bestMentors.slice(0, 3),
    message: null,
    delayRequest: false
  };
}

/**
 * Notify student about mentor load balancing
 * @param {Object} student - Student object
 * @param {Object} recommendation - Load balancing recommendation
 * @returns {Object} Notification message
 */
function createLoadBalancingNotification(student, recommendation) {
  if (recommendation.overloaded) {
    return {
      type: "info",
      title: "Mentor Capacity Reached",
      message: recommendation.message,
      suggestedMentors: recommendation.suggestedMentors
    };
  }
  
  return null;
}

module.exports = {
  isMentorOverloaded,
  getMentorLoadScore,
  balanceMentorLoad,
  createLoadBalancingNotification
};