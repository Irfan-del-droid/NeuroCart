import { useState, useEffect, useCallback } from 'react';
import { storesAPI } from '../services/saasApi';

export function useStores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await storesAPI.getAll();
      setStores(data.data || []);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load stores');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  return { stores, loading, error, refetch: fetchStores };
}
