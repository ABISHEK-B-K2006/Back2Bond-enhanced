const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

async function testAIApi() {
  try {
    console.log('Testing AI API endpoint with a sample interview prompt...');
    
    const response = await fetch('http://localhost:5003/api/ai/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prompt: "Generate a realistic technical interview question for a software developer position. Return only the question text without any additional formatting.",
        model: "llama-3.1-8b-instant",
        temperature: 0.7,
        max_tokens: 1024
      })
    });

    console.log('Response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error Response:', errorText);
      return;
    }

    const data = await response.json();
    console.log('API Response:', data);
    
    if (data.response && data.response.length > 10) {
      console.log('✅ Backend AI API is working correctly with interview prompt!');
    } else {
      console.log('⚠️ Backend AI API responded but content was unexpected');
    }
    
  } catch (error) {
    console.error('❌ Error testing AI API:', error.message);
  }
}

testAIApi();