const mongoose = require('mongoose');
require('dotenv').config({ path: __dirname + '/.env' });

// Import the User model
const User = require('./models/User');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/alumni-association', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', async () => {
  console.log('Connected to MongoDB');
  
  try {
    // Reset all users' AI warnings and account restrictions
    const result = await User.updateMany(
      {}, 
      { 
        $set: { 
          aiWarnings: 0, 
          accountRestricted: false 
        } 
      }
    );
    
    console.log(`Reset AI warnings for ${result.modifiedCount} users`);
    
    // Optionally, you can also find and display specific users
    const users = await User.find({}, 'firstName lastName email aiWarnings accountRestricted');
    console.log('\nCurrent user statuses:');
    users.forEach(user => {
      console.log(`${user.firstName} ${user.lastName} (${user.email}): ${user.aiWarnings} warnings, ${user.accountRestricted ? 'RESTRICTED' : 'ACTIVE'}`);
    });
    
    console.log('\nAll user warnings have been reset!');
  } catch (error) {
    console.error('Error resetting user warnings:', error);
  } finally {
    mongoose.connection.close();
    console.log('Disconnected from MongoDB');
  }
});