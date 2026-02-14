# Learning Agent — Full-Stack Build Progress

## Architecture

- **Backend**: Python (FastAPI + WebSocket) on Railway
- **Frontend**: Next.js + shadcn/ui + Tailwind + Framer Motion on Vercel
- **Communication**: WebSocket for real-time agent event streaming
- **File Storage**: Railway bucket for generated output files

## WebSocket Event Protocol

| type | fields | description |
|------|--------|-------------|
| `text` | agent, content | Text output from main/subagent |
| `tool_use` | agent, tool, input | Tool activity |
| `subagent_spawn` | agent, subagent, description | Subagent launched |
| `usage` | input_tokens, output_tokens, cache_read, cache_creation | Per-step usage |
| `result` | turns, duration_ms, total_cost_usd, usage | Session summary |
| `file_created` | path, download_url, content | Generated file available |
| `error` | message | Error occurred |

## Phases & Status

### Phase 1: Backend
- [x] `agent_runner.py` — refactored agent logic (async generator yielding JSON events, no stdin)
- [x] `server.py` — FastAPI app with WS `/ws` endpoint + REST `GET /files/{path}` + `/health`
- [x] `requirements.txt` — added fastapi, uvicorn, websockets
- [ ] Local WS test (pending — needs `python server.py` + frontend running together)

### Phase 2: Frontend
- [x] Scaffold Next.js app with shadcn/ui, Tailwind, Framer Motion
- [x] Components: chat-input, message-stream, text-message, tool-activity, subagent-spawn, file-card, usage-bar, session-summary
- [x] `useWebSocket` hook
- [x] Types (`lib/types.ts`)
- [x] Main page wired up (`page.tsx`)
- [x] Build verified — `npm run build` passes clean
- [ ] Local end-to-end test (pending — needs backend running)
- [ ] Professional theme (dark mode toggle — currently uses system preference)

### Phase 3: Deploy
- [ ] Railway: backend deploy + bucket config
- [ ] Vercel: frontend deploy + env vars (`NEXT_PUBLIC_WS_URL`)

## File Structure

```
lpclaude/
├── learningagent/          # backend
│   ├── server.py           # FastAPI + WS
│   ├── agent_runner.py     # refactored agent (async generator)
│   ├── agent.py            # original CLI version (kept)
│   ├── utils.py            # shared utilities
│   ├── prompts/
│   └── requirements.txt
│
├── frontend/               # Next.js app
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── chat-input.tsx
│   │   ├── message-stream.tsx
│   │   ├── text-message.tsx
│   │   ├── tool-activity.tsx
│   │   ├── file-card.tsx
│   │   ├── usage-bar.tsx
│   │   └── session-summary.tsx
│   ├── hooks/
│   │   └── use-websocket.ts
│   ├── lib/
│   │   └── types.ts
│   └── package.json
│
├── progress.md             # this file
└── .gitignore
```

## Notes

- Existing `agent.py` CLI kept intact — `agent_runner.py` is the WS-compatible refactor
- No icons anywhere in frontend — text labels only
- Micro-animations via Framer Motion (fade, slide, spring, count-up)
- Generated code files displayed with syntax highlighting + download button
