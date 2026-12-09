import { useEffect, useRef, useState, useCallback } from 'react';
import { apiClient } from '../api/client';

interface UseWebSocketOptions {
  url: string;
  onMessage?: (data: unknown) => void;
  onError?: (error: Event) => void;
  onClose?: (event: CloseEvent) => void;
  reconnectAttempts?: number;
  reconnectInterval?: number;
}

export function useWebSocket({
  url,
  onMessage,
  onError,
  onClose,
  reconnectAttempts = 3,
  reconnectInterval = 3000,
}: UseWebSocketOptions) {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<unknown>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectCountRef = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const callbacks = useRef({ onMessage, onError, onClose });
  useEffect(() => {
    callbacks.current = { onMessage, onError, onClose };
  }, [onMessage, onError, onClose]);

  const connect = useCallback(() => {
    if (wsRef.current) return;
    if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
    const token = apiClient.getAccessToken();
    if (!token) {
      console.error('No access token available for WebSocket');
      return;
    }

    const wsUrl = `${url}?token=${token}`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      setIsConnected(true);
      reconnectCountRef.current = 0;
      console.log('WebSocket connected');
    };

    ws.onmessage = (event) => {
      let data: unknown;
      try {
        data = JSON.parse(event.data);
      } catch {
        callbacks.current.onError?.(new Event('invalid-message'));
        return;
      }
      setLastMessage(data);
      callbacks.current.onMessage?.(data);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      callbacks.current.onError?.(error);
    };

    ws.onclose = (event) => {
      setIsConnected(false);
      wsRef.current = null;

      // Attempt reconnection
      if (reconnectCountRef.current < reconnectAttempts) {
        reconnectCountRef.current += 1;
        console.log(
          `Reconnecting... Attempt ${reconnectCountRef.current}/${reconnectAttempts}`
        );
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, reconnectInterval);
      }
      callbacks.current.onClose?.(event);
    };

    wsRef.current = ws;
  }, [url, reconnectAttempts, reconnectInterval]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    reconnectCountRef.current = 0;
    const ws = wsRef.current;
    if (ws) {
      ws.onopen = ws.onclose = ws.onmessage = ws.onerror = null;
      ws.close();
    }
    wsRef.current = null;
    setIsConnected(false);
  }, []);

  const sendMessage = useCallback((data: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
    } else {
      console.error('WebSocket is not connected');
    }
  }, []);

  useEffect(() => {
    connect();
    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    isConnected,
    lastMessage,
    sendMessage,
    disconnect,
    reconnect: connect,
  };
}
