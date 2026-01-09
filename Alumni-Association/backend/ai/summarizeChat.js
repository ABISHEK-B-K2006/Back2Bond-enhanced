const { groq } = require('../groqClient');

async function summarizeChat(chatHistory, alumniPerspective = true) {
  const systemPrompt = `
You are an AI assistant that creates concise summaries of mentorship conversations for busy alumni professionals.

Summary Requirements:
1. Highlight the main topics discussed
2. Identify key questions or requests from the student
3. Note any decisions or agreements made
4. Extract actionable items
5. Keep it brief and scannable
6. Assess mentor advice quality

Enhanced Response Format:
{
  "summary": "brief overall summary (1-2 sentences)",
  "mainTopics": ["topic1", "topic2"],
  "actionItems": [
    "Update resume",
    "Apply to 3 internships"
  ],
  "mentorAdviceQuality": "High/Medium/Low",
  "studentProgress": "Good/Needs improvement/Stuck",
  "followUpNeeded": true/false,
  "suggestedNextSteps": ["step1", "step2"]
}

Guidelines:
- Keep summary under 200 characters
- Limit mainTopics to 2-3 key topics
- Provide 2-3 concrete action items
- Assess mentor advice quality as High/Medium/Low
- Focus on what's most valuable for alumni and institutions
- Write in a professional but approachable tone
`;

  // Format chat history for the AI
  const formattedChat = chatHistory.map(msg => 
    `${msg.senderId === msg.studentId ? 'Student' : 'Alumni'}: ${msg.messageText}`
  ).join('\n');

  const userPrompt = `Create a summary of this mentorship conversation for ${alumniPerspective ? 'the alumni' : 'the student'} and return valid JSON:
${formattedChat}`;

  try {
    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 500
    });

    const content = response.choices[0].message.content;
    return JSON.parse(content);
  } catch (error) {
    console.error('Error in summarizeChat:', error);
    // Return a basic summary if AI fails
    return {
      summary: "Conversation summary unavailable",
      mainTopics: [],
      actionItems: [],
      mentorAdviceQuality: "Unknown",
      studentProgress: "Unknown",
      followUpNeeded: false,
      suggestedNextSteps: []
    };
  }
}

module.exports = { summarizeChat };