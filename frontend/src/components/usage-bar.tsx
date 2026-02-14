"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { UsageEvent } from "@/lib/types";

interface UsageBarProps {
  events: UsageEvent[];
}

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const duration = 400;
    const start = display;
    const diff = value - start;
    if (diff === 0) return;

    const startTime = performance.now();
    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + diff * eased));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <span>{display.toLocaleString()}</span>;
}

export function UsageBar({ events }: UsageBarProps) {
  const totals = events.reduce(
    (acc, e) => ({
      input: acc.input + e.input_tokens,
      output: acc.output + e.output_tokens,
      cacheRead: acc.cacheRead + e.cache_read,
      cacheCreate: acc.cacheCreate + e.cache_creation,
    }),
    { input: 0, output: 0, cacheRead: 0, cacheCreate: 0 }
  );

  if (totals.input === 0 && totals.output === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex items-center gap-5 px-4 py-2 text-[11px] font-mono text-muted-foreground/70"
    >
      <div className="flex items-baseline gap-1">
        <span className="text-muted-foreground/40">in</span>
        <span className="text-foreground/60 font-medium">
          <AnimatedNumber value={totals.input} />
        </span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-muted-foreground/40">out</span>
        <span className="text-foreground/60 font-medium">
          <AnimatedNumber value={totals.output} />
        </span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-muted-foreground/40">cached</span>
        <span className="text-foreground/60 font-medium">
          <AnimatedNumber value={totals.cacheRead} />
        </span>
      </div>
    </motion.div>
  );
}
