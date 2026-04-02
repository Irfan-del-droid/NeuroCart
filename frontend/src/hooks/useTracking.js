import { useRef, useEffect, useCallback, useState } from 'react';
import { trackingAPI, fatigueAPI } from '../services/api';

const DEMO_TENANT_ID = 'tenant_demo_001';
const BATCH_INTERVAL = 3000; // Send batch every 3s
const FATIGUE_POLL_INTERVAL = 8000; // Poll fatigue every 8s

export const useTracking = ({ tenantId = DEMO_TENANT_ID, onFatigueUpdate } = {}) => {
  const sessionIdRef = useRef(null);
  const eventQueueRef = useRef([]);
  const batchTimerRef = useRef(null);
  const pollTimerRef = useRef(null);
  const lastScrollPosRef = useRef(0);
  const lastScrollTimeRef = useRef(Date.now());
  const scrollDirectionRef = useRef('down');

  const [sessionId, setSessionId] = useState(null);
  const [fatigueData, setFatigueData] = useState({
    fatigueScore: 0,
    fatigueLevel: 'none',
    cognitiveLoadScore: 0,
    decisionConfidence: 100,
    uiAdaptations: {},
  });

  // ── Start session ────────────────────────────────────────────────────────
  const startSession = useCallback(async () => {
    try {
      const { data } = await trackingAPI.startSession(tenantId);
      sessionIdRef.current = data.sessionId;
      setSessionId(data.sessionId);
      startBatchSender();
      startFatiguePoll();
      return data.sessionId;
    } catch (err) {
      console.warn('NeuroCart: Failed to start session', err.message);
    }
  }, [tenantId]);

  // ── Queue an event ───────────────────────────────────────────────────────
  const queueEvent = useCallback((type, data = {}) => {
    eventQueueRef.current.push({ type, data, timestamp: Date.now() });
  }, []);

  // ── Flush event batch to server ──────────────────────────────────────────
  const flushBatch = useCallback(async () => {
    if (!sessionIdRef.current || eventQueueRef.current.length === 0) return;
    const events = [...eventQueueRef.current];
    eventQueueRef.current = [];

    try {
      const { data } = await trackingAPI.batchEvents(sessionIdRef.current, tenantId, events);
      if (data.analysis) {
        setFatigueData(data.analysis);
        onFatigueUpdate?.(data.analysis);
      }
    } catch { /* silent fail — tracking shouldn't break the UI */ }
  }, [tenantId, onFatigueUpdate]);

  const startBatchSender = useCallback(() => {
    batchTimerRef.current = setInterval(flushBatch, BATCH_INTERVAL);
  }, [flushBatch]);

  // ── Poll fatigue score independently ─────────────────────────────────────
  const startFatiguePoll = useCallback(() => {
    pollTimerRef.current = setInterval(async () => {
      if (!sessionIdRef.current) return;
      try {
        const { data } = await fatigueAPI.getScore(sessionIdRef.current, tenantId);
        if (data.data) {
          const analysis = {
            fatigueScore: data.data.fatigueScore,
            fatigueLevel: data.data.fatigueLevel,
            cognitiveLoadScore: data.data.cognitiveLoadScore,
            decisionConfidence: data.data.decisionConfidence,
            uiAdaptations: data.data.uiAdaptations,
          };
          setFatigueData(analysis);
          onFatigueUpdate?.(analysis);
        }
      } catch { /* silent */ }
    }, FATIGUE_POLL_INTERVAL);
  }, [tenantId, onFatigueUpdate]);

  // ── Scroll tracker ───────────────────────────────────────────────────────
  useEffect(() => {
    const handleScroll = () => {
      const now = Date.now();
      const currentPos = window.scrollY;
      const delta = currentPos - lastScrollPosRef.current;
      const timeDelta = Math.max(1, now - lastScrollTimeRef.current);
      const speed = Math.abs(delta) / timeDelta * 1000; // px/s
      const direction = delta >= 0 ? 'down' : 'up';

      lastScrollPosRef.current = currentPos;
      lastScrollTimeRef.current = now;
      scrollDirectionRef.current = direction;

      const position = Math.min(100, Math.round(
        (currentPos / (document.documentElement.scrollHeight - window.innerHeight)) * 100
      ));

      queueEvent('scroll', { speed: Math.round(speed), direction, position });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [queueEvent]);

  // ── Cleanup ──────────────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      clearInterval(batchTimerRef.current);
      clearInterval(pollTimerRef.current);
      flushBatch(); // Final flush
    };
  }, [flushBatch]);

  // ── Public tracking methods ──────────────────────────────────────────────
  const trackProductView = useCallback((productId, duration = 0) => {
    queueEvent('view', { productId, duration });
  }, [queueEvent]);

  const trackHover = useCallback((productId, duration) => {
    queueEvent('hover', { productId, duration });
  }, [queueEvent]);

  const trackFilter = useCallback((filterName, filterValue, action = 'apply') => {
    queueEvent('filter', { filterName, filterValue, action });
  }, [queueEvent]);

  const trackCartAction = useCallback((productId, action) => {
    queueEvent('cart', { productId, action }); // action: 'add' | 'remove'
  }, [queueEvent]);

  const trackSearch = useCallback((query) => {
    queueEvent('search', { searchQuery: query });
  }, [queueEvent]);

  const trackPurchase = useCallback((productId) => {
    queueEvent('purchase', { productId });
    if (sessionIdRef.current) {
      trackingAPI.endSession(sessionIdRef.current, tenantId, true, productId);
    }
  }, [queueEvent, tenantId]);

  return {
    sessionId,
    fatigueData,
    startSession,
    trackProductView,
    trackHover,
    trackFilter,
    trackCartAction,
    trackSearch,
    trackPurchase,
    flushBatch,
  };
};
