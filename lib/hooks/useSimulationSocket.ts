'use client';

import { useEffect, useRef, useState } from 'react';
import { apiClient } from '@/lib/api/client';
import { useGraphStore } from '@/lib/store/useGraphStore';

export function useSimulationSocket() {
  const store = useGraphStore();
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [latestMessage, setLatestMessage] = useState('Starting connection...');
  const [connectionAttempts, setConnectionAttempts] = useState(0);

  const MAX_RECONNECT_ATTEMPTS = 10;
  const INITIAL_RECONNECT_DELAY = 1000;
  const MAX_RECONNECT_DELAY = 30000;
  const PING_INTERVAL = 30000; // Send ping every 30 seconds

  const scheduleReconnect = (attempt: number) => {
    if (attempt >= MAX_RECONNECT_ATTEMPTS) {
      setLatestMessage('Backend unavailable. Please start the backend server.');
      setConnectionAttempts(attempt);
      return;
    }

    const delay = Math.min(
      INITIAL_RECONNECT_DELAY * Math.pow(2, attempt),
      MAX_RECONNECT_DELAY
    );

    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    setLatestMessage(`Reconnecting... (attempt ${attempt + 1}/${MAX_RECONNECT_ATTEMPTS})`);
    setConnectionAttempts(attempt);
    
    console.log(`Reconnecting in ${delay}ms (attempt ${attempt + 1}/${MAX_RECONNECT_ATTEMPTS})`);
    reconnectTimeoutRef.current = setTimeout(() => {
      connectWebSocket();
    }, delay);
  };

  const connectWebSocket = () => {
    if (typeof window === 'undefined') return;

    const ws = apiClient.connectWebSocket(
      (data) => {
        if (data.type === 'simulation_update') {
          const events = data.data.events || [];
          events.forEach((event: any) => {
            store.addSimulationEvent({
              type: event.type,
              nodeId: event.nodeId,
              message: event.message,
              timestamp: event.timestamp,
              severity: event.severity,
              waitTime: event.waitTime,
              resourceBlocked: event.resourceBlocked,
              relatedNodes: event.relatedNodes,
            });
          });

          const processedMessages = data.data.processedMessages || [];
          processedMessages.forEach((msg: any) => {
            store.addMessage({
              id: msg.id,
              sourceNodeId: msg.sourceNodeId,
              targetNodeId: msg.targetNodeId,
              payload: msg.payload || {},
              timestamp: msg.timestamp,
              priority: msg.priority,
            });
          });

          setLatestMessage(
            `t=${data.data.currentTime}ms • ${events.length} event${events.length === 1 ? '' : 's'}`
          );
        }

        if (data.type === 'message_sent') {
          setLatestMessage('Message sent through backend.');
        }

        if (data.type === 'message_scheduled') {
          setLatestMessage('Message scheduled successfully.');
        }
      },
      (error) => {
        console.error('WebSocket error', error);
        setIsConnected(false);
        setLatestMessage('Connection interrupted, reconnecting...');
        scheduleReconnect(reconnectAttemptsRef.current);
      },
      () => {
        setIsConnected(false);
        setLatestMessage('Connection closed, attempting to reconnect...');
        scheduleReconnect(reconnectAttemptsRef.current);
      }
    );

    ws.onopen = () => {
      setIsConnected(true);
      setLatestMessage('Connected to simulation backend');
      setConnectionAttempts(0);
      reconnectAttemptsRef.current = 0;
      
      // Start ping interval to keep connection alive
      if (pingIntervalRef.current) {
        clearInterval(pingIntervalRef.current);
      }
      pingIntervalRef.current = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          try {
            ws.send(JSON.stringify({ type: 'ping' }));
          } catch (error) {
            console.error('Failed to send ping:', error);
          }
        }
      }, PING_INTERVAL);
    };

    ws.onerror = () => {
      setIsConnected(false);
      reconnectAttemptsRef.current += 1;
      scheduleReconnect(reconnectAttemptsRef.current);
    };

    wsRef.current = ws;
  };

  useEffect(() => {
    connectWebSocket();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (pingIntervalRef.current) {
        clearInterval(pingIntervalRef.current);
      }
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }
      wsRef.current = null;
      setIsConnected(false);
    };
  }, []); // Remove store dependency to prevent reconnections

  return {
    socket: wsRef.current,
    isConnected,
    latestMessage,
    connectionAttempts,
  };
}
