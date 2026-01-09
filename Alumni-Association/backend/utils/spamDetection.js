/**
 * Spam detection utilities for AI moderation
 * 
 * This file contains functions to detect spam and low-quality messages
 */

/**
 * Check if text contains banned words
 * @param {string} text - The text to check
 * @param {string[]} bannedWords - Array of banned words
 * @returns {string[]} Array of found banned words
 */
function containsBannedWords(text, bannedWords) {
  const lower = text.toLowerCase();
  return bannedWords.filter(word => lower.includes(word));
}

/**
 * Calculate spam risk score for a message
 * @param {string} text - The message text
 * @returns {number} Risk score (0-100)
 */
function calculateSpamRisk(text) {
  let score = 0;
  
  // Very short messages
  if (text.length < 5) score += 40;
  else if (text.length < 10) score += 20;
  
  // Links
  if (/http|www\./i.test(text)) score += 30;
  
  // Repeated characters (aaaaaa)
  if (/(.)\1{4,}/.test(text)) score += 25;
  
  // Very few words
  if (text.split(/\s+/).filter(word => word.length > 0).length < 3) score += 20;
  
  // Excessive punctuation
  const punctCount = (text.match(/[!?.]/g) || []).length;
  if (punctCount > 5) score += 15;
  
  // All caps
  if (text === text.toUpperCase() && text.length > 5) score += 10;
  
  // Numbers only or mostly numbers
  const numRatio = (text.match(/\d/g) || []).length / text.length;
  if (numRatio > 0.5) score += 15;
  
  return Math.min(score, 100); // Cap at 100
}

/**
 * Classify message intent
 * @param {string} text - The message text
 * @returns {string} Intent classification
 */
function classifyIntent(text) {
  const lower = text.toLowerCase();
  
  // Resume related
  if (/(resume|cv|portfolio)/i.test(lower)) return "resume";
  
  // Career related
  if (/(job|career|employment|work)/i.test(lower)) return "career";
  
  // Internship related
  if (/(intern|internship|placement)/i.test(lower)) return "internship";
  
  // Project related
  if (/(project|assignment|homework)/i.test(lower)) return "project";
  
  // Interview related
  if (/(interview|prepare|preparation)/i.test(lower)) return "interview";
  
  // Education related
  if (/(study|education|course|degree)/i.test(lower)) return "education";
  
  // Mentorship related
  if (/(mentor|guidance|advice|help)/i.test(lower)) return "mentorship";
  
  // Greetings
  if (/(hello|hi|hey|good morning|good afternoon)/i.test(lower)) return "greeting";
  
  // Networking
  if (/(connect|network|contact)/i.test(lower)) return "networking";
  
  return "other";
}

/**
 * Check if message has sufficient value
 * @param {string} text - The message text
 * @param {string} intent - The classified intent
 * @returns {boolean} True if message has sufficient value
 */
function hasSufficientValue(text, intent) {
  // Greetings and unknown intents are generally low value
  if (intent === "greeting" || intent === "other") {
    // Exception: if greeting + additional context
    const words = text.trim().split(/\s+/);
    return words.length > 3; // Reduced from 5 to 3 words for testing
  }
  
  // Other intents are generally acceptable
  return true;
}

module.exports = {
  containsBannedWords,
  calculateSpamRisk,
  classifyIntent,
  hasSufficientValue
};