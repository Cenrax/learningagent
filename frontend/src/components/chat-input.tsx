"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  isProcessing?: boolean;
}

export function ChatInput({ onSend, disabled, isProcessing }: ChatInputProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isProcessing) {
      inputRef.current?.focus();
    }
  }, [isProcessing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue("");
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="flex gap-2 p-4 border-t border-border/40 bg-background/80 backdrop-blur-md"
    >
      <Input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={isProcessing ? "Agent is working..." : "Ask something..."}
        disabled={disabled || isProcessing}
        className="flex-1 h-10 text-sm bg-muted/30 border-border/40 focus-visible:ring-1 focus-visible:ring-ring/30"
        autoComplete="off"
      />
      <Button
        type="submit"
        disabled={disabled || isProcessing || !value.trim()}
        variant="default"
        size="default"
        className="h-10 px-5 text-sm font-medium"
      >
        {isProcessing ? "Working" : "Send"}
      </Button>
    </motion.form>
  );
}
