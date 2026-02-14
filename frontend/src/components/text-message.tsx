"use client";

import { motion } from "framer-motion";
import { Streamdown } from "streamdown";
import { code } from "@streamdown/code";
import type { TextEvent } from "@/lib/types";

interface TextMessageProps {
  event: TextEvent;
}

export function TextMessage({ event }: TextMessageProps) {
  const isMain = event.agent === "main";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="py-4 px-1"
    >
      <div className="flex items-baseline gap-2 mb-1.5">
        <span className="text-xs font-medium tracking-wide uppercase text-muted-foreground">
          {isMain ? "Lexi" : event.agent}
        </span>
      </div>
      <div className="text-sm leading-relaxed text-foreground">
        <Streamdown plugins={{ code }}>
          {event.content}
        </Streamdown>
      </div>
    </motion.div>
  );
}
