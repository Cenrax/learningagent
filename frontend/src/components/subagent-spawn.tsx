"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import type { SubagentSpawnEvent } from "@/lib/types";

interface SubagentSpawnProps {
  event: SubagentSpawnEvent;
}

export function SubagentSpawn({ event }: SubagentSpawnProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, type: "spring", stiffness: 300, damping: 24 }}
      className="py-2 px-1 flex items-center gap-3"
    >
      <Badge
        variant="secondary"
        className="text-[11px] font-mono tracking-wide px-2.5 py-0.5"
      >
        {event.subagent}
      </Badge>
      {event.description && (
        <span className="text-xs text-muted-foreground truncate">
          {event.description}
        </span>
      )}
    </motion.div>
  );
}
