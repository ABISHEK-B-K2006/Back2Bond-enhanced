# CURL Commands for Testing AI Features

This document provides curl commands to test all the AI features implemented in the messaging system.

## Prerequisites

1. Replace `YOUR_JWT_TOKEN` with a valid JWT token obtained after login
2. Replace `USER_ID` with actual user IDs from your database
3. Ensure the backend server is running on `localhost:5003`

## Authentication Header Format

For all requests, include this header:
```
-H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 1. AI-Based Alumni Recommendation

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

## 2. AI Message Processing

### Send a Normal Message (Tests Formatting, Classification, Spam Detection)
```bash
curl -X POST http://localhost:5003/api/messages \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "receiverId": "ALUMNI_USER_ID",
    "messageText": "Hi, I need help with my resume for software engineering positions."
  }'
```

### Send Message with PII (Tests Privacy Protection)
```bash
curl -X POST http://localhost:5003/api/messages \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "receiverId": "ALUMNI_USER_ID",
    "messageText": "My phone number is 123-456-7890 and email is test@example.com"
  }'
```

### Send Spam Message (Tests Spam Detection - Should be Blocked)
```bash
curl -X POST http://localhost:5003/api/messages \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "receiverId": "ALUMNI_USER_ID",
    "messageText": "BUY CHEAP MEDICATIONS NOW!!!"
  }'
```

## 3. AI Chat Summarization

```bash
curl -X POST http://localhost:5003/api/ai-messaging/summarize-chat \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "OTHER_USER_ID"
  }'
```

## 4. AI Feedback Analysis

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

## 5. AI Auto-Scheduling Support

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

## 6. AI Mentor Load Balancing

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

## 7. Original AI Analysis Endpoint

```bash
curl -X POST http://localhost:5003/api/ai/analyze-message \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Hi, I'\''m a student and I need help with my resume for software engineering positions."
  }'
```

## Testing Tips

1. **Check Database**: After sending messages, check the MongoDB collection to see AI-enhanced fields:
   - `intent`: Classified intent
   - `summary`: Generated summary
   - `riskScore`: Spam risk score

2. **Monitor Logs**: Watch the console output for AI processing logs:
   ```
   PII detected and masked: [WARNING_MESSAGE]
   Moderate risk message detected: [REASONING]
   ```

3. **Verify Integration**: Ensure all AI services are working together by:
   - Sending a message with PII (should be masked)
   - Checking the saved message in database (should have intent classification)
   - Verifying risk score is calculated

4. **Test Error Handling**: Temporarily disable internet or invalidate your Groq API key to test error handling.