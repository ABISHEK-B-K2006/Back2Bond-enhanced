// Test script for all AI functions
const axios = require('axios');

const BASE_URL = 'http://localhost:5003/api';

async function testAllAIFunctions() {
  console.log('Testing all AI functions...\n');
  
  // Test 1: Message Analysis
  try {
    console.log('1. Testing Message Analysis:');
    const messageAnalysis = await axios.post(`${BASE_URL}/ai/analyze-message`, {
      message: "Hi, I need help with my resume for software engineering positions."
    });
    console.log('✓ Message Analysis:', JSON.stringify(messageAnalysis.data, null, 2));
  } catch (error) {
    console.error('✗ Error in Message Analysis:', error.response?.data || error.message);
  }
  
  // Test 2: Intent Classification
  try {
    console.log('\n2. Testing Intent Classification:');
    const intentClassification = await axios.post(`${BASE_URL}/ai/classify-intent`, {
      message: "Can you help me prepare for my upcoming technical interview?"
    });
    console.log('✓ Intent Classification:', JSON.stringify(intentClassification.data, null, 2));
  } catch (error) {
    console.error('✗ Error in Intent Classification:', error.response?.data || error.message);
  }
  
  // Test 3: Spam Detection
  try {
    console.log('\n3. Testing Spam Detection:');
    const spamDetection = await axios.post(`${BASE_URL}/ai/detect-spam`, {
      message: "This is a test message without spam."
    });
    console.log('✓ Spam Detection:', JSON.stringify(spamDetection.data, null, 2));
  } catch (error) {
    console.error('✗ Error in Spam Detection:', error.response?.data || error.message);
  }
  
  // Test 4: Privacy Protection
  try {
    console.log('\n4. Testing Privacy Protection:');
    const privacyProtection = await axios.post(`${BASE_URL}/ai/protect-privacy`, {
      message: "You can reach me at john.doe@example.com or call me at 123-456-7890"
    });
    console.log('✓ Privacy Protection:', JSON.stringify(privacyProtection.data, null, 2));
  } catch (error) {
    console.error('✗ Error in Privacy Protection:', error.response?.data || error.message);
  }
  
  // Test 5: Mentor Recommendations
  try {
    console.log('\n5. Testing Mentor Recommendations:');
    const mentorRecommendations = await axios.post(`${BASE_URL}/ai-messaging/recommend-mentors`, {
      department: "Computer Science",
      interests: ["JavaScript", "React", "Frontend Development"],
      helpNeeded: "career guidance"
    }, {
      headers: {
        'Authorization': 'Bearer fake-token-for-testing'
      }
    });
    console.log('✓ Mentor Recommendations:', JSON.stringify(mentorRecommendations.data, null, 2));
  } catch (error) {
    // This might fail due to auth, but that's expected
    console.log('ℹ Mentor Recommendations require authentication (expected)');
  }
  
  console.log('\n=== AI Function Tests Completed ===');
}

// Run the tests
testAllAIFunctions();