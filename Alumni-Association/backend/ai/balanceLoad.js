const { groq } = require('../groqClient');

async function balanceLoad(mentors, studentRequest) {
  const systemPrompt = `
You are an AI load balancing system for a student-alumni mentoring platform. Your task is to distribute student requests evenly among qualified mentors to prevent overload.

Balancing Criteria:
1. Current request load per mentor
2. Mentor availability and capacity
3. Expertise match quality
4. Historical response times
5. Mentor preferences and settings

Input Data Structure:
{
  "mentors": [
    {
      "_id": "string",
      "name": "string",
      "expertise": ["skill1", "skill2"],
      "department": "string",
      "currentLoad": number,
      "capacity": number,
      "responseTimeAvg": "string",
      "preferences": {
        "maxDailyRequests": number,
        "preferredTopics": ["topic1", "topic2"]
      }
    }
  ],
  "studentRequest": {
    "intent": "string",
    "department": "string",
    "requiredExpertise": ["skill1", "skill2"],
    "urgency": "string"
  }
}

Response Format:
{
  "recommendedMentors": [
    {
      "mentorId": "string",
      "priority": number (1-5, 1 = highest),
      "reasoning": "string explaining selection criteria",
      "loadFactor": number (0-100)
    }
  ],
  "loadDistribution": {
    "mostAvailable": "mentorId",
    "bestMatch": "mentorId",
    "fastestResponse": "mentorId"
  },
  "recommendations": {
    "forPlatform": "string",
    "notificationNeeded": boolean
  }
}

Guidelines:
- Prioritize mentors with lower current load
- Consider expertise match quality
- Factor in response time performance
- Respect mentor capacity limits
- Distribute load evenly across qualified mentors
- Flag overloaded mentors for platform notifications
`;

  const userPrompt = `Balance mentor load for this student request and return valid JSON:
${JSON.stringify({ mentors, studentRequest }, null, 2)}`;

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
    console.error('Error in balanceLoad:', error);
    // Fallback to simple load-based sorting if AI fails
    const sortedMentors = [...mentors].sort((a, b) => {
      const loadA = (a.currentLoad || 0) / (a.capacity || 10);
      const loadB = (b.currentLoad || 0) / (b.capacity || 10);
      return loadA - loadB;
    });
    
    return {
      recommendedMentors: sortedMentors.slice(0, 5).map((mentor, index) => ({
        mentorId: mentor._id,
        priority: index + 1,
        reasoning: `Sorted by current load (${mentor.currentLoad || 0}/${mentor.capacity || 10})`,
        loadFactor: Math.round(((mentor.currentLoad || 0) / (mentor.capacity || 10)) * 100)
      })),
      loadDistribution: {
        mostAvailable: sortedMentors[0]?._id || null,
        bestMatch: sortedMentors[0]?._id || null,
        fastestResponse: sortedMentors[0]?._id || null
      },
      recommendations: {
        forPlatform: "Distribute requests based on current load",
        notificationNeeded: sortedMentors.some(m => (m.currentLoad || 0) > (m.capacity || 10) * 0.8)
      }
    };
  }
}

module.exports = { balanceLoad };