const mongoose = require('mongoose');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  const Store = require('./src/models/Store');
  const res = await Store.updateMany(
    { isActive: true },
    { $addToSet: { allowedOrigins: ['https://www.w3schools.com', 'http://www.w3schools.com'] } }
  );
  console.log('Update result:', res);
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
