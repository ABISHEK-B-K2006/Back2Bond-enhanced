const { groq } = require('../groqClient');

async function classifyIntent(message) {
  const systemPrompt = `
You are an AI assistant that classifies student messages to alumni on a mentoring platform. Your task is to identify the primary intent of each message.

Intent Categories:
1. Resume Help - Questions about resumes, CVs, portfolio improvement
2. Higher Studies - Questions about further education, graduate programs, research
3. Project Guidance - Help with academic or personal projects, coding assistance
4. Interview Preparation - Questions about job interviews, technical interviews, behavioral questions
5. Startup Guidance - Advice on entrepreneurship, business ideas, funding
6. General Mentorship - Broad career advice, life guidance, professional development

Response Format (return valid JSON):
{
  "intent": "one of: resume, higher_studies, project_guidance, interview_prep, startup_guidance, general_mentorship",
  "confidence": number (0-100),
  "reasoning": "string explaining why this intent was chosen",
  "secondaryIntents": ["intent1", "intent2"]
}

Guidelines:
- Choose only one primary intent
- Confidence score should reflect certainty (100 = very certain, 0 = guessing)
- Include up to 2 secondary intents if relevant
- If truly unclear, classify as "general_mentorship"
`;

  const userPrompt = `Classify the intent of this message and return JSON: "${message}"`;

  try {
    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.1
    });

    const content = response.choices[0].message.content;
    return JSON.parse(content);
  } catch (error) {
    console.error('Error in classifyIntent:', error);
    // Default classification if AI fails
    return {
      intent: "general_mentorship",
      confidence: 50,
      reasoning: "System error in intent classification",
      secondaryIntents: []
    };
  }
}

module.exports = { classifyIntent };