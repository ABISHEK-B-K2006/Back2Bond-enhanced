require('dotenv').config();
const { groq } = require('./groqClient.js');

async function testGroqKey() {
  try {
    console.log('Testing Groq API key...');
    console.log('GROQ_API_KEY exists:', !!process.env.GROQ_API_KEY);
    console.log('Key length:', process.env.GROQ_API_KEY?.length || 0);
    
    // Test a simple completion with a clearer prompt
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "user",
          content: "Respond with exactly: API key is working",
        }
      ],
      model: "llama-3.1-8b-instant",
      temperature: 0, // Make it deterministic
      max_tokens: 50,
    });

    const response = chatCompletion.choices[0]?.message?.content || "No response generated";
    console.log('Groq API Response:', response);
    
    // Check if the response is what we expect
    if (response.includes("API key is working")) {
      console.log('✅ API key is valid and working correctly!');
    } else {
      console.log('⚠️ API key might be valid but response was unexpected');
    }
    
  } catch (error) {
    console.error('❌ Groq API test error:', error.message);
    if (error.status === 401) {
      console.error('The API key is invalid or expired. Please check your GROQ_API_KEY in the backend .env file.');
    }
  }
}

testGroqKey();