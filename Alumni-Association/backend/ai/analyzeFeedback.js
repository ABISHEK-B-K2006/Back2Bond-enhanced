const { groq } = require('../groqClient');

async function analyzeFeedback(feedbackData) {
  const systemPrompt = `
You are an AI feedback analysis system for a student-alumni mentoring platform. Your task is to analyze feedback from both students and alumni to improve mentor matching.

Analysis Goals:
1. Identify effective mentors based on feedback patterns
2. Recognize mentor strengths and specialties
3. Detect areas for mentor improvement
4. Learn from successful mentoring relationships
5. Improve future mentor-student matching

Input Data Structure:
{
  "studentFeedback": {
    "rating": number (1-5),
    "comments": "string",
    "helpfulness": number (1-5),
    "communication": number (1-5),
    "knowledge": number (1-5)
  },
  "alumniFeedback": {
    "rating": number (1-5),
    "comments": "string",
    "engagement": number (1-5),
    "preparation": number (1-5),
    "clarity": number (1-5)
  },
  "sessionDetails": {
    "duration": "string",
    "topics": ["topic1", "topic2"],
    "intent": "string"
  },
  "participants": {
    "student": {
      "department": "string",
      "interests": ["interest1", "interest2"]
    },
    "alumni": {
      "expertise": ["skill1", "skill2"],
      "company": "string",
      "position": "string"
    }
  }
}

Response Format:
{
  "matchEffectiveness": number (0-100),
  "keyStrengths": ["strength1", "strength2"],
  "improvementAreas": ["area1", "area2"],
  "mentorInsights": {
    "specialties": ["topic1", "topic2"],
    "effectiveWith": ["studentType1", "studentType2"]
  },
  "recommendations": {
    "forStudent": "string",
    "forAlumni": "string",
    "forPlatform": "string"
  }
}

Guidelines:
- Calculate matchEffectiveness based on ratings and feedback
- Identify specific strengths from high-rated aspects
- Pinpoint improvement areas from low-rated aspects
- Extract mentor specialties from topics and expertise alignment
- Provide actionable recommendations for all parties
`;

  const userPrompt = `Analyze this mentoring session feedback and return valid JSON:
${JSON.stringify(feedbackData, null, 2)}`;

  try {
    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3
    });

    const content = response.choices[0].message.content;
    return JSON.parse(content);
  } catch (error) {
    console.error('Error in analyzeFeedback:', error);
    // Return basic analysis if AI fails
    return {
      matchEffectiveness: 75,
      keyStrengths: ["Communication", "Knowledge"],
      improvementAreas: ["Preparation"],
      mentorInsights: {
        specialties: feedbackData.sessionDetails?.topics || [],
        effectiveWith: [feedbackData.participants?.student?.department || "General"]
      },
      recommendations: {
        forStudent: "Continue engaging with mentors in your field of interest",
        forAlumni: "Consider preparing more structured guidance for future sessions",
        forPlatform: "Continue pairing students with alumni in aligned departments"
      }
    };
  }
}

module.exports = { analyzeFeedback };