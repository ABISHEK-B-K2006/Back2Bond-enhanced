// Test script for AI mentor recommendation feature
const { recommendMentor } = require('./ai/recommendMentor');

async function testMentorRecommendation() {
  console.log('Testing AI Mentor Recommendation...\n');
  
  // Sample student profile
  const student = {
    _id: "student_123",
    name: "John Doe",
    department: "Computer Science",
    interests: ["JavaScript", "React", "Frontend Development"],
    skills: ["HTML", "CSS", "JavaScript", "React"],
    helpNeeded: "career guidance"
  };
  
  // Sample mentors
  const mentors = [
    {
      _id: "mentor_1",
      firstName: "Jane",
      lastName: "Smith",
      department: "Computer Science",
      currentPosition: "Senior Frontend Developer",
      company: "Tech Corp",
      skills: ["JavaScript", "React", "Vue", "Angular"],
      experiences: ["5 years as Frontend Developer"]
    },
    {
      _id: "mentor_2",
      firstName: "Mike",
      lastName: "Johnson",
      department: "Computer Science",
      currentPosition: "Backend Engineer",
      company: "Startup Inc",
      skills: ["Node.js", "Python", "Database Design"],
      experiences: ["3 years as Backend Developer"]
    },
    {
      _id: "mentor_3",
      firstName: "Sarah",
      lastName: "Wilson",
      department: "Data Science",
      currentPosition: "Data Scientist",
      company: "Analytics Co",
      skills: ["Python", "Machine Learning", "Statistics"],
      experiences: ["4 years as Data Scientist"]
    }
  ];
  
  try {
    console.log('Student Profile:');
    console.log(JSON.stringify(student, null, 2));
    
    console.log('\nAvailable Mentors:');
    console.log(JSON.stringify(mentors, null, 2));
    
    console.log('\nGenerating AI Recommendations...');
    const recommendations = await recommendMentor(student, mentors);
    
    console.log('\n=== AI Mentor Recommendations ===');
    console.log(JSON.stringify(recommendations, null, 2));
    
  } catch (error) {
    console.error('Error in mentor recommendation:', error);
  }
  
  console.log('\n=== Test Completed ===');
}

// Run the test
testMentorRecommendation();