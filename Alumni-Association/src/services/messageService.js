// Message service for handling messaging functionality
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5003/api';

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  } : {};
};

// Helper function to handle API responses
const handleResponse = async (response) => {
  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(`Expected JSON response but got: ${text}`);
  }
  
  const data = await response.json();
  if (!response.ok && !data.flagged) {
    console.error('API Error Response:', data);
    console.error('Response Status:', response.status);
    console.error('Response Status Text:', response.statusText);
    
    // Create a more descriptive error message
    let errorMessage = data.message || 'API request failed';
    if (data.reason) {
      errorMessage += `: ${data.reason}`;
    }
    
    throw new Error(errorMessage);
  }
  return data;
};

export const messageService = {
  // Send a message
  sendMessage: async (receiverId, messageText) => {
    try {
      console.log('Sending message to:', receiverId);
      const response = await fetch(`${API_BASE_URL}/messages`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ receiverId, messageText })
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Send message error:', error);
      throw error;
    }
  },

  // Get conversation with a user
  getConversation: async (userId) => {
    try {
      console.log('Fetching conversation for user:', userId);
      console.log('API Base URL:', API_BASE_URL);
      
      // Validate userId before making request
      if (!userId) {
        throw new Error('User ID is required to fetch conversation');
      }
      
      const url = `${API_BASE_URL}/messages/conversation/${userId}`;
      console.log('Full URL:', url);
      
      const response = await fetch(url, {
        headers: getAuthHeaders()
      });
      
      console.log('Response status:', response.status);
      console.log('Response OK:', response.ok);
      
      return await handleResponse(response);
    } catch (error) {
      console.error('Get conversation error:', error);
      throw error;
    }
  },

  // Get all conversations for a user
  getConversations: async () => {
    try {
      console.log('Fetching conversations...');
      const response = await fetch(`${API_BASE_URL}/messages/conversations`, {
        headers: getAuthHeaders()
      });
      console.log('Conversations response status:', response.status);
      return await handleResponse(response);
    } catch (error) {
      console.error('Get conversations error:', error);
      throw error;
    }
  },

  // Get unread message count
  getUnreadCount: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/messages/unread-count`, {
        headers: getAuthHeaders()
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Get unread count error:', error);
      throw error;
    }
  },

  // Mark message as read
  markAsRead: async (messageId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/messages/mark-as-read`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ messageId })
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Mark as read error:', error);
      throw error;
    }
  }
};

export default messageService;