"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { ResultEvent } from "@/lib/types";

interface SessionSummaryProps {
  event: ResultEvent;
}

export function SessionSummary({ event }: SessionSummaryProps) {
  const durationSec = (event.duration_ms / 1000).toFixed(1);
  const apiSec = (event.duration_api_ms / 1000).toFixed(1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, type: "spring", stiffness: 200, damping: 20 }}
      className="py-4 px-1"
    >
      <Card className="border-border/40 bg-muted/30 backdrop-blur-sm">
        <CardContent className="pt-4 pb-4 px-5">
          <p className="text-xs font-medium tracking-wide uppercase text-muted-foreground mb-3">
            Session Complete
          </p>

          <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Turns</span>
              <span className="font-mono font-medium text-foreground">{event.turns}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Duration</span>
              <span className="font-mono font-medium text-foreground">{durationSec}s</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">API time</span>
              <span className="font-mono font-medium text-foreground">{apiSec}s</span>
            </div>
            {event.total_cost_usd !== null && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cost</span>
                <span className="font-mono font-semibold text-foreground">
                  ${event.total_cost_usd.toFixed(4)}
                </span>
              </div>
            )}
          </div>

          {event.usage && (
            <>
              <Separator className="my-3 opacity-40" />
              <div className="flex gap-5 text-[11px] font-mono text-muted-foreground">
                <span>in: {event.usage.input_tokens.toLocaleString()}</span>
                <span>out: {event.usage.output_tokens.toLocaleString()}</span>
                <span>cached: {event.usage.cache_read.toLocaleString()}</span>
              </div>
            </>
          )}

          {event.is_error && (
            <p className="mt-2 text-xs text-destructive font-medium">
              Session ended with an error
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
