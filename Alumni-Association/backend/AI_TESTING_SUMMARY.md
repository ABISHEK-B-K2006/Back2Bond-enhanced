# Complete Guide to Testing All AI Features

This document provides a comprehensive guide to testing all 9 AI features implemented in the student-alumni messaging system.

## Overview of Implemented AI Features

1. **AI-Based Alumni Recommendation** - Matches students with alumni based on multiple criteria
2. **AI Message Formatting** - Converts raw messages into professional format
3. **AI Spam & Abuse Detection** - Blocks inappropriate content
4. **AI Intent Classification** - Categorizes messages into 6 types
5. **AI Chat Summaries** - Generates concise conversation summaries
6. **AI Auto-Scheduling** - Suggests meeting times and creates agendas
7. **AI Feedback Analysis** - Improves future matching through feedback
8. **AI Privacy Protection** - Masks personal information
9. **AI Mentor Load Balancing** - Distributes requests evenly

## Testing Approach

### Automated Testing Files Created

1. `TESTING_AI_FEATURES.md` - Detailed testing instructions
2. `CURL_COMMANDS.md` - Ready-to-use curl commands
3. `testAIFeatures.js` - JavaScript test suite
4. `testMessageAnalysis.js` - Simple message analysis test

### Manual Testing Through API Endpoints

All AI features can be tested manually using the API endpoints documented in the curl commands file.

## Step-by-Step Testing Process

### Prerequisites
1. Backend server running (`npm start`)
2. Valid user accounts (student and alumni)
3. Proper authentication token
4. Groq API key configured in `.env`

### 1. Testing AI Recommendation System
- Endpoint: POST `/api/ai-messaging/recommend-mentors`
- Test with different departments and interests
- Verify matching scores and reasoning

### 2. Testing AI Message Processing
- Endpoint: POST `/api/messages`
- Send normal messages to test formatting and classification
- Send messages with PII to test privacy protection
- Send spam messages to test abuse detection

### 3. Testing AI Chat Summarization
- Endpoint: POST `/api/ai-messaging/summarize-chat`
- Have a conversation first, then request summary
- Verify key points and suggested replies

### 4. Testing AI Feedback Analysis
- Endpoint: POST `/api/ai-messaging/submit-feedback`
- Submit various feedback combinations
- Check match effectiveness scores

### 5. Testing AI Scheduling
- Endpoint: POST `/api/ai-messaging/suggest-schedule`
- Provide different availability patterns
- Verify time suggestions and agendas

### 6. Testing AI Load Balancing
- Endpoint: POST `/api/ai-messaging/balance-mentors`
- Test with various load scenarios
- Verify mentor prioritization

## Expected Results

### AI Message Processing Pipeline
When you send a message through `/api/messages`, the following should happen:

1. **Privacy Protection**: PII should be masked automatically
2. **Spam Detection**: High-risk messages should be blocked
3. **Intent Classification**: Messages should be categorized correctly
4. **Professional Formatting**: Casual messages should be improved
5. **Risk Scoring**: All messages should receive a risk score

### Database Verification
Check the `messages` collection in MongoDB to verify:
- `intent` field is populated
- `summary` field contains a brief summary
- `riskScore` field has a value between 0-100
- `messageText` may be modified if PII was detected

## Troubleshooting Common Issues

### 1. AI Features Not Activating
- Check Groq API key in `.env` file
- Verify internet connectivity
- Check server logs for errors

### 2. Spam Detection Too Strict/Lenient
- Review risk score thresholds in `detectSpam.js`
- Test with various message types

### 3. Recommendations Not Accurate
- Check mentor data in database
- Review matching algorithm in `recommendMentor.js`

### 4. Performance Issues
- AI processing adds latency to message sending
- Consider queuing non-critical features

## Monitoring AI Performance

Watch for these log messages:
- "PII detected and masked"
- "Moderate risk message detected"
- "AI analysis error" (indicates issues)

## Conclusion

All 9 AI features have been implemented and can be tested using:
1. The provided curl commands
2. The JavaScript test scripts
3. Direct API calls with tools like Postman
4. Manual testing through the application UI

The system now provides a comprehensive AI-powered messaging experience that is:
- Smarter through recommendation and classification
- Safer through spam detection and privacy protection
- More organized through formatting and summarization
- More professional through intent-based routing
- More efficient through load balancing and scheduling