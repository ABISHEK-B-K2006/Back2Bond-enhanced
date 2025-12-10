const Groq = require('groq-sdk');
require('dotenv').config({ path: __dirname + '/.env' });

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

module.exports = { groq };