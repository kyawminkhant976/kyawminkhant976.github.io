require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');

(async () => {
  const email = String(process.argv[2] || '').trim().toLowerCase();
  if (!email) {
    console.error('Usage: npm run make-admin -- your-account@email.com');
    process.exit(1);
  }
  try {
    if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in backend/.env first.');
    await mongoose.connect(process.env.MONGODB_URI);
    const user = await User.findOne({ email });
    if (!user) throw new Error('No registered user found with that email. Sign up on the website first.');
    user.role = 'admin';
    await user.save();
    console.log(`Administrator access enabled for ${email}. Log out and log in again on the website.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
