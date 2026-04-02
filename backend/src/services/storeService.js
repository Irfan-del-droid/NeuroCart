const Store = require('../models/Store');
const Workspace = require('../models/Workspace');
const { v4: uuidv4 } = require('uuid');

class StoreService {
  /**
   * Create a new store for a workspace
   */
  async createStore(workspaceId, data) {
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) throw new Error('Workspace not found');

    // Check store limits
    const currentStoreCount = await Store.countDocuments({ workspaceId, isActive: true });
    if (workspace.limits.maxStores !== -1 && currentStoreCount >= workspace.limits.maxStores) {
      const err = new Error(`Store limit reached. Your ${workspace.plan} plan allows ${workspace.limits.maxStores} store(s). Upgrade to add more.`);
      err.statusCode = 403;
      throw err;
    }

    // Generate keys
    const keys = Store.generateKeys();

    const store = await Store.create({
      workspaceId,
      name: data.name,
      url: data.url,
      platformType: data.platformType || 'custom',
      businessCategory: data.businessCategory || 'other',
      monthlyTraffic: data.monthlyTraffic || 'under_1k',
      ...keys,
    });

    // Update workspace store count
    await Workspace.findByIdAndUpdate(workspaceId, {
      $inc: { 'usage.storesCount': 1 },
    });

    return store;
  }

  /**
   * Get SDK installation snippet for a store
   */
  getInstallSnippet(store) {
    return {
      scriptTag: `<!-- NeuroCart SDK -->\n<script\n  src="${process.env.SDK_URL || 'https://cdn.neurocart.app/sdk.js'}"\n  data-site-key="${store.siteKey}"\n  defer>\n</script>`,

      npm: `npm install @neurocart/sdk\n\n// In your app entry point:\nimport NeuroCart from '@neurocart/sdk';\nNeuroCart.init({ siteKey: '${store.siteKey}' });`,

      manualJs: `// Manual JavaScript installation\n(function() {\n  var s = document.createElement('script');\n  s.src = '${process.env.SDK_URL || 'https://cdn.neurocart.app/sdk.js'}';\n  s.setAttribute('data-site-key', '${store.siteKey}');\n  s.defer = true;\n  document.head.appendChild(s);\n})();`,

      restApi: `// REST API Direct Integration\n// Base URL: ${process.env.API_URL || 'https://api.neurocart.app'}\n// Headers: { 'x-site-key': '${store.siteKey}' }\n\n// Start session:\n// POST /api/sdk/session/start\n\n// Send events:\n// POST /api/sdk/events\n// Body: { events: [...] }\n\n// End session:\n// POST /api/sdk/session/end`,
    };
  }

  /**
   * Get verification instructions for each method
   */
  getVerificationInstructions(store) {
    return {
      meta: {
        title: 'Meta Tag Verification',
        description: 'Add a meta tag to your website\'s <head> section.',
        code: `<meta name="neurocart-verification" content="${store.verificationToken}">`,
        steps: [
          'Copy the meta tag below',
          'Paste it in the <head> section of your homepage',
          'Save and publish the changes',
          'Click "Verify" to check',
        ],
      },
      script: {
        title: 'SDK Script Verification',
        description: 'Install the NeuroCart SDK on your website.',
        code: `<script src="${process.env.SDK_URL || 'https://cdn.neurocart.app/sdk.js'}" data-site-key="${store.siteKey}" defer></script>`,
        steps: [
          'Add the SDK script tag to your website',
          'Ensure the data-site-key attribute matches your site key',
          'Load your website',
          'Click "Verify" to check',
        ],
      },
      html: {
        title: 'HTML File Verification',
        description: 'Upload a verification file to your website.',
        code: store.verificationToken,
        filename: '.well-known/neurocart-verify.txt',
        steps: [
          'Create a folder called ".well-known" in your website root',
          'Create a file called "neurocart-verify.txt" inside it',
          `Paste this token inside the file: ${store.verificationToken}`,
          'Ensure the file is accessible at: ' + (store.url.startsWith('http') ? store.url : `https://${store.url}`) + '/.well-known/neurocart-verify.txt',
          'Click "Verify" to check',
        ],
      },
      dns: {
        title: 'DNS TXT Verification',
        description: 'Add a DNS TXT record to your domain.',
        recordType: 'TXT',
        recordName: `_neurocart.${store.domain}`,
        recordValue: store.verificationToken,
        steps: [
          'Log in to your domain registrar or DNS provider',
          `Add a TXT record with name: _neurocart.${store.domain}`,
          `Set the value to: ${store.verificationToken}`,
          'Wait for DNS propagation (may take up to 48 hours)',
          'Click "Verify" to check',
        ],
      },
    };
  }

  /**
   * Check store health — SDK events arriving?
   */
  async checkStoreHealth(storeId) {
    const store = await Store.findById(storeId);
    if (!store) return null;

    const lastEventAge = store.lastEventAt
      ? (Date.now() - new Date(store.lastEventAt).getTime()) / 1000 / 60
      : null;

    return {
      connectionStatus: store.connectionStatus,
      sdkStatus: store.sdkStatus,
      lastEventAt: store.lastEventAt,
      lastEventMinutesAgo: lastEventAge ? Math.round(lastEventAge) : null,
      isReceivingEvents: lastEventAge !== null && lastEventAge < 30,
      trackingEnabled: store.trackingEnabled,
      interventionsEnabled: store.interventionsEnabled,
      sessionCount: store.sessionCount,
      totalEvents: store.totalEvents,
    };
  }

  /**
   * Update store event stats (called when SDK sends events)
   */
  async recordEventReceived(storeId) {
    await Store.findByIdAndUpdate(storeId, {
      lastEventAt: new Date(),
      sdkStatus: 'active',
      connectionStatus: 'connected',
      $inc: { totalEvents: 1 },
    });
  }

  /**
   * Record new session for store
   */
  async recordSessionStart(storeId) {
    const result = await Store.findByIdAndUpdate(storeId, {
      $inc: { sessionCount: 1 },
      lastEventAt: new Date(),
      sdkStatus: 'active',
      connectionStatus: 'connected',
    }, { new: true });

    if (!result.firstEventAt) {
      await Store.findByIdAndUpdate(storeId, { firstEventAt: new Date() });
    }
  }
}

module.exports = new StoreService();
