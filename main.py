"""Vercel ASGI entrypoint for the remote MCP endpoint."""
from fastapi import FastAPI
from devbridge_mcp.server import mcp

mcp_app = mcp.http_app(path="/mcp", stateless_http=True, json_response=True)
app = FastAPI(lifespan=mcp_app.lifespan)
app.mount("/api", mcp_app)


@app.get("/")
async def health():
    return {
        "service": "DevBridge MCP",
        "status": "ok",
        "mcp_endpoint": "/api/mcp",
    }
