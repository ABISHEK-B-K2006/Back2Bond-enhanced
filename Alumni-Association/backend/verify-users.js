const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/alumni_db', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

User.find({ email: { $in: ['alumni@gmail.com', 'abi412@gmail.com'] } }).then(users => {
  console.log('Users found:');
  users.forEach(user => {
    console.log('- Email:', user.email, 'Type:', user.userType, 'Name:', user.firstName + ' ' + user.lastName);
  });
  process.exit(0);
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});