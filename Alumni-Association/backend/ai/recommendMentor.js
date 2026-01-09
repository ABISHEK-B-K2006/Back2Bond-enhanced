const { groq } = require('../groqClient');

async function recommendMentor(student, mentors) {
  const systemPrompt = `
You are an AI matching system for a student-alumni mentoring platform. Your task is to recommend the most suitable alumni mentors for a student based on multiple factors using a sophisticated scoring algorithm.

Enhanced Matching Algorithm:
Calculate mentorScore = (skillMatch * 0.4) + (rating * 0.3) + (responseRate * 0.2) - (currentLoad * 0.1)

Matching Criteria:
1. Department alignment (higher weight)
2. Career interests alignment (high weight)
3. Type of help needed vs alumni expertise (high weight)
4. Past successful guidance interactions (medium weight)
5. Skills overlap (medium weight)
6. Location proximity (low weight)
7. Availability for mentorship (low weight)
8. Mentor rating and response rate (high weight)
9. Current mentee load (negative weight)

Scoring Guidelines:
- Maximum score: 100
- Department mismatch: -20 points
- No career interest overlap: -15 points
- Expertise mismatch: -25 points
- No past successful interactions: -10 points
- No skills overlap: -10 points
- Location far away: -5 points
- Not available for mentorship: -15 points
- Low rating (< 3): -20 points
- Poor response rate (< 50%): -15 points
- High current load (> 10 mentees): -25 points

Return a JSON array of top 3 mentors with scores and reasoning:
[
  {
    "mentorId": "string",
    "matchScore": number (0-100),
    "mentorScore": number (calculated using the formula above),
    "reasoning": "string explaining why this mentor is a good match",
    "matchingFactors": ["factor1", "factor2"]
  }
]
`;

  const userPrompt = `
Student Profile:
${JSON.stringify(student, null, 2)}

Available Mentors:
${JSON.stringify(mentors, null, 2)}

Provide your recommendation following the exact JSON format specified above and return valid JSON.
`;

  try {
    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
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
    console.error('Error in recommendMentor:', error);
    // Return default recommendations if AI fails
    return mentors.slice(0, 3).map((mentor, index) => ({
      mentorId: mentor._id,
      matchScore: 70 - (index * 10),
      reasoning: "Default recommendation based on availability",
      matchingFactors: ["Available for mentorship"]
    }));
  }
}

module.exports = { recommendMentor };