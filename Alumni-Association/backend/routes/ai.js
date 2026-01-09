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

// Message Classification Endpoint
router.post('/classify-intent', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Import and use the classifyIntent function
    const { classifyIntent } = require('../ai/classifyIntent');
    const classification = await classifyIntent(message);
    
    res.json(classification);
  } catch (error) {
    console.error('Intent classification error:', error);
    res.status(500).json({ 
      error: 'Failed to classify intent',
      details: error.message 
    });
  }
});

// Message Analysis Endpoint
router.post('/analyze-message', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const systemPrompt = `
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
`;

    const userPrompt = `Analyze and format this message: "${message}"`;

    // Use Groq API for chat completions
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      model: "llama-3.1-8b-instant",
      temperature: 0.3,
      max_tokens: 1000,
      response_format: { type: "json_object" }
    });

    const analysis = JSON.parse(chatCompletion.choices[0].message.content);
    res.json(analysis);

  } catch (error) {
    console.error('Message analysis error:', error);
    
    // Handle specific error types
    if (error.status === 401) {
      // Invalid API key
      res.status(401).json({ 
        error: 'Invalid API Key',
        details: 'The Groq API key is invalid or expired. Please contact the administrator.'
      });
    } else if (error.status === 403) {
      // Permission denied
      res.status(403).json({ 
        error: 'Access Denied',
        details: 'Access to the Groq API is denied. Please check network settings.'
      });
    } else if (error.status === 429) {
      // Rate limit exceeded
      res.status(429).json({ 
        error: 'Rate Limit Exceeded',
        details: 'Too many requests to the Groq API. Please try again later.'
      });
    } else {
      // Generic error
      res.status(500).json({ 
        error: 'Failed to analyze message',
        details: error.message 
      });
    }
  }
});

// Spam Detection Endpoint
router.post('/detect-spam', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Import and use the detectSpam function
    const { detectSpam } = require('../ai/detectSpam');
    const spamDetection = await detectSpam(message);
    
    res.json(spamDetection);
  } catch (error) {
    console.error('Spam detection error:', error);
    res.status(500).json({ 
      error: 'Failed to detect spam',
      details: error.message 
    });
  }
});

// Privacy Protection Endpoint
router.post('/protect-privacy', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Import and use the protectPrivacy function
    const { protectPrivacy } = require('../ai/protectPrivacy');
    const privacyProtection = await protectPrivacy(message);
    
    res.json(privacyProtection);
  } catch (error) {
    console.error('Privacy protection error:', error);
    res.status(500).json({ 
      error: 'Failed to protect privacy',
      details: error.message 
    });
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
    
    // Handle specific error types
    if (error.status === 401) {
      // Invalid API key
      res.status(401).json({ 
        error: 'Invalid API Key',
        details: 'The Groq API key is invalid or expired. Please contact the administrator.'
      });
    } else if (error.status === 403) {
      // Permission denied
      res.status(403).json({ 
        error: 'Access Denied',
        details: 'Access to the Groq API is denied. Please check network settings.'
      });
    } else if (error.status === 429) {
      // Rate limit exceeded
      res.status(429).json({ 
        error: 'Rate Limit Exceeded',
        details: 'Too many requests to the Groq API. Please try again later.'
      });
    } else {
      // Generic error
      res.status(500).json({ 
        error: 'Failed to generate AI response',
        details: error.message 
      });
    }
  }
});

module.exports = router;