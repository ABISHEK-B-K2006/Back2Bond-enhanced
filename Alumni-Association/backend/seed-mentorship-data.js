const mongoose = require('mongoose');
const User = require('./models/User');
const Institution = require('./models/Institution');
require('dotenv').config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/alumni_db', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const seedMentorshipData = async () => {
  try {
    console.log('Starting to seed mentorship data...');

    // Create or find an institution
    let institution = await Institution.findOne({ name: 'SKCET' });
    
    if (!institution) {
      institution = new Institution({
        name: 'SKCET',
        email: 'info@skcet.ac.in',
        address: {
          street: 'Poonamallee Rd',
          city: 'Chennai',
          state: 'Tamil Nadu',
          zipCode: '600054',
          country: 'India'
        },
        website: 'https://www.skcet.ac.in',
        contactPerson: {
          name: 'Principal',
          email: 'principal@skcet.ac.in',
          phone: '+91-44-23741010'
        }
      });
      await institution.save();
      console.log('Institution created:', institution.name);
    } else {
      console.log('Using existing institution:', institution.name);
    }

    // Create Alumni User
    const alumniUser = new User({
      firstName: 'Alumni',
      lastName: 'User',
      email: 'alumni@gmail.com',
      password: 'Alumni@2006', // This will be hashed by the pre-save middleware
      userType: 'alumni',
      status: 'approved',
      collegeName: 'SKCET', // Using SKCET as default college
      rollNumber: 'ALUMNI001', // Using a sample roll number
      department: 'Computer Science',
      graduationYear: 2020,
      currentPosition: 'Senior Software Engineer',
      company: 'Google',
      location: 'Bangalore, India',
      bio: 'Experienced software engineer with expertise in full-stack development and mentoring students.',
      isEmailVerified: true, // Verified for development
      institutionId: institution._id,
      mentorship: {
        availability: [
          {
            day: 'Mon',
            startTime: '10:00',
            endTime: '12:00',
            timezone: 'IST',
            capacity: 2
          },
          {
            day: 'Wed',
            startTime: '14:00',
            endTime: '16:00',
            timezone: 'IST',
            capacity: 1
          },
          {
            day: 'Fri',
            startTime: '09:00',
            endTime: '11:00',
            timezone: 'IST',
            capacity: 1
          }
        ],
        public: true
      }
    });

    // Create Student User (Abi412)
    const studentUser = new User({
      firstName: 'Abi',
      lastName: 'Student',
      email: 'abi412@gmail.com',
      password: 'Abi@2006', // This will be hashed by the pre-save middleware
      userType: 'student',
      status: 'approved',
      collegeName: 'SKCET', // Using SKCET as default college
      department: 'Computer Science',
      currentYear: '3rd Year',
      bio: 'Computer Science student interested in software development and seeking mentorship.',
      isEmailVerified: true, // Verified for development
      institutionId: institution._id,
      skills: ['JavaScript', 'React', 'Node.js', 'Python'],
      interests: ['Web Development', 'AI/ML', 'Software Engineering']
    });

    // Check if users already exist
    const existingAlumni = await User.findOne({ email: 'alumni@gmail.com' });
    const existingStudent = await User.findOne({ email: 'abi412@gmail.com' });

    if (existingAlumni) {
      console.log('Alumni user already exists, skipping...');
    } else {
      await alumniUser.save();
      console.log('Alumni user created successfully!');
    }

    if (existingStudent) {
      console.log('Student user (abi412@gmail.com) already exists, skipping...');
    } else {
      await studentUser.save();
      console.log('Student user (abi412@gmail.com) created successfully!');
    }

    console.log('Mentorship data seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding mentorship data:', error);
  }
};

const runSeeder = async () => {
  await connectDB();
  await seedMentorshipData();
  process.exit(0);
};

runSeeder();