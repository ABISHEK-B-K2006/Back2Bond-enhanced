/**
 * Test script to verify messaging functionality
 * 
 * This script helps diagnose issues with the messaging system
 */

const mongoose = require('mongoose');
const User = require('./models/User');
const Follow = require('./models/Follow');

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/alumni-association';

async function testMessagingSetup() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // 1. Check if users exist
    console.log('\n=== Checking Users ===');
    const users = await User.find({}, 'firstName lastName email userType status');
    console.log(`Found ${users.length} users:`);
    users.forEach(user => {
      console.log(`- ${user.firstName} ${user.lastName} (${user.email}) - ${user.userType} (${user.status})`);
    });
    
    // 2. Check if follow relationships exist
    console.log('\n=== Checking Follow Relationships ===');
    const follows = await Follow.find({}).populate('followerId followingId', 'firstName lastName email');
    console.log(`Found ${follows.length} follow relationships:`);
    follows.forEach(follow => {
      console.log(`- ${follow.followerId?.firstName} ${follow.followerId?.lastName} -> ${follow.followingId?.firstName} ${follow.followingId?.lastName} (${follow.status})`);
    });
    
    // 3. Check for approved alumni
    console.log('\n=== Checking Approved Alumni ===');
    const approvedAlumni = await User.find({ userType: 'alumni', status: 'approved' }, 'firstName lastName email');
    console.log(`Found ${approvedAlumni.length} approved alumni:`);
    approvedAlumni.forEach(alumni => {
      console.log(`- ${alumni.firstName} ${alumni.lastName} (${alumni.email})`);
    });
    
    // 4. Check for approved students
    console.log('\n=== Checking Approved Students ===');
    const approvedStudents = await User.find({ userType: 'student', status: 'approved' }, 'firstName lastName email');
    console.log(`Found ${approvedStudents.length} approved students:`);
    approvedStudents.forEach(student => {
      console.log(`- ${student.firstName} ${student.lastName} (${student.email})`);
    });
    
    console.log('\n=== Test Completed ===');
    
  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Disconnected from MongoDB');
  }
}

// Run the test
if (require.main === module) {
  testMessagingSetup();
}

module.exports = { testMessagingSetup };