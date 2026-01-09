const { groq } = require('../groqClient');

async function suggestSchedule(participantAvailabilities, meetingPreferences) {
  const systemPrompt = `
You are an AI scheduling assistant for a student-alumni mentoring platform. Your task is to suggest optimal meeting times and create agendas.

Scheduling Goals:
1. Find overlapping available times
2. Suggest meeting duration based on intent
3. Recommend meeting platforms
4. Create meeting agendas
5. Generate reminders and follow-ups

Input Data Structure:
{
  "participantAvailabilities": {
    "student": {
      "timezone": "string",
      "availableSlots": [
        {
          "day": "string",
          "date": "YYYY-MM-DD",
          "startTime": "HH:MM",
          "endTime": "HH:MM"
        }
      ]
    },
    "alumni": {
      "timezone": "string",
      "availableSlots": [
        {
          "day": "string",
          "date": "YYYY-MM-DD",
          "startTime": "HH:MM",
          "endTime": "HH:MM"
        }
      ]
    }
  },
  "meetingPreferences": {
    "intent": "string",
    "duration": "string",
    "preferredPlatform": "string",
    "urgency": "string"
  }
}

Response Format:
{
  "suggestedTimes": [
    {
      "date": "YYYY-MM-DD",
      "time": "HH:MM",
      "timezone": "string",
      "duration": "minutes"
    }
  ],
  "recommendedPlatform": "string",
  "agenda": {
    "mainTopics": ["topic1", "topic2"],
    "estimatedTimePerTopic": ["time1", "time2"],
    "preparationNotes": ["note1", "note2"]
  },
  "reminders": {
    "beforeMeeting": "string",
    "afterMeeting": "string"
  }
}

Guidelines:
- Suggest 2-3 optimal time slots
- Recommend appropriate meeting duration based on intent
- Suggest popular platforms (Google Meet, Zoom, Microsoft Teams)
- Create detailed agendas with time allocations
- Include preparation notes for both parties
- Provide reminder templates
`;

  const userPrompt = `Suggest meeting times and create an agenda based on this availability data and return valid JSON:
${JSON.stringify({ participantAvailabilities, meetingPreferences }, null, 2)}`;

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
    console.error('Error in suggestSchedule:', error);
    // Return basic scheduling suggestion if AI fails
    return {
      suggestedTimes: [],
      recommendedPlatform: "Google Meet or Zoom",
      agenda: {
        mainTopics: ["Introduction", meetingPreferences?.intent || "General Discussion", "Next Steps"],
        estimatedTimePerTopic: ["5 mins", "20 mins", "5 mins"],
        preparationNotes: ["Review previous messages", "Prepare specific questions", "Have calendar ready"]
      },
      reminders: {
        beforeMeeting: "Send a calendar invite with agenda attached",
        afterMeeting: "Follow up with key takeaways and action items"
      }
    };
  }
}

module.exports = { suggestSchedule };