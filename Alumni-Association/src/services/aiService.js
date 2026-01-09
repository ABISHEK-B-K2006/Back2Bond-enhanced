import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5003/api';

class AIService {
  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add auth token to requests if available
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  /**
   * Get AI-recommended mentors for a student
   * @param {Object} preferences - Student preferences for mentor matching
   * @returns {Promise} Promise that resolves to AI mentor recommendations
   */
  async getRecommendedMentors(preferences = {}) {
    try {
      const response = await this.api.post('/ai-messaging/recommend-mentors', preferences);
      return response.data;
    } catch (error) {
      console.error('Error getting AI mentor recommendations:', error);
      throw error;
    }
  }

  /**
   * Get AI-generated chat summary
   * @param {string} userId - ID of the other user in the conversation
   * @returns {Promise} Promise that resolves to AI chat summary
   */
  async getChatSummary(userId) {
    try {
      const response = await this.api.post('/ai-messaging/summarize-chat', { userId });
      return response.data;
    } catch (error) {
      console.error('Error getting AI chat summary:', error);
      throw error;
    }
  }

  /**
   * Submit feedback for AI analysis
   * @param {Object} feedbackData - Feedback data for AI analysis
   * @returns {Promise} Promise that resolves to AI feedback analysis
   */
  async submitFeedback(feedbackData) {
    try {
      const response = await this.api.post('/ai-messaging/submit-feedback', feedbackData);
      return response.data;
    } catch (error) {
      console.error('Error submitting feedback for AI analysis:', error);
      throw error;
    }
  }

  /**
   * Get AI-suggested schedule
   * @param {Object} scheduleData - Data for AI scheduling suggestions
   * @returns {Promise} Promise that resolves to AI schedule suggestions
   */
  async getSuggestedSchedule(scheduleData) {
    try {
      const response = await this.api.post('/ai-messaging/suggest-schedule', scheduleData);
      return response.data;
    } catch (error) {
      console.error('Error getting AI schedule suggestions:', error);
      throw error;
    }
  }

  /**
   * Get AI load balancing recommendations
   * @param {Object} loadBalanceData - Data for AI load balancing
   * @returns {Promise} Promise that resolves to AI load balancing recommendations
   */
  async getLoadBalancing(loadBalanceData) {
    try {
      const response = await this.api.post('/ai-messaging/balance-mentors', loadBalanceData);
      return response.data;
    } catch (error) {
      console.error('Error getting AI load balancing recommendations:', error);
      throw error;
    }
  }

  /**
   * Analyze and format a message
   * @param {string} message - Message to analyze and format
   * @returns {Promise} Promise that resolves to formatted message
   */
  async analyzeMessage(message) {
    try {
      const response = await this.api.post('/ai/analyze-message', { message });
      return response.data;
    } catch (error) {
      console.error('Error analyzing message:', error);
      throw error;
    }
  }

  /**
   * Classify message intent
   * @param {string} message - Message to classify
   * @returns {Promise} Promise that resolves to message intent
   */
  async classifyIntent(message) {
    try {
      const response = await this.api.post('/ai/classify-intent', { message });
      return response.data;
    } catch (error) {
      console.error('Error classifying intent:', error);
      throw error;
    }
  }

  /**
   * Detect spam in a message
   * @param {string} message - Message to check for spam
   * @returns {Promise} Promise that resolves to spam detection result
   */
  async detectSpam(message) {
    try {
      const response = await this.api.post('/ai/detect-spam', { message });
      return response.data;
    } catch (error) {
      console.error('Error detecting spam:', error);
      throw error;
    }
  }

  /**
   * Protect privacy in a message
   * @param {string} message - Message to check for privacy concerns
   * @returns {Promise} Promise that resolves to privacy protection result
   */
  async protectPrivacy(message) {
    try {
      const response = await this.api.post('/ai/protect-privacy', { message });
      return response.data;
    } catch (error) {
      console.error('Error protecting privacy:', error);
      throw error;
    }
  }
}

// Create singleton instance
const aiService = new AIService();

export default aiService;