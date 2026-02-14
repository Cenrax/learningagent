import json
import asyncio
import os
from pathlib import Path
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse

from claude_agent_sdk import ClaudeSDKClient
from agent_runner import build_options, run_agent_query, SessionState

load_dotenv()

# Directory where agent writes generated files
OUTPUT_DIR = Path("learning-output")


@asynccontextmanager
async def lifespan(app: FastAPI):
    OUTPUT_DIR.mkdir(exist_ok=True)
    yield


app = FastAPI(title="Learning Agent API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    await ws.accept()
    options = build_options()
    state = SessionState()

    try:
        async with ClaudeSDKClient(options=options) as client:
            # Send ready signal
            await ws.send_json({"type": "connected"})

            while True:
                # Wait for user message
                data = await ws.receive_text()
                try:
                    payload = json.loads(data)
                    user_input = payload.get("message", "")
                except (json.JSONDecodeError, AttributeError):
                    user_input = data

                if not user_input:
                    await ws.send_json({"type": "error", "message": "Empty message"})
                    continue

                # Stream agent events
                try:
                    async for event in run_agent_query(client, user_input, state):
                        await ws.send_json(event)
                except Exception as e:
                    await ws.send_json({"type": "error", "message": str(e)})

    except WebSocketDisconnect:
        pass
    except Exception as e:
        try:
            await ws.send_json({"type": "error", "message": str(e)})
        except Exception:
            pass


@app.get("/files")
async def list_files():
    """List all generated output files."""
    if not OUTPUT_DIR.exists():
        return JSONResponse(content={"files": []})

    files = []
    for path in OUTPUT_DIR.rglob("*"):
        if path.is_file():
            rel = path.relative_to(OUTPUT_DIR)
            files.append({
                "path": str(rel),
                "size": path.stat().st_size,
            })
    return JSONResponse(content={"files": files})


@app.get("/files/{file_path:path}")
async def download_file(file_path: str):
    """Download a generated file."""
    full_path = OUTPUT_DIR / file_path
    if not full_path.exists() or not full_path.is_file():
        return JSONResponse(status_code=404, content={"error": "File not found"})
    return FileResponse(full_path, filename=full_path.name)


@app.get("/health")
async def health():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=8000, reload=True)
