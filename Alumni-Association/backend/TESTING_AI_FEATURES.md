# Testing All AI Features in the Messaging System

This document provides instructions and examples for testing all the AI features implemented in the student-alumni messaging system.

## Prerequisites

1. Ensure the backend server is running (`npm start` in the backend directory)
2. Make sure you have valid Groq API keys in your `.env` file
3. Have at least one student and one alumni account created and approved
4. Ensure both users are following each other (for messaging permissions)

## 1. AI-Based Alumni Recommendation System

### Endpoint
POST `/api/ai-messaging/recommend-mentors`

### Test Request
```bash
curl -X POST http://localhost:5003/api/ai-messaging/recommend-mentors \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "department": "Computer Science",
    "interests": ["software engineering", "machine learning"],
    "helpNeeded": "career guidance"
  }'
```

### Expected Response
```json
{
  "success": true,
  "data": [
    {
      "mentorId": "mentor_id",
      "matchScore": 92,
      "reasoning": "High alignment in Computer Science department and software engineering expertise",
      "matchingFactors": ["Department alignment", "Expertise match"]
    }
  ]
}
```

## 2. AI Message Formatting, Spam Detection, and Intent Classification

These features are automatically applied when sending messages through the existing message endpoint.

### Endpoint
POST `/api/messages/`

### Test Request
```bash
curl -X POST http://localhost:5003/api/messages \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "receiverId": "ALUMNI_USER_ID",
    "messageText": "Hi, I need help with my resume for software engineering positions."
  }'
```

### Expected Enhancements in Database
The saved message will have:
- `intent`: "resume" (classified by AI)
- `summary`: Brief summary of the message
- `riskScore`: Low score (0-40 for safe content)

### Test Spam Detection
Try sending a message with profanity or suspicious content:
```json
{
  "receiverId": "ALUMNI_USER_ID",
  "messageText": "This is spam content with bad words"
}
```

Expected response for blocked content:
```json
{
  "success": false,
  "message": "Message blocked due to policy violations",
  "details": "Profanity detected in message content"
}
```

## 3. AI Privacy Protection

This is automatically tested when sending messages with personal information.

### Test Request with PII
```bash
curl -X POST http://localhost:5003/api/messages \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "receiverId": "ALUMNI_USER_ID",
    "messageText": "My phone number is 123-456-7890 and my email is test@example.com"
  }'
```

### Expected Behavior
- Message gets saved with masked PII: "[PHONE_NUMBER] and my email is [EMAIL_ADDRESS]"
- Original PII is removed to protect privacy

## 4. AI Chat Summarization for Alumni

### Endpoint
POST `/api/ai-messaging/summarize-chat`

### Test Request
```bash
curl -X POST http://localhost:5003/api/ai-messaging/summarize-chat \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "OTHER_USER_ID"
  }'
```

### Expected Response
```json
{
  "success": true,
  "data": {
    "summary": "Student seeking career guidance in software engineering",
    "keyPoints": ["Resume help requested", "Interested in software roles"],
    "studentRequests": ["Career path guidance", "Resume review"],
    "suggestedReplies": ["I can help with that", "Let's schedule a meeting", "Here's my advice"]
  }
}
```

## 5. AI Feedback Analysis

### Endpoint
POST `/api/ai-messaging/submit-feedback`

### Test Request
```bash
curl -X POST http://localhost:5003/api/ai-messaging/submit-feedback \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "session_123",
    "studentFeedback": {
      "rating": 5,
      "comments": "Very helpful guidance",
      "helpfulness": 5,
      "communication": 5,
      "knowledge": 5
    },
    "alumniFeedback": {
      "rating": 5,
      "comments": "Engaged student",
      "engagement": 5,
      "preparation": 4,
      "clarity": 5
    },
    "sessionDetails": {
      "studentId": "STUDENT_ID",
      "alumniId": "ALUMNI_ID",
      "duration": "30 minutes",
      "topics": ["career advice", "resume review"],
      "intent": "resume_help"
    }
  }'
```

### Expected Response
```json
{
  "success": true,
  "data": {
    "matchEffectiveness": 95,
    "keyStrengths": ["Communication", "Knowledge"],
    "improvementAreas": ["Preparation"],
    "mentorInsights": {
      "specialties": ["career advice", "resume review"],
      "effectiveWith": ["Computer Science"]
    },
    "recommendations": {
      "forStudent": "Continue with mentors in this field",
      "forAlumni": "Prepare more structured guidance",
      "forPlatform": "Continue this mentor pairing"
    }
  }
}
```

## 6. AI Auto-Scheduling Support

### Endpoint
POST `/api/ai-messaging/suggest-schedule`

