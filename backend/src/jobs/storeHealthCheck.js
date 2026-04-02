const nodeCron = require('node-cron');
const Store = require('../models/Store');
const Notification = require('../models/Notification');

/**
 * Checks for store connectivity issues.
 * If a store hasn't received events in >24 hours and it was previously connected, trigger a warning.
 */
const storeHealthCheckJob = () => {
  // Run every 6 hours
  nodeCron.schedule('0 */6 * * *', async () => {
    console.log('[Job] Running store health check...');
    try {
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      
      const stores = await Store.find({
        isActive: true,
        connectionStatus: 'connected',
        lastEventAt: { $lt: oneDayAgo }
      }).populate('workspaceId');

      for (const store of stores) {
        store.connectionStatus = 'disconnected';
        await store.save({ validateBeforeSave: false });

        // Notify workspace owner
        if (store.workspaceId) {
          await Notification.create({
            userId: store.workspaceId.ownerId,
            workspaceId: store.workspaceId._id,
            type: 'store_disconnected',
            title: 'Website Disconnected',
            message: `We haven't received events from ${store.name} in over 24 hours. Please check your SDK installation.`,
            priority: 'medium',
            actionUrl: `/app/stores/${store._id}`
          });
        }
      }
      console.log(`[Job] Health check complete. Marked ${stores.length} stores disconnected.`);
    } catch (err) {
      console.error('[Job Error] Store health check failed:', err.message);
    }
  });
};

module.exports = storeHealthCheckJob;
