const Store = require('../models/Store');
const StoreVerification = require('../models/StoreVerification');
const https = require('https');
const http = require('http');
const { URL } = require('url');
const dns = require('dns').promises;

class VerificationService {
  /**
   * Meta Tag Verification
   * Checks if the merchant's website contains:
   * <meta name="neurocart-verification" content="VERIFICATION_TOKEN">
   */
  async verifyMetaTag(store) {
    const verification = await this._getOrCreateVerification(store, 'meta');
    verification.status = 'checking';
    verification.attempts += 1;
    verification.lastCheckedAt = new Date();
    await verification.save();

    try {
      const html = await this._fetchPage(store.url);
      const metaPattern = new RegExp(
        `<meta[^>]*name=["']neurocart-verification["'][^>]*content=["']${store.verificationToken}["'][^>]*/?>`,
        'i'
      );
      const altPattern = new RegExp(
        `<meta[^>]*content=["']${store.verificationToken}["'][^>]*name=["']neurocart-verification["'][^>]*/?>`,
        'i'
      );

      const tokenFound = metaPattern.test(html) || altPattern.test(html);

      verification.diagnostics = {
        httpStatus: 200,
        tokenFound,
        domainMatch: true,
      };

      if (tokenFound) {
        verification.status = 'verified';
        verification.verifiedAt = new Date();
        await this._markStoreVerified(store, 'meta');
      } else {
        verification.status = 'failed';
        verification.errorMessage = 'Meta tag not found. Ensure the tag is in the <head> section.';
      }

      await verification.save();
      return verification;
    } catch (error) {
      verification.status = 'failed';
      verification.errorMessage = `Could not fetch page: ${error.message}`;
      verification.diagnostics = { httpStatus: error.statusCode || 0, tokenFound: false };
      await verification.save();
      return verification;
    }
  }

  /**
   * Script Verification
   * Checks if the NeuroCart SDK script is installed with the correct site key
   */
  async verifyScript(store) {
    const verification = await this._getOrCreateVerification(store, 'script');
    verification.status = 'checking';
    verification.attempts += 1;
    verification.lastCheckedAt = new Date();
    await verification.save();

    try {
      const html = await this._fetchPage(store.url);
      const scriptPattern = new RegExp(
        `<script[^>]*data-site-key=["']${store.siteKey}["'][^>]*>`,
        'i'
      );
      const sdkPattern = /neurocart.*sdk/i;

      const tokenFound = scriptPattern.test(html) || sdkPattern.test(html);

      verification.diagnostics = {
        httpStatus: 200,
        tokenFound,
        domainMatch: true,
      };

      if (tokenFound) {
        verification.status = 'verified';
        verification.verifiedAt = new Date();
        await this._markStoreVerified(store, 'script');
      } else {
        verification.status = 'failed';
        verification.errorMessage = 'SDK script not found. Ensure the script tag with your site key is in the HTML.';
      }

      await verification.save();
      return verification;
    } catch (error) {
      verification.status = 'failed';
      verification.errorMessage = `Could not fetch page: ${error.message}`;
      await verification.save();
      return verification;
    }
  }

  /**
   * HTML File Verification
   * Checks for /.well-known/neurocart-verify.txt containing the token
   */
  async verifyHtmlFile(store) {
    const verification = await this._getOrCreateVerification(store, 'html');
    verification.status = 'checking';
    verification.attempts += 1;
    verification.lastCheckedAt = new Date();
    await verification.save();

    try {
      const url = new URL('/.well-known/neurocart-verify.txt', store.url.startsWith('http') ? store.url : `https://${store.url}`);
      const content = await this._fetchPage(url.toString());
      const tokenFound = content.trim().includes(store.verificationToken);

      verification.diagnostics = {
        httpStatus: 200,
        tokenFound,
        domainMatch: true,
        responseBody: content.slice(0, 200),
      };

      if (tokenFound) {
        verification.status = 'verified';
        verification.verifiedAt = new Date();
        await this._markStoreVerified(store, 'html');
      } else {
        verification.status = 'failed';
        verification.errorMessage = 'Token not found in verification file.';
      }

      await verification.save();
      return verification;
    } catch (error) {
      verification.status = 'failed';
      verification.errorMessage = `Could not access verification file: ${error.message}`;
      await verification.save();
      return verification;
    }
  }

  /**
   * DNS TXT Verification
   * Checks for TXT record: _neurocart.domain.com → verification token
   */
  async verifyDns(store) {
    const verification = await this._getOrCreateVerification(store, 'dns');
    verification.status = 'checking';
    verification.attempts += 1;
    verification.lastCheckedAt = new Date();
    await verification.save();

    try {
      const domain = store.domain;
      const subdomain = `_neurocart.${domain}`;
      const records = await dns.resolveTxt(subdomain);
      const flatRecords = records.map((r) => r.join(''));
      const tokenFound = flatRecords.some((r) => r.includes(store.verificationToken));

      verification.diagnostics = {
        tokenFound,
        domainMatch: true,
        responseBody: flatRecords.join(', '),
      };

      if (tokenFound) {
        verification.status = 'verified';
        verification.verifiedAt = new Date();
        await this._markStoreVerified(store, 'dns');
      } else {
        verification.status = 'failed';
        verification.errorMessage = `TXT record not found at ${subdomain}`;
      }

      await verification.save();
      return verification;
    } catch (error) {
      verification.status = 'failed';
      verification.errorMessage = `DNS lookup failed: ${error.message}`;
      await verification.save();
      return verification;
    }
  }

  /**
   * Get verification status for all methods
   */
  async getVerificationStatus(storeId) {
    const verifications = await StoreVerification.find({ storeId })
      .sort({ updatedAt: -1 })
      .lean();

    const store = await Store.findById(storeId).select('verificationStatus verificationMethod verifiedAt').lean();

    return {
      storeStatus: store?.verificationStatus || 'pending',
      method: store?.verificationMethod || 'none',
      verifiedAt: store?.verifiedAt,
      attempts: verifications,
    };
  }

  // ── Internal Helpers ──

  async _getOrCreateVerification(store, method) {
    let verification = await StoreVerification.findOne({ storeId: store._id, method });
    if (!verification) {
      verification = new StoreVerification({
        storeId: store._id,
        workspaceId: store.workspaceId,
        method,
        token: store.verificationToken,
      });
    }
    return verification;
  }

  async _markStoreVerified(store, method) {
    await Store.findByIdAndUpdate(store._id, {
      verificationStatus: 'verified',
      verificationMethod: method,
      verifiedAt: new Date(),
      connectionStatus: 'connected',
    });
  }

  _fetchPage(url) {
    return new Promise((resolve, reject) => {
      const parsedUrl = new URL(url.startsWith('http') ? url : `https://${url}`);
      const protocol = parsedUrl.protocol === 'https:' ? https : http;

      const req = protocol.get(
        parsedUrl.toString(),
        { timeout: 10000, headers: { 'User-Agent': 'NeuroCart-Verification/1.0' } },
        (res) => {
          // Follow redirects
          if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            return this._fetchPage(res.headers.location).then(resolve).catch(reject);
          }

          if (res.statusCode >= 400) {
            return reject({ message: `HTTP ${res.statusCode}`, statusCode: res.statusCode });
          }

          let data = '';
          res.on('data', (chunk) => (data += chunk));
          res.on('end', () => resolve(data));
        }
      );

      req.on('error', reject);
      req.on('timeout', () => {
        req.destroy();
        reject({ message: 'Request timed out' });
      });
    });
  }
}

module.exports = new VerificationService();
