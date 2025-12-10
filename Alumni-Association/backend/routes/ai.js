const express = require('express');
const { groq } = require('../groqClient.js'); // Import the Groq client
require('dotenv').config();

const router = express.Router();

// AI Recommendations Endpoint
router.post('/recommend-projects', async (req, res) => {
  try {
    const { skills, preferences, projects } = req.body;
    
    if (!skills || !Array.isArray(skills)) {
      return res.status(400).json({ error: 'Skills array is required' });
    }

    const systemPrompt = `You are a senior software engineer and career mentor. Analyze the user's skills and suggest relevant projects that match their skill level and help them grow. Return a JSON array of project IDs with match scores and reasoning.`;

    const userPrompt = `Given the following user skills: ${skills.join(", ")}
User preferences: ${JSON.stringify(preferences || {})}

Available projects: ${JSON.stringify(projects || [], null, 2)}

Analyze the user's skills and recommend 5-8 projects that:
1. Match their current skill level
2. Help them learn new technologies in related domains
3. Have appropriate difficulty progression
4. Build on their existing skills

Return JSON format:
{
  "recommendations": [
    {
      "projectId": "string",
      "matchScore": number (0-100),
      "reasoning": "string",
      "skillsToLearn": ["string"],
      "skillsToApply": ["string"]
    }
  ],
  "summary": "string",
  "nextSteps": ["string"]
}`;

    // Use Groq API for chat completions instead of OpenAI
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      model: "llama-3.1-8b-instant",
      temperature: 0.7,
      max_tokens: 1500,
      response_format: { type: "json_object" }
    });

    const response = JSON.parse(chatCompletion.choices[0].message.content);
    res.json(response);

  } catch (error) {
    console.error('AI recommendation error:', error);
    res.status(500).json({ 
      error: 'Failed to get AI recommendations',
      details: error.message 
    });
  }
});

// Skill Analysis Endpoint
router.post('/analyze-skills', async (req, res) => {
  try {
    const { skills } = req.body;
    
    const prompt = `Analyze these programming skills: ${skills.join(", ")}
    
Provide a JSON response with:
1. Primary expertise areas
2. Missing foundational skills
3. Recommended learning path
4. Market demand score (1-10)
5. Salary potential (entry, mid, senior)

Format:
{
  "analysis": {
    "expertiseAreas": ["string"],
    "skillLevel": "beginner|intermediate|advanced",
    "missingSkills": ["string"],
    "strengths": ["string"]
  },
  "recommendations": {
    "learningPath": ["string"],
    "nextTechnologies": ["string"],
    "projectTypes": ["string"]
  },
  "marketInsights": {
    "demandScore": number,
    "salaryRange": {
      "entry": "string",
      "mid": "string",
      "senior": "string"
    },
    "growthAreas": ["string"]
  }
}`;

    // Use Groq API for chat completions instead of OpenAI
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { 
          role: "system", 
          content: "You are a tech career advisor with deep knowledge of software engineering job markets and learning paths." 
        },
        { role: "user", content: prompt }
      ],
      model: "llama-3.1-8b-instant",
      temperature: 0.6,
      max_tokens: 1000,
      response_format: { type: "json_object" }
    });

    const analysis = JSON.parse(chatCompletion.choices[0].message.content);
    res.json(analysis);

  } catch (error) {
    console.error('Skill analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze skills' });
  }
});

// New endpoint for interview preparation generation using Groq
router.post('/generate', async (req, res) => {
  try {
    const { prompt, model, temperature, max_tokens } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // Use Groq API for chat completions
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "user",
          content: prompt,
        }
      ],
      model: model || "llama-3.1-8b-instant",
      temperature: temperature || 0.7,
      max_tokens: max_tokens || 1024,
    });

    const response = chatCompletion.choices[0]?.message?.content || "No response generated";
    
    res.json({ response });
  } catch (error) {
    console.error('AI generation error:', error);
    res.status(500).json({ 
      error: 'Failed to generate AI response',
      details: error.message 
    });
  }
});

module.exports = router;