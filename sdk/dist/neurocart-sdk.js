/**
 * NeuroCart SDK v1.0.0
 * Lightweight behavioral tracking SDK for ecommerce websites.
 * Tracks user interactions, detects decision fatigue, and renders interventions.
 *
 * Installation:
 *   <script src="https://cdn.neurocart.app/sdk.js" data-site-key="YOUR_SITE_KEY" defer></script>
 *
 * Or via JS:
 *   NeuroCart.init({ siteKey: 'YOUR_SITE_KEY' });
 */
(function (window, document) {
  'use strict';

  const NC_VERSION = '1.0.0';
  const NC_STORAGE_KEY = 'nc_session';
  const NC_QUEUE_KEY = 'nc_event_queue';

  // Default config
  let config = {
    siteKey: null,
    apiUrl: null,
    batchInterval: 3000,
    maxBatchSize: 10,
    sessionTimeout: 30, // minutes
    enableScrollTracking: true,
    enableHoverTracking: true,
    enableCartTracking: true,
    enableFilterTracking: true,
    debug: false,
  };

  let state = {
    initialized: false,
    sessionId: null,
    fatigueScore: 0,
    fatigueLevel: 'none',
    eventQueue: [],
    batchTimer: null,
    lastActivity: Date.now(),
    interventionsConfig: [],
    retryCount: 0,
    maxRetries: 3,
  };

  // ── Utilities ──────────────────────────────────────────────────────────────

  function log(...args) {
    if (config.debug) console.log('[NeuroCart]', ...args);
  }

  function generateId() {
    return 'nc_' + Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
  }

  function getApiUrl() {
    if (config.apiUrl) return config.apiUrl;
    const script = document.querySelector('script[data-site-key]');
    if (script && script.src) {
      try {
        const url = new URL(script.src);
        return url.origin + '/api/sdk';
      } catch (e) {}
    }
    return window.location.origin + '/api/sdk';
  }

  function saveQueue() {
    try {
      localStorage.setItem(NC_QUEUE_KEY, JSON.stringify(state.eventQueue));
    } catch (e) {}
  }

  function loadQueue() {
    try {
      const q = localStorage.getItem(NC_QUEUE_KEY);
      return q ? JSON.parse(q) : [];
    } catch (e) {
      return [];
    }
  }

  // ── HTTP ───────────────────────────────────────────────────────────────────

  function request(endpoint, data) {
    const url = getApiUrl() + endpoint;
    return fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-site-key': config.siteKey,
      },
      body: JSON.stringify(data),
      keepalive: true,
    })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        state.retryCount = 0;
        return r.json();
      })
      .catch(function (err) {
        log('Request failed:', err.message);
        state.retryCount++;
        if (state.retryCount <= state.maxRetries) {
          saveQueue();
        }
        return null;
      });
  }

  function requestGet(endpoint) {
    const url = getApiUrl() + endpoint;
    return fetch(url, {
      headers: { 'x-site-key': config.siteKey },
    })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  // ── Session Management ─────────────────────────────────────────────────────

  function startSession() {
    return request('/session/start', {
      userId: null,
      pageUrl: window.location.href,
    }).then(function (res) {
      if (res && res.sessionId) {
        state.sessionId = res.sessionId;
        try {
          sessionStorage.setItem(NC_STORAGE_KEY, JSON.stringify({
            sessionId: res.sessionId,
            startedAt: Date.now(),
          }));
        } catch (e) {}

        if (res.config) {
          config.batchInterval = res.config.batchInterval || config.batchInterval;
          config.maxBatchSize = res.config.maxBatchSize || config.maxBatchSize;
        }

        log('Session started:', state.sessionId);
        startBatchTimer();
        return state.sessionId;
      }
    });
  }

  function restoreSession() {
    try {
      const saved = sessionStorage.getItem(NC_STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        const age = (Date.now() - data.startedAt) / 1000 / 60;
        if (age < config.sessionTimeout) {
          state.sessionId = data.sessionId;
          log('Session restored:', state.sessionId);
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  // ── Event Batching ─────────────────────────────────────────────────────────

  function queueEvent(type, data) {
    if (!state.initialized || !state.sessionId) return;

    state.eventQueue.push({
      type: type,
      data: data || {},
      timestamp: new Date().toISOString(),
    });

    state.lastActivity = Date.now();

    if (state.eventQueue.length >= config.maxBatchSize) {
      flushEvents();
    }
  }

  function flushEvents() {
    if (state.eventQueue.length === 0 || !state.sessionId) return;

    var events = state.eventQueue.splice(0, config.maxBatchSize);
    log('Flushing', events.length, 'events');

    request('/events', {
      sessionId: state.sessionId,
      events: events,
    }).then(function (res) {
      if (res && res.analysis) {
        state.fatigueScore = res.analysis.fatigueScore || 0;
        state.fatigueLevel = res.analysis.fatigueLevel || 'none';

        // Check if intervention should be shown
        if (res.analysis.uiAdaptations && state.fatigueLevel !== 'none') {
          handleInterventionTrigger(res.analysis);
        }
      }
    });
  }

  function startBatchTimer() {
    if (state.batchTimer) clearInterval(state.batchTimer);
    state.batchTimer = setInterval(flushEvents, config.batchInterval);
  }

  // ── Auto-Tracking ─────────────────────────────────────────────────────────

  function setupAutoTracking() {
    // Scroll tracking
    if (config.enableScrollTracking) {
      var lastScrollY = 0;
      var lastScrollTime = Date.now();
      var scrollDir = 'down';

      window.addEventListener('scroll', throttle(function () {
        var now = Date.now();
        var scrollY = window.scrollY;
        var speed = Math.abs(scrollY - lastScrollY) / ((now - lastScrollTime) / 1000);
        var dir = scrollY > lastScrollY ? 'down' : 'up';
        var position = Math.round((scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);

        queueEvent('scroll', {
          speed: Math.round(speed),
          direction: dir,
          position: Math.min(100, Math.max(0, position)),
        });

        if (dir !== scrollDir) {
          queueEvent('scroll', { direction: dir, action: 'reversal' });
        }

        scrollDir = dir;
        lastScrollY = scrollY;
        lastScrollTime = now;
      }, 1000));
    }

    // Page visibility (dwell time)
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        flushEvents();
      }
    });

    // Before unload — flush remaining
    window.addEventListener('beforeunload', function () {
      flushEvents();
      if (state.sessionId) {
        var url = getApiUrl() + '/session/end';
        navigator.sendBeacon(url, JSON.stringify({
          sessionId: state.sessionId,
          siteKey: config.siteKey,
        }));
      }
    });
  }

  function throttle(fn, delay) {
    var last = 0;
    return function () {
      var now = Date.now();
      if (now - last >= delay) {
        last = now;
        fn.apply(this, arguments);
      }
    };
  }

  // ── Intervention Rendering ─────────────────────────────────────────────────

  function handleInterventionTrigger(analysis) {
    if (!config.interventionsEnabled) return;

    // Only show for high/critical fatigue
    if (!['high', 'critical'].includes(state.fatigueLevel)) return;

    // Check if already shown recently
    try {
      var lastShown = sessionStorage.getItem('nc_intervention_shown');
      if (lastShown && (Date.now() - parseInt(lastShown)) < 5 * 60 * 1000) return;
    } catch (e) {}

    log('Triggering intervention for fatigue level:', state.fatigueLevel);
    renderDefaultIntervention(analysis);
  }

  function renderDefaultIntervention(analysis) {
    // Don't duplicate
    if (document.getElementById('nc-intervention-overlay')) return;

    var overlay = document.createElement('div');
    overlay.id = 'nc-intervention-overlay';
    overlay.innerHTML = [
      '<div style="position:fixed;bottom:24px;right:24px;z-index:999999;max-width:360px;',
      'background:linear-gradient(135deg,#0f0f1a 0%,#1a1a2e 100%);',
      'border:1px solid rgba(0,212,255,0.2);border-radius:16px;padding:24px;',
      'box-shadow:0 8px 32px rgba(0,0,0,0.5),0 0 40px rgba(0,212,255,0.1);',
      'font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#f0f0f8;',
      'animation:ncSlideIn .4s ease">',
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">',
      '<div style="display:flex;align-items:center;gap:8px">',
      '<div style="width:32px;height:32px;border-radius:8px;',
      'background:linear-gradient(135deg,#00d4ff,#7c3aed);display:flex;',
      'align-items:center;justify-content:center;font-size:16px">🧠</div>',
      '<span style="font-weight:700;font-size:14px">NeuroCart</span></div>',
      '<button onclick="this.closest(\'#nc-intervention-overlay\').remove()" ',
      'style="background:none;border:none;color:#888;cursor:pointer;font-size:18px;padding:4px">✕</button></div>',
      '<p style="font-size:13px;color:#aaa;margin:0 0 16px;line-height:1.5">',
      'You\'ve been browsing for a while. Need help deciding? Let us simplify your choices.</p>',
      '<button onclick="this.closest(\'#nc-intervention-overlay\').remove()" ',
      'style="width:100%;padding:10px;border:none;border-radius:8px;',
      'background:linear-gradient(135deg,#00d4ff,#7c3aed);color:#fff;',
      'font-weight:600;font-size:13px;cursor:pointer">Show Top 3 Picks ✨</button>',
      '</div>',
    ].join('');

    // Inject animation CSS
    if (!document.getElementById('nc-styles')) {
      var style = document.createElement('style');
      style.id = 'nc-styles';
      style.textContent = '@keyframes ncSlideIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}';
      document.head.appendChild(style);
    }

    document.body.appendChild(overlay);
    try { sessionStorage.setItem('nc_intervention_shown', Date.now().toString()); } catch (e) {}
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  var NeuroCart = {
    version: NC_VERSION,

    init: function (opts) {
      if (state.initialized) { log('Already initialized'); return; }
      if (!opts || !opts.siteKey) {
        console.error('[NeuroCart] siteKey is required');
        return;
      }

      config.siteKey = opts.siteKey;
      config.apiUrl = opts.apiUrl || config.apiUrl;
      config.debug = opts.debug || false;

      // Load remote config
      requestGet('/config/' + config.siteKey).then(function (res) {
        if (res && res.data) {
          var s = res.data.settings || {};
          config.batchInterval = s.batchInterval || config.batchInterval;
          config.maxBatchSize = s.maxBatchSize || config.maxBatchSize;
          config.enableScrollTracking = s.enableScrollTracking ?? true;
          config.enableHoverTracking = s.enableHoverTracking ?? true;
          config.enableCartTracking = s.enableCartTracking ?? true;
          config.enableFilterTracking = s.enableFilterTracking ?? true;
          state.interventionsConfig = res.data.interventions || [];
          config.interventionsEnabled = res.data.interventionsEnabled;
        }
      });

      // Restore or start session
      if (!restoreSession()) {
        startSession();
      } else {
        startBatchTimer();
      }

      // Load buffered events from previous failed flush
      var buffered = loadQueue();
      if (buffered.length > 0) {
        state.eventQueue = buffered.concat(state.eventQueue);
        try { localStorage.removeItem(NC_QUEUE_KEY); } catch (e) {}
      }

      setupAutoTracking();
      state.initialized = true;
      log('SDK initialized, v' + NC_VERSION);
    },

    trackPageView: function (url) {
      queueEvent('page_view', { url: url || window.location.href, title: document.title });
    },

    trackProductView: function (productId, metadata) {
      queueEvent('view', { productId: productId, ...(metadata || {}) });
    },

    trackFilterChange: function (filterName, value) {
      queueEvent('filter', { filterName: filterName, filterValue: value, action: 'apply' });
    },

    trackCartAction: function (action, productId, metadata) {
      queueEvent('cart', { action: action, productId: productId, ...(metadata || {}) });
    },

    trackCheckoutStart: function () {
      queueEvent('checkout_start', { url: window.location.href });
    },

    trackCheckoutExit: function () {
      queueEvent('checkout_exit', { url: window.location.href });
    },

    trackCustomEvent: function (name, data) {
      queueEvent('custom', { eventName: name, ...(data || {}) });
    },

    getFatigueState: function () {
      return {
        score: state.fatigueScore,
        level: state.fatigueLevel,
        sessionId: state.sessionId,
      };
    },

    renderIntervention: function (type) {
      renderDefaultIntervention({ uiAdaptations: {} });
    },

    getSessionId: function () {
      return state.sessionId;
    },

    flush: function () {
      flushEvents();
    },

    destroy: function () {
      if (state.batchTimer) clearInterval(state.batchTimer);
      flushEvents();
      state.initialized = false;
      state.sessionId = null;
      log('SDK destroyed');
    },
  };

  // ── Auto-Init from script tag ──────────────────────────────────────────────

  function autoInit() {
    var script = document.currentScript || document.querySelector('script[data-site-key]');
    if (script) {
      var siteKey = script.getAttribute('data-site-key');
      var apiUrl = script.getAttribute('data-api-url');
      var debug = script.getAttribute('data-debug') === 'true';

      if (siteKey) {
        NeuroCart.init({ siteKey: siteKey, apiUrl: apiUrl, debug: debug });
      }
    }
  }

  // Expose globally
  window.NeuroCart = NeuroCart;

  // Auto-init when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoInit);
  } else {
    autoInit();
  }

})(window, document);
