import { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

export function useSocket(workspaceId, storeId) {
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!workspaceId) return;

    const socketUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
    const socket = io(`${socketUrl}/dashboard`, {
      query: { workspaceId, storeId },
      withCredentials: true,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    // Real-time toast notifications for important events
    socket.on('session:start', () => {
      // toast('New user session started', { icon: '🟢', style: { fontSize: '0.8rem' }});
    });

    socket.on('intervention:fired', (data) => {
      toast(`Intervention triggered: ${data.ruleName}`, { icon: '⚡' });
    });

    socket.on('store:event_received', () => {
      // Optional: Flash a small indicator
    });

    return () => {
      socket.disconnect();
    };
  }, [workspaceId, storeId]);

  return { socket: socketRef.current, connected };
}
