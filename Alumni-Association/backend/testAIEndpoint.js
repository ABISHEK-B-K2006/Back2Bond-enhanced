require('dotenv').config({ path: __dirname + '/.env' });
const { groq } = require('./groqClient.js');

async function testAIEndpoint() {
  try {
    console.log('Testing AI endpoint...');
    console.log('GROQ_API_KEY exists:', !!process.env.GROQ_API_KEY);
    console.log('GROQ_API_KEY length:', process.env.GROQ_API_KEY?.length || 0);
    
    // Test the Groq client directly
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "user",
          content: "Say hello world",
        }
      ],
      model: "llama-3.1-8b-instant",
      temperature: 0.7,
      max_tokens: 1024,
    });

    const response = chatCompletion.choices[0]?.message?.content || "No response generated";
    console.log('AI Response:', response);
    
  } catch (error) {
    console.error('AI test error:', error);
  }
}

testAIEndpoint();