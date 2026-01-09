/**
 * Simple test script to verify the message analysis AI endpoint
 */

const axios = require('axios');

// Configuration - Update with your server URL
const BASE_URL = 'http://localhost:5003';

async function testMessageAnalysis() {
  console.log('Testing AI Message Analysis Endpoint...');
  
  try {
    const response = await axios.post(`${BASE_URL}/api/ai/analyze-message`, {
      message: "Hi, I'm a student and I need help with my resume for software engineering positions."
    });
    
    console.log('✅ Message analysis test passed:');
    console.log(JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error('❌ Message analysis test failed:');
    console.error(error.response?.data || error.message);
  }
}

// Run the test
testMessageAnalysis();