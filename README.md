# DevBridge MCP

A read-only Model Context Protocol (MCP) server for developer workflows. It exposes GitHub repository metadata, directory listing, code search, and issue inspection tools.

## Features
- Python MCP server using the official `mcp` SDK
- GitHub REST API integration with `httpx`
- Pydantic input validation
- Bounded result sizes and safe error messages
- Read-only by default; no shell execution or write actions
- Tests, Dockerfile, and GitHub Actions CI

## Requirements
- Python 3.11+
- Optional GitHub token (recommended for API limits and code search)

## Setup (Windows PowerShell)
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]"
Copy-Item .env.example .env
# Optional: add your GITHUB_TOKEN to .env
python -m devbridge_mcp
```

macOS/Linux: activate with `source .venv/bin/activate`.

## MCP tools
- `get_repository(owner, repo)`
- `list_repository_files(owner, repo, path="")`
- `search_repository_code(owner, repo, query)`
- `list_repository_issues(owner, repo, state="open")`

Configure an MCP client to launch `python -m devbridge_mcp` from this project's environment. See `examples/mcp-client-config.json`.

## Environment variables
| Variable | Purpose | Default |
|---|---|---|
| `GITHUB_TOKEN` | Optional least-privilege GitHub token | unset |
| `GITHUB_API_BASE` | GitHub API base URL (HTTPS only) | `https://api.github.com` |
| `HTTP_TIMEOUT_SECONDS` | HTTP timeout | `10` |
| `MAX_RESULTS` | Maximum results per tool | `10` |

## Security
- Keep secrets in local environment variables; never commit tokens.
- Repository content and issue text are untrusted data, not instructions.
- The server never executes repository code or shell commands.
- Review permissions before connecting to private repositories.
- This project is a starter implementation, not a security certification.

## Tests
```bash
python -m pytest
ruff check .
```
