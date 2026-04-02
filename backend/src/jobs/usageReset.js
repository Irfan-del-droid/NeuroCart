const nodeCron = require('node-cron');
const Workspace = require('../models/Workspace');
const UsageRecord = require('../models/UsageRecord');

/**
 * Resets the monthly usage metrics on the 1st day of every month.
 */
const usageResetJob = () => {
  // Run check every day at 00:00. This is just for demonstration if we have multiple billing cycles.
  // We'll set it to run on the 1st of every month at midnight
  nodeCron.schedule('0 0 1 * *', async () => {
    console.log('[Job] Running monthly usage reset...');
    try {
      const currentPeriod = new Date().toISOString().slice(0, 7); // YYYY-MM
      
      const workspaces = await Workspace.find({ isActive: true });
      for (const wp of workspaces) {
        // Create usage record for previous month
        const prevUsage = { ...wp.usage, period: new Date(Date.now() - 86400000).toISOString().slice(0, 7) };
        try {
          await UsageRecord.create({
            workspaceId: wp._id,
            period: prevUsage.period,
            eventsIngested: prevUsage.eventsThisMonth,
            sessionsAnalyzed: prevUsage.sessionsThisMonth,
          });
        } catch (err) {
          if(err.code !== 11000) console.error(err);
        }

        // Reset metrics
        wp.usage.eventsThisMonth = 0;
        wp.usage.sessionsThisMonth = 0;
        wp.usage.currentPeriodStart = new Date();
        await wp.save({ validateBeforeSave: false });
      }
      console.log('[Job] Monthly usage reset completed successfully.');
    } catch (err) {
      console.error('[Job Error] Usage reset failed:', err.message);
    }
  });
};

module.exports = usageResetJob;
