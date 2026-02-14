"use client";

import { useMemo } from "react";
import { useWebSocket } from "@/hooks/use-websocket";
import { MessageStream } from "@/components/message-stream";
import { ChatInput } from "@/components/chat-input";
import { UsageBar } from "@/components/usage-bar";
import type { UsageEvent } from "@/lib/types";

export default function Home() {
  const { events, status, isProcessing, sendMessage } = useWebSocket();

  const usageEvents = useMemo(
    () => events.filter((e): e is UsageEvent => e.type === "usage"),
    [events]
  );

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-border/40">
        <div className="flex items-baseline gap-3">
          <h1 className="text-sm font-semibold tracking-tight text-foreground">
            Lexi
          </h1>
          <span
            className={`text-[10px] font-mono tracking-wide uppercase ${
              status === "connected"
                ? "text-emerald-500"
                : status === "connecting"
                ? "text-amber-500"
                : "text-muted-foreground/40"
            }`}
          >
            {status}
          </span>
        </div>
        <UsageBar events={usageEvents} />
      </header>

      {/* Message stream */}
      <MessageStream events={events} isProcessing={isProcessing} />

      {/* Input */}
      <ChatInput
        onSend={sendMessage}
        disabled={status !== "connected"}
        isProcessing={isProcessing}
      />
    </div>
  );
}
