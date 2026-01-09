/**
 * Diagnostic script to troubleshoot messaging issues
 * 
 * This script helps identify why "Alumni not found" errors occur
 */

const mongoose = require('mongoose');
const User = require('./models/User');
const Follow = require('./models/Follow');

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/alumni-association';

async function diagnoseMessaging() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    
    // 1. Check all users
    console.log('\n=== All Users ===');
    const allUsers = await User.find({}, 'firstName lastName email userType status _id');
    console.log(`Found ${allUsers.length} users:`);
    allUsers.forEach(user => {
      console.log(`  - ${user.firstName} ${user.lastName} (${user.email}) - ${user.userType} (${user.status}) - ID: ${user._id}`);
    });
    
    // 2. Check approved alumni
    console.log('\n=== Approved Alumni ===');
    const approvedAlumni = await User.find({ userType: 'alumni', status: 'approved' }, 'firstName lastName email _id');
    console.log(`Found ${approvedAlumni.length} approved alumni:`);
    approvedAlumni.forEach(alumni => {
      console.log(`  - ${alumni.firstName} ${alumni.lastName} (${alumni.email}) - ID: ${alumni._id}`);
    });
    
    // 3. Check approved students
    console.log('\n=== Approved Students ===');
    const approvedStudents = await User.find({ userType: 'student', status: 'approved' }, 'firstName lastName email _id');
    console.log(`Found ${approvedStudents.length} approved students:`);
    approvedStudents.forEach(student => {
      console.log(`  - ${student.firstName} ${student.lastName} (${student.email}) - ID: ${student._id}`);
    });
    
    // 4. Check follow relationships
    console.log('\n=== Follow Relationships ===');
    const follows = await Follow.find({}).populate('followerId followingId', 'firstName lastName email userType');
    console.log(`Found ${follows.length} follow relationships:`);
    follows.forEach(follow => {
      console.log(`  - ${follow.followerId?.firstName} ${follow.followerId?.lastName} (${follow.followerId?.userType}) ` +
                  `-> ${follow.followingId?.firstName} ${follow.followingId?.lastName} (${follow.followingId?.userType}) ` +
                  `(${follow.status})`);
    });
    
    console.log('\n=== Diagnosis Complete ===');
    console.log('💡 To fix messaging issues:');
    console.log('1. Ensure the receiverId in your frontend matches an _id from the Approved Alumni list above');
    console.log('2. Ensure the sender is an approved student or alumni');
    console.log('3. Ensure there\'s an approved follow relationship between sender and receiver');
    
  } catch (error) {
    console.error('❌ Diagnosis failed:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Disconnected from MongoDB');
  }
}

// Run the diagnosis
if (require.main === module) {
  diagnoseMessaging();
}

module.exports = { diagnoseMessaging };