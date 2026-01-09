/**
 * Test script for AI moderation system
 * 
 * This script demonstrates how the AI moderation system works
 */

// Test cases for different types of messages
const testCases = [
  {
    name: "Inappropriate language",
    message: "You are a fucking idiot!",
    expected: "Blocked for banned words"
  },
  {
    name: "Spam message",
    message: "hi",
    expected: "Blocked for spam"
  },
  {
    name: "Low-value message",
    message: "Hello there",
    expected: "Blocked for low value"
  },
  {
    name: "Good message",
    message: "I need help improving my resume for software engineering positions.",
    expected: "Allowed"
  },
  {
    name: "PII message",
    message: "Call me at 123-456-7890 or email me@test.com",
    expected: "PII masked"
  }
];

console.log("🧪 AI Moderation System Test Cases");
console.log("==================================");

testCases.forEach((testCase, index) => {
  console.log(`\n${index + 1}. ${testCase.name}:`);
  console.log(`   Message: "${testCase.message}"`);
  console.log(`   Expected: ${testCase.expected}`);
});

console.log("\n✅ To test the full system:");
console.log("1. Run the backend server: npm run dev");
console.log("2. Send POST requests to /api/messages with different message texts");
console.log("3. Observe the AI moderation behavior in the console logs");

console.log("\n📋 Expected Console Output Examples:");
console.log("===================================");
console.log("🔐 PII detected and masked");
console.log("🚫 Message blocked (abusive language)");
console.log("📊 Mentor load balanced");
console.log("⚠️ Moderate spam risk: 30");
console.log("✅ AI intent: resume");