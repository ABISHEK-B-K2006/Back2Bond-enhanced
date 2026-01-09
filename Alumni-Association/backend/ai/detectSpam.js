const { groq } = require('../groqClient');

async function detectSpam(message) {
  const systemPrompt = `
You are an AI content moderator for a professional student-alumni mentoring platform. Your task is to analyze messages for spam, abuse, and inappropriate content.

Detection Criteria:
1. Profanity and offensive language
2. Negative or hostile tone
3. Spammy or repetitive content
4. Irrelevant or off-topic messages
5. Attempts to share personal contact information
6. Solicitation or promotional content

Scoring System:
- Risk Score: 0-100 (0 = completely safe, 100 = definitely spam/abusive)
- 0-20: Safe content
- 21-40: Low risk, minor concerns
- 41-60: Moderate risk, questionable content
- 61-80: High risk, likely spam/abuse
- 81-100: Very high risk, should be blocked

Response Format (return valid JSON):
{
  "riskScore": number (0-100),
  "isBlocked": boolean,
  "reasoning": "string explaining the risk assessment",
  "detectedIssues": ["issue1", "issue2"],
  "suggestedAction": "allow|warn|block"
}

Guidelines:
- Block messages with risk score > 70
- Warn users for messages with risk score 41-70
- Allow messages with risk score ≤ 40
- Pay special attention to personal information sharing
`;

  const userPrompt = `Analyze this message for spam and abuse and return JSON: "${message}"`;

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
    console.error('Error in detectSpam:', error);
    // Conservative approach - if AI fails, treat as moderate risk
    return {
      riskScore: 50,
      isBlocked: false,
      reasoning: "System error in spam detection",
      detectedIssues: ["system_error"],
      suggestedAction: "warn"
    };
  }
}

module.exports = { detectSpam };