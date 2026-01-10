const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/alumni-association', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', async () => {
  console.log('Connected to MongoDB');
  
  // Import User model
  const User = require('./models/User');
  const Institution = require('./models/Institution');
  
  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email: 'college@gmail.com' });
    if (existingUser) {
      console.log('Institution user already exists');
      await User.deleteOne({ email: 'college@gmail.com' });
      console.log('Deleted existing institution user');
    }

    // Check if there's an existing institution, or create a default one
    let institution = await Institution.findOne({ name: 'Default Institution' });
    if (!institution) {
      institution = new Institution({
        name: 'Default Institution',
        email: 'college@gmail.com',
        phone: '+1 234 567 8900',
        address: {
          street: '123 Education St',
          city: 'Education City',
          state: 'ED',
          zipCode: '12345',
          country: 'USA'
        },
        website: 'https://college.edu',
        contactPerson: {
          name: 'Admin',
          email: 'admin@college.edu',
          phone: '+1 234 567 8901'
        }
      });
      await institution.save();
      console.log('Created new institution record');
    }
    
    // Hash the password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash('College@2006', salt);
    
    // Create the institution user
    const institutionUser = new User({
      firstName: 'College',
      lastName: 'Admin',
      email: 'college@gmail.com',
      password: 'College@2006',  // The model will hash this
      userType: 'admin',         // This is how institutions are stored in the backend
      status: 'approved',        // Set to approved so it can log in immediately
      collegeName: 'College Institution',
      isEmailVerified: true,     // Mark as verified so no verification needed
      institutionId: institution._id,
      
      // Institution-specific fields
      institutionType: 'University',
      establishedYear: 2006,
      address: '123 Education St, Education City, ED 12345',
      website: 'https://college.edu',
      institutionCode: 'CI001'
    });

    await institutionUser.save();
    console.log('Institution user created successfully with email: college@gmail.com and password: College@2006');
    
    mongoose.connection.close();
  } catch (error) {
    console.error('Error creating institution user:', error);
    mongoose.connection.close();
  }
});