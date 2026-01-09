const { groq } = require('../groqClient');

async function analyzeMessage(message) {
  const response = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: [
      {
        role: 'system',
        content: `
You are an AI assistant that analyzes and formats student messages to alumni. Your tasks are:

1. Analyze the message for:
   - Intent classification (resume, project, interview, mentorship, networking, other)
   - Generate a brief summary (max 200 characters)
   - Risk score for spam/offensive content (0-100)
   - Professional formatting suggestions

2. Return a JSON object with this structure:
{
  "intent": "one of: resume, project, interview, mentorship, networking, other",
  "summary": "brief summary of the message content",
  "riskScore": number between 0-100,
  "formattedMessage": "professionally formatted version of the message"
}

Example response:
{
  "intent": "mentorship",
  "summary": "Student seeking guidance on career path in software engineering",
  "riskScore": 5,
  "formattedMessage": "Dear Alumni,\\n\\nI hope this message finds you well. I am reaching out to seek your guidance on pursuing a career in software engineering. As a computer science student graduating next year, I would greatly appreciate any advice you could share about entering the industry and developing relevant skills.\\n\\nThank you for your time and consideration.\\n\\nBest regards,\\n[Student Name]"
}
`
      },
      { 
        role: 'user', 
        content: `Analyze and format this message and return valid JSON: "${message}"` 
      }
    ],
    response_format: { type: "json_object" },
    temperature: 0.3
  });

  try {
    // Try to parse the response as JSON
    const content = response.choices[0].message.content;
    return JSON.parse(content);
  } catch (error) {
    // If parsing fails, return a default structure
    console.error('Error parsing AI response:', error);
    return {
      intent: 'other',
      summary: message.substring(0, 200),
      riskScore: 0,
      formattedMessage: message
    };
  }
}

module.exports = { analyzeMessage };