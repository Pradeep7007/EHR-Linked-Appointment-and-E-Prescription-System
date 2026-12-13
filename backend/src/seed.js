require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { seedIfEmpty } = require('./seedData');

(async () => {
  try {
    await connectDB();
    const res = await seedIfEmpty();
    console.log(res.message);
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
})();
