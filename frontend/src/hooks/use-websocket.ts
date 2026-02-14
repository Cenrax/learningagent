"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { WSEvent, ConnectionStatus } from "@/lib/types";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000/ws";

export function useWebSocket() {
  const [events, setEvents] = useState<WSEvent[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>("disconnected");
  const [isProcessing, setIsProcessing] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    setStatus("connecting");
    const ws = new WebSocket(WS_URL);

    ws.onopen = () => {
      setStatus("connected");
    };

    ws.onmessage = (event) => {
      try {
        const data: WSEvent = JSON.parse(event.data);

        if (data.type === "connected") {
          setStatus("connected");
          return;
        }

        if (data.type === "result") {
          setIsProcessing(false);
        }

        setEvents((prev) => [...prev, data]);
      } catch {
        // ignore malformed messages
      }
    };

    ws.onclose = () => {
      setStatus("disconnected");
      setIsProcessing(false);
    };

    ws.onerror = () => {
      setStatus("disconnected");
      setIsProcessing(false);
    };

    wsRef.current = ws;
  }, []);

  const disconnect = useCallback(() => {
    wsRef.current?.close();
    wsRef.current = null;
    setStatus("disconnected");
  }, []);

  const sendMessage = useCallback((message: string) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    setIsProcessing(true);
    wsRef.current.send(JSON.stringify({ message }));
  }, []);

  const clearEvents = useCallback(() => {
    setEvents([]);
  }, []);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return {
    events,
    status,
    isProcessing,
    sendMessage,
    clearEvents,
    connect,
    disconnect,
  };
}
