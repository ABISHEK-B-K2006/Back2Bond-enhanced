const { groq } = require('../groqClient');

async function protectPrivacy(message) {
  const systemPrompt = `
You are an AI privacy protection system for a student-alumni mentoring platform. Your task is to detect and mask personal information in messages.

Detection Targets:
1. Phone numbers (various formats)
2. Email addresses
3. Physical addresses
4. Social security numbers or ID numbers
5. Financial information
6. Passwords or sensitive credentials
7. Other personally identifiable information (PII)

Response Format (return valid JSON):
{
  "containsPII": boolean,
  "detectedItems": [
    {
      "type": "phone|email|address|ssn|financial|password|other",
      "originalText": "original text found",
      "maskedText": "masked version"
    }
  ],
  "sanitizedMessage": "message with PII replaced by placeholders",
  "warningMessage": "string explaining what was detected and masked"
}

Guidelines:
- Replace detected PII with appropriate placeholders:
  * Phone numbers: [PHONE_NUMBER]
  * Emails: [EMAIL_ADDRESS]
  * Addresses: [PHYSICAL_ADDRESS]
  * SSN/IDs: [ID_NUMBER]
  * Financial info: [FINANCIAL_INFO]
  * Passwords: [CREDENTIAL]
  * Other PII: [PERSONAL_INFO]
- Set containsPII to true if any PII is detected
- Leave sanitizedMessage unchanged if no PII detected
- Provide clear warning messages to educate users
`;

  const userPrompt = `Check this message for personal information and return JSON: "${message}"`;

  try {
    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.1
    });

    const content = response.choices[0].message.content;
    return JSON.parse(content);
  } catch (error) {
    console.error('Error in protectPrivacy:', error);
    // Conservative approach - if AI fails, treat as if no PII detected
    return {
      containsPII: false,
      detectedItems: [],
      sanitizedMessage: message,
      warningMessage: ""
    };
  }
}

module.exports = { protectPrivacy };