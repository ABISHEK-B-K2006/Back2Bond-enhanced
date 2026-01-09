const axios = require('axios');

// Sample resume text for testing
const sampleResume = `
John Doe
Software Engineer

Email: john.doe@example.com | Phone: (555) 123-4567 | Location: San Francisco, CA

PROFESSIONAL SUMMARY
Dedicated software engineer with 3 years of experience in developing web applications using JavaScript, React, and Node.js. Passionate about creating efficient, scalable software solutions and continuously learning new technologies.

TECHNICAL SKILLS
• Programming Languages: JavaScript, Python, Java
• Web Technologies: HTML5, CSS3, React, Node.js, Express
• Databases: MongoDB, PostgreSQL
• Tools & Platforms: Git, Docker, AWS
• Other: RESTful APIs, Agile/Scrum methodologies

PROFESSIONAL EXPERIENCE
Software Engineer | Tech Solutions Inc. | Jan 2022 – Present
• Developed and maintained multiple React-based web applications serving over 10,000 users
• Implemented RESTful APIs using Node.js and Express, reducing server response time by 30%
• Collaborated with cross-functional teams in an Agile environment to deliver features on time
• Containerized applications using Docker, improving deployment consistency across environments

Junior Developer | StartupXYZ | Jun 2020 – Dec 2021
• Built responsive user interfaces with React and Redux for client projects
• Participated in code reviews and mentored junior developers
• Optimized database queries resulting in 25% performance improvement

EDUCATION
B.S. in Computer Science | University of California, Berkeley | 2020
`;

async function testResumeAnalysis() {
  console.log('Testing Resume Analysis through AI Generate Endpoint...\n');
  
  try {
    // Test the prompt that would be sent from the ResumeImprover component
    const prompt = `Analyze this resume for the job role of "Software Engineer" and provide detailed feedback:
    
    Resume Content:
    ${sampleResume}
    
    Please provide:
    1. An ATS compatibility score (0-100)
    2. A quantifiable achievements score (0-100)
    3. 3 specific content rewrite suggestions with before/after examples
    4. 3 formatting issues that need to be fixed
    5. 8 essential keywords for this role
    6. 3 expert structural suggestions
    
    Format the response as a JSON object with these fields:
    atsScore, quantifiableScore, corrections (array with original/improved), 
    formattingIssues (array), keywords (array), suggestions (array)`;
    
    console.log('Sending request to backend AI endpoint...');
    const response = await axios.post('http://localhost:5003/api/ai/generate', {
      prompt: prompt,
      model: "llama-3.1-8b-instant",
      temperature: 0.7,
      max_tokens: 1024
    });
    
    console.log('✅ Resume analysis test passed!');
    console.log('Response received from backend:');
    console.log(JSON.stringify(response.data, null, 2));
    
    // Try to parse the JSON response
    if (response.data.response) {
      // Extract JSON from the response text
      const jsonMatch = response.data.response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsedJson = JSON.parse(jsonMatch[0]);
        console.log('\n✅ Successfully parsed JSON response:');
        console.log(JSON.stringify(parsedJson, null, 2));
      } else {
        console.log('\n⚠️ Could not extract JSON from response. Raw response:');
        console.log(response.data.response);
      }
    }
  } catch (error) {
    console.error('❌ Resume analysis test failed:');
    console.error(error.response?.data || error.message);
  }
}

// Run the test
testResumeAnalysis();