### Test Request
```bash
curl -X POST http://localhost:5003/api/ai-messaging/suggest-schedule \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "participantAvailabilities": {
      "student": {
        "timezone": "America/New_York",
        "availableSlots": [
          {
            "day": "Monday",
            "date": "2025-12-15",
            "startTime": "14:00",
            "endTime": "18:00"
          }
        ]
      },
      "alumni": {
        "timezone": "America/New_York",
        "availableSlots": [
          {
            "day": "Monday",
            "date": "2025-12-15",
            "startTime": "15:00",
            "endTime": "17:00"
          }
        ]
      }
    },
    "meetingPreferences": {
      "intent": "career_guidance",
      "duration": "30 minutes",
      "preferredPlatform": "Google Meet",
      "urgency": "medium"
    }
  }'
```

### Expected Response
```json
{
  "success": true,
  "data": {
    "suggestedTimes": [
      {
        "date": "2025-12-15",
        "time": "15:30",
        "timezone": "America/New_York",
        "duration": 30
      }
    ],
    "recommendedPlatform": "Google Meet",
    "agenda": {
      "mainTopics": ["Introduction", "career_guidance", "Next Steps"],
      "estimatedTimePerTopic": ["5 mins", "20 mins", "5 mins"],
      "preparationNotes": ["Review previous messages", "Prepare specific questions", "Have calendar ready"]
    },
    "reminders": {
      "beforeMeeting": "Send a calendar invite with agenda attached",
      "afterMeeting": "Follow up with key takeaways and action items"
    }
  }
}
```

## 7. AI Mentor Load Balancing

### Endpoint
POST `/api/ai-messaging/balance-mentors`

### Test Request
```bash
curl -X POST http://localhost:5003/api/ai-messaging/balance-mentors \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "mentors": [
      {
        "_id": "mentor1",
        "name": "John Doe",
        "expertise": ["software engineering", "career guidance"],
        "department": "Computer Science",
        "currentLoad": 5,
        "capacity": 10
      },
      {
        "_id": "mentor2",
        "name": "Jane Smith",
        "expertise": ["software engineering", "resume review"],
        "department": "Computer Science",
        "currentLoad": 2,
        "capacity": 10
      }
    ],
    "studentRequest": {
      "intent": "resume_help",
      "department": "Computer Science",
      "requiredExpertise": ["software engineering"],
      "urgency": "medium"
    }
  }'
```

### Expected Response
```json
{
  "success": true,
  "data": {
    "recommendedMentors": [
      {
        "mentorId": "mentor2",
        "priority": 1,
        "reasoning": "Lower current load (2/10) with matching expertise",
        "loadFactor": 20
      },
      {
        "mentorId": "mentor1",
        "priority": 2,
        "reasoning": "Higher current load (5/10) but matching expertise",
        "loadFactor": 50
      }
    ],
    "loadDistribution": {
      "mostAvailable": "mentor2",
      "bestMatch": "mentor2",
      "fastestResponse": "mentor2"
    },
    "recommendations": {
      "forPlatform": "Distribute requests based on current load",
      "notificationNeeded": false
    }
  }
}
```

## Testing with Sample Scripts

You can also create JavaScript test scripts to automate testing:

### Example Test Script (testAIFeatures.js)
```javascript
const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5003';
const AUTH_TOKEN = 'YOUR_JWT_TOKEN';

// Test function for message sending with AI features
async function testAIMessageFeatures() {
  try {
    const response = await axios.post(`${BASE_URL}/api/messages`, {
      receiverId: "ALUMNI_USER_ID",
      messageText: "Hi, I need help with my resume for software engineering positions."
    }, {
      headers: {
        'Authorization': `Bearer ${AUTH_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('AI Message Processing Test:', response.data);
  } catch (error) {
    console.error('Error testing AI message features:', error.response?.data || error.message);
  }
}

// Run tests
testAIMessageFeatures();
```

## Monitoring AI Performance

Check the console logs for AI processing information:
- Look for "PII detected and masked" messages
- Watch for spam detection warnings
- Monitor AI analysis results in the database

## Troubleshooting

1. **AI Features Not Working**: 
   - Check Groq API key in `.env` file
   - Verify backend server is running
   - Check console for error messages

2. **Spam Detection Too Strict**:
   - Review the risk score thresholds in `detectSpam.js`
   - Adjust as needed for your use case

3. **Recommendations Not Accurate**:
   - Check the prompt in `recommendMentor.js`
   - Ensure mentor data is properly populated in the database

4. **Performance Issues**:
   - AI processing adds latency to message sending
   - Consider implementing queuing for non-critical AI features