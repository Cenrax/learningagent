"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ToolUseEvent } from "@/lib/types";

interface ToolActivityProps {
  event: ToolUseEvent;
}

export function ToolActivity({ event }: ToolActivityProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="py-2 px-1"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-baseline gap-2 text-left w-full group cursor-pointer"
      >
        <span className="text-xs font-medium text-muted-foreground/60 tracking-wide uppercase shrink-0">
          {event.agent}
        </span>
        <span className="text-xs font-mono font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
          {event.tool}
        </span>
        <span className="text-[10px] text-muted-foreground/40 ml-auto">
          {expanded ? "collapse" : "expand"}
        </span>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="mt-2 p-3 rounded-md bg-muted/50 border border-border/50">
              {Object.entries(event.input).map(([key, value]) => (
                <div key={key} className="mb-1 last:mb-0">
                  <span className="text-[11px] font-mono text-muted-foreground">
                    {key}:
                  </span>
                  <span className="text-[11px] font-mono text-foreground/80 ml-1.5 break-all">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
