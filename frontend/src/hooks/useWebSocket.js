import { useState, useEffect, useRef } from 'react';

export function useWebSocket(url) {
  const [payload, setPayload] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef(null);

  useEffect(() => {
    let reconnectTimeout = null;

    const connect = () => {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('[WS] Connected');
        setIsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          setPayload(data);
        } catch (error) {
          console.error('[WS] Parse error', error);
        }
      };

      ws.onclose = () => {
        console.log('[WS] Disconnected, reconnecting in 1s...');
        setIsConnected(false);
        // Attempt reconnect after 1 second
        reconnectTimeout = setTimeout(connect, 1000);
      };

      ws.onerror = (error) => {
        console.error('[WS] Error', error);
        ws.close();
      };
    };

    connect();

    return () => {
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      if (wsRef.current) {
        // Prevent reconnect loop on intentional unmount
        wsRef.current.onclose = null; 
        wsRef.current.close();
      }
    };
  }, [url]);

  return { payload, isConnected };
}
