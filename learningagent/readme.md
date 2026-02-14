# L7 Agent

A multi-agent system built with the Claude Agent SDK that includes documentation research, repository analysis, and web research capabilities.

## Setup

1. Install dependencies:
   ```bash
   uv sync
   ```

2. Create a `.env` file in the project root:
   ```bash
   ANTHROPIC_API_KEY=your_anthropic_api_key
   ```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `ANTHROPIC_API_KEY` | Your Anthropic API key for Claude access |

### Getting an Anthropic API Key

1. Go to the <a href="https://console.anthropic.com/" target="_blank">Anthropic Console</a>
2. Sign up or log in to your account
3. Navigate to **API Keys** in the settings
4. Click **Create Key** and copy the generated key

## Filesystem MCP for Resource Logging

The agent now uses the filesystem MCP server to read/write resources to `assets/resource.md`.

- Server: `npx -y @modelcontextprotocol/server-filesystem assets`
- Allowed tools (whitelisted in the agent): `mcp__filesystem__writeFile`, `mcp__filesystem__readFile`, `mcp__filesystem__listDirectory`
- Resource file: `assets/resource.md`
- Entry format: `- [Title](url) — short note | tags: tag1, tag2`
- Guidance: keep entries concise and avoid duplicates; check existing entries first.

## Running the Agent

```bash
uv run python agent.py
```

Once running, type your messages and press Enter. Type `exit` to quit.