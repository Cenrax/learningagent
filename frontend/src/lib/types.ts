export type WSEvent =
  | ConnectedEvent
  | TextEvent
  | ToolUseEvent
  | SubagentSpawnEvent
  | UsageEvent
  | ResultEvent
  | FileCreatedEvent
  | ErrorEvent;

export interface ConnectedEvent {
  type: "connected";
}

export interface TextEvent {
  type: "text";
  agent: string;
  content: string;
}

export interface ToolUseEvent {
  type: "tool_use";
  agent: string;
  tool: string;
  input: Record<string, string>;
}

export interface SubagentSpawnEvent {
  type: "subagent_spawn";
  agent: string;
  subagent: string;
  description: string;
}

export interface UsageEvent {
  type: "usage";
  input_tokens: number;
  output_tokens: number;
  cache_read: number;
  cache_creation: number;
}

export interface ResultEvent {
  type: "result";
  turns: number;
  duration_ms: number;
  duration_api_ms: number;
  total_cost_usd: number | null;
  is_error: boolean;
  usage?: {
    input_tokens: number;
    output_tokens: number;
    cache_read: number;
    cache_creation: number;
  };
}

export interface FileCreatedEvent {
  type: "file_created";
  agent: string;
  path: string;
  content: string;
}

export interface ErrorEvent {
  type: "error";
  message: string;
}

export type ConnectionStatus = "connecting" | "connected" | "disconnected";
