"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { FileCreatedEvent } from "@/lib/types";

interface FileCardProps {
  event: FileCreatedEvent;
}

function getLanguage(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() || "";
  const map: Record<string, string> = {
    py: "python",
    ts: "typescript",
    tsx: "tsx",
    js: "javascript",
    jsx: "jsx",
    md: "markdown",
    json: "json",
    yaml: "yaml",
    yml: "yaml",
    css: "css",
    html: "html",
    sh: "bash",
    bash: "bash",
    txt: "text",
  };
  return map[ext] || "text";
}

function getFileName(path: string): string {
  return path.split("/").pop() || path;
}

export function FileCard({ event }: FileCardProps) {
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);
  const language = getLanguage(event.path);
  const fileName = getFileName(event.path);

  const handleDownload = () => {
    const blob = new Blob([event.content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(event.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="py-3 px-1"
    >
      <Card className="border-border/60 bg-card/50 backdrop-blur-sm overflow-hidden">
        <CardHeader className="pb-2 pt-3 px-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-mono font-semibold text-foreground">
                {fileName}
              </p>
              <p className="text-[10px] text-muted-foreground/60 font-mono mt-0.5">
                {event.path}
              </p>
            </div>
            <div className="flex gap-1.5">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-[11px] px-2.5 font-medium"
                onClick={() => setShowCode(!showCode)}
              >
                {showCode ? "Hide" : "View"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-[11px] px-2.5 font-medium"
                onClick={handleCopy}
              >
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="h-7 text-[11px] px-2.5 font-medium"
                onClick={handleDownload}
              >
                Download
              </Button>
            </div>
          </div>
        </CardHeader>

        <AnimatePresence>
          {showCode && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <CardContent className="px-0 pb-0 pt-0">
                <div className="max-h-[400px] overflow-auto">
                  <SyntaxHighlighter
                    language={language}
                    style={oneDark}
                    customStyle={{
                      margin: 0,
                      borderRadius: 0,
                      fontSize: "12px",
                      lineHeight: "1.5",
                    }}
                    showLineNumbers
                  >
                    {event.content}
                  </SyntaxHighlighter>
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  );
}
