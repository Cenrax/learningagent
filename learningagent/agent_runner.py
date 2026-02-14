import asyncio
from dotenv import load_dotenv
from claude_agent_sdk import (
    AgentDefinition, ClaudeSDKClient, ClaudeAgentOptions, AssistantMessage, ResultMessage,
)
from claude_agent_sdk.types import TextBlock, ToolUseBlock

load_dotenv()

PROMPTS_DIR = "prompts"

# Track subagent names by their tool_use_id (per-session)
class SessionState:
    def __init__(self):
        self.subagent_registry = {}
        self.processed_message_ids = set()


def load_prompt(filename: str) -> str:
    """Load a prompt from the prompts directory."""
    prompt_path = f"{PROMPTS_DIR}/{filename}"
    with open(prompt_path, "r") as f:
        return f.read().strip()


def build_options():
    """Build ClaudeAgentOptions with all agents and MCP config."""
    main_agent_prompt = load_prompt("main_agent.md")
    docs_researcher_prompt = load_prompt("docs_researcher.md")
    repo_analyzer_prompt = load_prompt("repo_analyzer.md")
    web_researcher_prompt = load_prompt("web_researcher.md")

    agents = {
        "docs_researcher": AgentDefinition(
            description="Finds and extracts information from official documentation sources.",
            prompt=docs_researcher_prompt,
            tools=["WebSearch", "WebFetch"],
            model="haiku"
        ),
        "repo_analyzer": AgentDefinition(
            description="Analyzes code repositories for structure, examples, and implementation details.",
            prompt=repo_analyzer_prompt,
            tools=["WebSearch", "Bash"],
            model="haiku"
        ),
        "web_researcher": AgentDefinition(
            description="Finds articles, videos, and community content.",
            prompt=web_researcher_prompt,
            tools=["WebSearch", "WebFetch"],
            model="haiku"
        ),
    }

    options = ClaudeAgentOptions(
        system_prompt=main_agent_prompt,
        setting_sources=["user", "project"],
        mcp_servers={
            "filesystem": {
                "command": "npx",
                "args": ["-y", "@modelcontextprotocol/server-filesystem", "assets"],
            }
        },
        allowed_tools=[
            "Skill",
            "Task",
            "Write",
            "Bash",
            "WebSearch",
            "WebFetch",
            "mcp__filesystem__writeFile",
            "mcp__filesystem__readFile",
            "mcp__filesystem__listDirectory",
        ],
        model="haiku",
        agents=agents
    )
    return options


def message_to_events(message, state: SessionState):
    """Convert an SDK message into a list of JSON-serializable event dicts."""
    events = []

    if isinstance(message, AssistantMessage):
        # Determine source agent
        parent_id = getattr(message, 'parent_tool_use_id', None)
        if parent_id:
            agent_name = state.subagent_registry.get(parent_id, 'unknown')
        else:
            agent_name = 'main'

        for block in message.content:
            if isinstance(block, ToolUseBlock):
                if block.name == 'Task':
                    subagent_type = block.input.get('subagent_type', 'unknown')
                    description = block.input.get('description', '')
                    tool_id = getattr(block, 'id', None)
                    if tool_id:
                        state.subagent_registry[tool_id] = subagent_type
                    events.append({
                        "type": "subagent_spawn",
                        "agent": agent_name,
                        "subagent": subagent_type,
                        "description": description,
                    })
                elif block.name == 'Write':
                    file_path = block.input.get('file_path', '')
                    content = block.input.get('content', '')
                    events.append({
                        "type": "file_created",
                        "agent": agent_name,
                        "path": file_path,
                        "content": content,
                    })
                else:
                    tool_input = {}
                    for key, value in block.input.items():
                        val_str = str(value)
                        if len(val_str) > 200:
                            val_str = val_str[:200] + "..."
                        tool_input[key] = val_str
                    events.append({
                        "type": "tool_use",
                        "agent": agent_name,
                        "tool": block.name,
                        "input": tool_input,
                    })

            elif isinstance(block, TextBlock):
                events.append({
                    "type": "text",
                    "agent": agent_name,
                    "content": block.text,
                })

        # Usage (deduplicated by message ID)
        msg_id = getattr(message, 'id', None)
        usage = getattr(message, 'usage', None)
        if msg_id and usage and msg_id not in state.processed_message_ids:
            state.processed_message_ids.add(msg_id)
            events.append({
                "type": "usage",
                "input_tokens": usage.get('input_tokens', 0),
                "output_tokens": usage.get('output_tokens', 0),
                "cache_read": usage.get('cache_read_input_tokens', 0),
                "cache_creation": usage.get('cache_creation_input_tokens', 0),
            })

    elif isinstance(message, ResultMessage):
        result_event = {
            "type": "result",
            "turns": message.num_turns,
            "duration_ms": message.duration_ms,
            "duration_api_ms": message.duration_api_ms,
            "total_cost_usd": message.total_cost_usd,
            "is_error": message.is_error,
        }
        if message.usage:
            result_event["usage"] = {
                "input_tokens": message.usage.get('input_tokens', 0),
                "output_tokens": message.usage.get('output_tokens', 0),
                "cache_read": message.usage.get('cache_read_input_tokens', 0),
                "cache_creation": message.usage.get('cache_creation_input_tokens', 0),
            }
        events.append(result_event)

    return events


async def run_agent_query(client, user_input: str, state: SessionState):
    """Run a single query and yield JSON events as they arrive."""
    await client.query(user_input)
    async for message in client.receive_response():
        for event in message_to_events(message, state):
            yield event
