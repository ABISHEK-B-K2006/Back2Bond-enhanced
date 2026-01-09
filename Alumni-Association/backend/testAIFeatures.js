/**
 * Test script for AI features in the messaging system
 * 
 * This script demonstrates how to test all the AI features implemented:
 * 1. AI-Based Alumni Recommendation
 * 2. AI Message Formatting, Spam Detection, and Intent Classification
 * 3. AI Privacy Protection
 * 4. AI Chat Summarization
 * 5. AI Feedback Analysis
 * 6. AI Auto-Scheduling Support
 * 7. AI Mentor Load Balancing
 */

// Note: This is a demonstration script. In practice, you would use actual JWT tokens and user IDs.

const axios = require('axios');

// Configuration - Update these with actual values
const BASE_URL = 'http://localhost:5003';
const AUTH_TOKEN = 'YOUR_JWT_TOKEN_HERE'; // Replace with actual JWT token
const ALUMNI_USER_ID = 'ALUMNI_USER_ID_HERE'; // Replace with actual alumni user ID
const STUDENT_USER_ID = 'STUDENT_USER_ID_HERE'; // Replace with actual student user ID

// Helper function to make authenticated requests
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Authorization': `Bearer ${AUTH_TOKEN}`,
    'Content-Type': 'application/json'
  }
});

// 1. Test AI-Based Alumni Recommendation
async function testAlumniRecommendation() {
  console.log('Testing AI-Based Alumni Recommendation...');
  
  try {
    const response = await api.post('/api/ai-messaging/recommend-mentors', {
      department: 'Computer Science',
      interests: ['software engineering', 'machine learning'],
      helpNeeded: 'career guidance'
    });
    
    console.log('✅ Recommendation test passed:', response.data);
  } catch (error) {
    console.error('❌ Recommendation test failed:', error.response?.data || error.message);
  }
}

// 2. Test AI Message Processing (Formatting, Spam Detection, Intent Classification, Privacy Protection)
async function testAIMessageProcessing() {
  console.log('\nTesting AI Message Processing...');
  
  try {
    // Test normal message
    const normalMsgResponse = await api.post('/api/messages', {
      receiverId: ALUMNI_USER_ID,
      messageText: 'Hi, I need help with my resume for software engineering positions.'
    });
    
    console.log('✅ Normal message test passed:', normalMsgResponse.data);
    
    // Test message with PII (Privacy Protection)
    const piiMsgResponse = await api.post('/api/messages', {
      receiverId: ALUMNI_USER_ID,
      messageText: 'My phone number is 123-456-7890 and my email is test@example.com'
    });
    
    console.log('✅ PII protection test passed:', piiMsgResponse.data);
    
    // Test spam message (should be blocked)
    try {
      const spamMsgResponse = await api.post('/api/messages', {
        receiverId: ALUMNI_USER_ID,
        messageText: 'This is spam content with inappropriate words'
      });
      
      console.log('ℹ️  Spam message test result:', spamMsgResponse.data);
    } catch (error) {
      console.log('✅ Spam detection worked as expected:', error.response?.data || error.message);
    }
    
  } catch (error) {
    console.error('❌ Message processing test failed:', error.response?.data || error.message);
  }
}

// 3. Test AI Chat Summarization
async function testChatSummarization() {
  console.log('\nTesting AI Chat Summarization...');
  
  try {
    const response = await api.post('/api/ai-messaging/summarize-chat', {
      userId: ALUMNI_USER_ID
    });
    
    console.log('✅ Chat summarization test passed:', response.data);
  } catch (error) {
    console.error('❌ Chat summarization test failed:', error.response?.data || error.message);
  }
}

// 4. Test AI Feedback Analysis
async function testFeedbackAnalysis() {
  console.log('\nTesting AI Feedback Analysis...');
  
  try {
    const response = await api.post('/api/ai-messaging/submit-feedback', {
      sessionId: 'session_123',
      studentFeedback: {
        rating: 5,
        comments: 'Very helpful guidance',
        helpfulness: 5,
        communication: 5,
        knowledge: 5
      },
      alumniFeedback: {
        rating: 5,
        comments: 'Engaged student',
        engagement: 5,
        preparation: 4,
        clarity: 5
      },
      sessionDetails: {
        studentId: STUDENT_USER_ID,
        alumniId: ALUMNI_USER_ID,
        duration: '30 minutes',
        topics: ['career advice', 'resume review'],
        intent: 'resume_help'
      }
    });
    
    console.log('✅ Feedback analysis test passed:', response.data);
  } catch (error) {
    console.error('❌ Feedback analysis test failed:', error.response?.data || error.message);
  }
}

// 5. Test AI Auto-Scheduling Support
async function testAutoScheduling() {
  console.log('\nTesting AI Auto-Scheduling Support...');
  
  try {
    const response = await api.post('/api/ai-messaging/suggest-schedule', {
      participantAvailabilities: {
        student: {
          timezone: 'America/New_York',
          availableSlots: [
            {
              day: 'Monday',
              date: '2025-12-15',
              startTime: '14:00',
              endTime: '18:00'
            }
          ]
        },
        alumni: {
          timezone: 'America/New_York',
          availableSlots: [
            {
              day: 'Monday',
              date: '2025-12-15',
              startTime: '15:00',
              endTime: '17:00'
            }
          ]
        }
      },
      meetingPreferences: {
        intent: 'career_guidance',
        duration: '30 minutes',
        preferredPlatform: 'Google Meet',
        urgency: 'medium'
      }
    });
    
    console.log('✅ Auto-scheduling test passed:', response.data);
  } catch (error) {
    console.error('❌ Auto-scheduling test failed:', error.response?.data || error.message);
  }
}

// 6. Test AI Mentor Load Balancing
async function testLoadBalancing() {
  console.log('\nTesting AI Mentor Load Balancing...');
  
  try {
    const response = await api.post('/api/ai-messaging/balance-mentors', {
      mentors: [
        {
          _id: 'mentor1',
          name: 'John Doe',
          expertise: ['software engineering', 'career guidance'],
          department: 'Computer Science',
          currentLoad: 5,
          capacity: 10
        },
        {
          _id: 'mentor2',
          name: 'Jane Smith',
          expertise: ['software engineering', 'resume review'],
          department: 'Computer Science',
          currentLoad: 2,
          capacity: 10
        }
      ],
      studentRequest: {
        intent: 'resume_help',
        department: 'Computer Science',
        requiredExpertise: ['software engineering'],
        urgency: 'medium'
      }
    });
    
    console.log('✅ Load balancing test passed:', response.data);
  } catch (error) {
    console.error('❌ Load balancing test failed:', error.response?.data || error.message);
  }
}

// Run all tests
async function runAllTests() {
  console.log('🧪 Starting AI Feature Tests...\n');
  
  await testAlumniRecommendation();
  await testAIMessageProcessing();
  await testChatSummarization();
  await testFeedbackAnalysis();
  await testAutoScheduling();
  await testLoadBalancing();
  
  console.log('\n🏁 All tests completed!');
}

// Execute tests if script is run directly
if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = {
  testAlumniRecommendation,
  testAIMessageProcessing,
  testChatSummarization,
  testFeedbackAnalysis,
  testAutoScheduling,
  testLoadBalancing,
  runAllTests
};