"""Read-only MCP tools for developer workflows."""
from urllib.parse import quote

from mcp.server.fastmcp import FastMCP
from pydantic import Field

from .config import load_settings
from .github_client import GitHubAPIError, GitHubClient

settings = load_settings()
github = GitHubClient(settings)
mcp = FastMCP("DevBridge MCP")


def _safe_path(path: str) -> str:
    if path.startswith("/") or "\\" in path or any(part == ".." for part in path.split("/")):
        raise ValueError("path must be repository-relative and must not contain '..'")
    return path.strip("/")


def _error_message(exc: Exception) -> str:
    if isinstance(exc, (GitHubAPIError, ValueError)):
        return str(exc)
    return "Unexpected error while contacting GitHub."


@mcp.tool()
async def get_repository(
    owner: str = Field(min_length=1, max_length=100, pattern=r"^[A-Za-z0-9_.-]+$"),
    repo: str = Field(min_length=1, max_length=100, pattern=r"^[A-Za-z0-9_.-]+$"),
) -> dict:
    """Get repository metadata: description, default branch, stars, and URL."""
    try:
        data = await github.get(f"repos/{quote(owner, safe='')}/{quote(repo, safe='')}")
        return {
            "name": data.get("full_name"),
            "description": data.get("description"),
            "default_branch": data.get("default_branch"),
            "stars": data.get("stargazers_count"),
            "open_issues": data.get("open_issues_count"),
            "language": data.get("language"),
            "url": data.get("html_url"),
            "archived": data.get("archived"),
        }
    except Exception as exc:
        return {"error": _error_message(exc)}


@mcp.tool()
async def list_repository_files(
    owner: str = Field(min_length=1, max_length=100, pattern=r"^[A-Za-z0-9_.-]+$"),
    repo: str = Field(min_length=1, max_length=100, pattern=r"^[A-Za-z0-9_.-]+$"),
    path: str = Field(default="", max_length=500),
) -> dict:
    """List files and directories at a repository-relative path; output is capped."""
    try:
        safe_path = _safe_path(path)
        suffix = f"/{quote(safe_path, safe='/')}" if safe_path else ""
        data = await github.get(
            f"repos/{quote(owner, safe='')}/{quote(repo, safe='')}/contents{suffix}"
        )
        if isinstance(data, dict):
            data = [data]
        items = [
            {"name": x.get("name"), "path": x.get("path"), "type": x.get("type"),
             "size": x.get("size"), "url": x.get("html_url")}
            for x in data[: settings.max_results]
        ]
        return {"path": safe_path, "items": items, "truncated": len(data) > len(items)}
    except Exception as exc:
        return {"error": _error_message(exc)}


@mcp.tool()
async def search_repository_code(
    owner: str = Field(min_length=1, max_length=100),
    repo: str = Field(min_length=1, max_length=100),
    query: str = Field(min_length=1, max_length=200),
) -> dict:
    """Search code in a repository using GitHub Code Search."""
    try:
        qualified_query = f"repo:{owner}/{repo} {query.strip()}"
        data = await github.get(
            "search/code", {"q": qualified_query, "per_page": settings.max_results}
        )
        items = [
            {"name": x.get("name"), "path": x.get("path"), "url": x.get("html_url"),
             "repository": x.get("repository", {}).get("full_name")}
            for x in data.get("items", [])
        ]
        return {"total_count": data.get("total_count", 0), "items": items}
    except Exception as exc:
        return {"error": _error_message(exc)}


@mcp.tool()
async def list_repository_issues(
    owner: str = Field(min_length=1, max_length=100),
    repo: str = Field(min_length=1, max_length=100),
    state: str = Field(default="open", pattern=r"^(open|closed|all)$"),
) -> dict:
    """List repository issues, excluding pull requests."""
    try:
        data = await github.get(
            f"repos/{quote(owner, safe='')}/{quote(repo, safe='')}/issues",
            {"state": state, "per_page": settings.max_results, "sort": "updated",
             "direction": "desc"},
        )
        items = [
            {"number": x.get("number"), "title": x.get("title"), "state": x.get("state"),
             "url": x.get("html_url"), "created_at": x.get("created_at"),
             "updated_at": x.get("updated_at"),
             "labels": [label.get("name") for label in x.get("labels", [])]}
            for x in data if "pull_request" not in x
        ]
        return {"state": state, "items": items[: settings.max_results]}
    except Exception as exc:
        return {"error": _error_message(exc)}
