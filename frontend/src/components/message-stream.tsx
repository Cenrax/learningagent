"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TextMessage } from "@/components/text-message";
import { ToolActivity } from "@/components/tool-activity";
import { SubagentSpawn } from "@/components/subagent-spawn";
import { FileCard } from "@/components/file-card";
import { SessionSummary } from "@/components/session-summary";
import type { WSEvent } from "@/lib/types";

interface MessageStreamProps {
  events: WSEvent[];
  isProcessing: boolean;
}

export function MessageStream({ events, isProcessing }: MessageStreamProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [events.length]);

  return (
    <ScrollArea className="flex-1 px-4">
      <div className="max-w-3xl mx-auto py-6">
        {events.length === 0 && !isProcessing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col items-center justify-center h-[60vh] text-center"
          >
            <p className="text-2xl font-semibold tracking-tight text-foreground/80 mb-2">
              Lexi
            </p>
            <p className="text-sm text-muted-foreground max-w-md">
              Your research companion. Ask me to learn any tool, framework, or concept.
              I&apos;ll dispatch specialized agents to find docs, analyze repos, and gather community content.
            </p>
          </motion.div>
        )}

        <AnimatePresence mode="popLayout">
          {events.map((event, i) => {
            const key = `${event.type}-${i}`;

            switch (event.type) {
              case "text":
                return <TextMessage key={key} event={event} />;
              case "tool_use":
                return <ToolActivity key={key} event={event} />;
              case "subagent_spawn":
                return <SubagentSpawn key={key} event={event} />;
              case "file_created":
                return <FileCard key={key} event={event} />;
              case "result":
                return <SessionSummary key={key} event={event} />;
              case "error":
                return (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="py-3 px-1"
                  >
                    <p className="text-sm text-destructive font-medium">
                      {event.message}
                    </p>
                  </motion.div>
                );
              case "usage":
                return null;
              default:
                return null;
            }
          })}
        </AnimatePresence>

        {isProcessing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-4 px-1 flex items-center gap-1.5"
          >
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{
                  duration: 1.2,
                  repeat: Infinity,
                  delay: i * 0.2,
                  ease: "easeInOut",
                }}
              />
            ))}
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  );
}
