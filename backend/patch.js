const mongoose = require('mongoose');
require('dotenv').config();
mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    const User = require('./src/models/User');
    const Workspace = require('./src/models/Workspace');
    let ws = await Workspace.findOne({ name: 'Demo Merchant Workspace' });
    if (!ws) {
      console.log('No workspace found, creating one...');
      ws = await Workspace.create({ name: 'Demo Merchant Workspace', plan: 'pro' });
    }
    const res = await User.updateMany({}, { $set: { workspaceId: ws._id, tenantId: ws._id.toString() } });
    console.log('User updated:', res);
    process.exit(0);
  })
  .catch(console.error);
