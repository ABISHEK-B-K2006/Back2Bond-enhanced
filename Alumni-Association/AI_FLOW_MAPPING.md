# AI Flow to UI Mapping

This document shows how each phase of our AI system maps to specific UI elements in the redesigned mentorship page.

## Complete AI Flow Mapping

| AI Phase | Where it appears in UI | Component |
|----------|------------------------|-----------|
| Data Collection | Profile status panel | `AIProfileStatus.jsx` |
| Behavioral Tracking | Invisible, page navigation | N/A (Backend) |
| Student Classification | AI profile summary | `AIProfileStatus.jsx` |
| Mentor Classification | Mentor cards | `AIMentorCard.jsx` |
| Compatibility Matching | Match percentage | `AIMentorCard.jsx` |
| Multimodal AI | Chat & video analysis | Future implementation |
| Output Explainability | "Why matched" section | `AIMentorCard.jsx` |
| Continuous Learning | AI insights panel | `AIInsightsPanel.jsx` |

## Detailed UI Component Mapping

### 1. AI Profile Status Section (Top Banner)
**File:** `src/components/sections/AIProfileStatus.jsx`

**AI Features Implemented:**
- Profile completeness calculation
- Interest detection and clustering
- Learning style inference
- Career focus determination

**PPT Mapping:** Phases 1 & 2 → Data Collection + AI Classification

### 2. AI Recommended Mentors (Main Focus)
**File:** `src/components/sections/AIMentorCard.jsx`

**AI Features Implemented:**
- Match Score Bar visualization
- AI Reasons (Badges) display
- Confidence labeling (Excellent/Good/Exploratory)
- Action buttons for engagement

**PPT Mapping:** Phases 4 & 5 → AI Matching Engine + Output

### 3. My Mentorship Requests (Right Column)
**File:** `src/components/sections/AIMentorshipRequests.jsx`

**AI Features Implemented:**
- Response time prediction ("AI predicts response within 24 hrs")
- Chat activity analysis (progress tracking)
- Mentor load balancing indicators
- Sentiment analysis display

**PPT Mapping:** Phase 6 → Continuous Learning Loop

### 4. AI Insights Panel (Bottom/New Section)
**File:** `src/components/sections/AIInsightsPanel.jsx`

**AI Features Implemented:**
- Skills improvement tracking
- Communication confidence trend analysis
- Mentor effectiveness scoring
- Domain exploration suggestions

**PPT Mapping:** Adaptive Learning AI Model

## Backend AI Service Integration

**File:** `src/services/aiService.js`

Integrated backend AI endpoints:
- `/api/ai-messaging/recommend-mentors` - Mentor recommendations
- `/api/ai-messaging/summarize-chat` - Chat summaries
- `/api/ai-messaging/submit-feedback` - Feedback analysis
- `/api/ai-messaging/suggest-schedule` - Schedule suggestions
- `/api/ai-messaging/balance-mentors` - Load balancing
- `/api/ai/analyze-message` - Message analysis
- `/api/ai/classify-intent` - Intent classification
- `/api/ai/detect-spam` - Spam detection
- `/api/ai/protect-privacy` - Privacy protection

## Exam Answer Reference

This mapping demonstrates a complete AI-driven mentorship system with clear visibility of AI touchpoints throughout the user experience. Each UI element corresponds to specific AI capabilities, making the system transparent and educational for users while maintaining powerful backend functionality.