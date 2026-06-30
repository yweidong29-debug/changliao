require('dotenv').config();
const { connectDB, disconnectDB } = require('../utils/db');
const { seedUsers } = require('./seedUsers');

async function seed() {
  await connectDB();
  await seedUsers();
  await disconnectDB();
  console.log('Seed done');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
