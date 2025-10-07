const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin'); // Adjust path if needed
const connectDB = require('./db'); // To connect to DB

async function seedAdmin() {
  await connectDB(); // Connect to DB
  const admin = new Admin({
    email: 'alimelasanjaygoud22@ifheindia.org', // Replace with your chosen email
    password: await bcrypt.hash('Sanjay@457', 10), // Replace with your chosen password
  });
  await admin.save();
  console.log('Admin seeded successfully');
  process.exit(0); // Exit after seeding
}

seedAdmin().catch(err => {
  console.error('Error seeding admin:', err);
  process.exit(1);
});