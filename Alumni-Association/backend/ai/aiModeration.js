const { groq } = require('../groqClient');

/**
 * Smart AI moderation using semantic understanding
 * @param {string} text - The message text to moderate
 * @param {string} senderRole - The role of the sender ('student' or 'alumni')
 * @param {string} receiverRole - The role of the receiver ('student' or 'alumni')
 * @returns {Promise<Object>} Moderation result with allow flag and reason
 */
async function aiModerateMessage(text, senderRole, receiverRole) {
  try {
    // Define moderation rules based on role combinations
    let context = "";
    if (senderRole === 'student' && receiverRole === 'alumni') {
      context = "Student messaging an alumni mentor";
    } else if (senderRole === 'alumni' && receiverRole === 'student') {
      context = "Alumni mentoring a student";
    } else if (senderRole === 'alumni' && receiverRole === 'alumni') {
      context = "Alumni communicating with another alumni";
    } else if (senderRole === 'student' && receiverRole === 'student') {
      context = "Student communicating with another student";
    }

    const systemPrompt = `
You are a smart moderation AI for a student-alumni mentoring platform.

Analyze the MEANING of the message, not keywords. Focus on intent and context.

Return JSON ONLY:
{
  "allow": true/false,
  "reason": "user-friendly explanation"
}

Rules:
- Do NOT block academic/professional words (resume, assistant, class, assignment, etc.)
- Context: ${context}
- If student → alumni: Block only insults, threats, harassment, sexual content, or inappropriate requests
- If alumni → student: Block only extreme cases - abuse, harassment, explicit content
- If alumni ↔ alumni: Light moderation for professional communication
- If student ↔ student: Normal moderation for peer communication
- Allow normal educational and mentoring discussions
- Focus on semantic meaning, not keyword matching
`;

    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: text
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.1
    });

    const result = JSON.parse(response.choices[0].message.content);
    
    // Ensure we have the required fields
    return {
      allow: result.allow === true,
      reason: result.reason || "Message processed"
    };
  } catch (error) {
    console.error('AI moderation error:', error);
    // Conservative approach - allow message if AI fails
    return {
      allow: true,
      reason: "Message allowed due to system error"
    };
  }
}

module.exports = { aiModerateMessage };