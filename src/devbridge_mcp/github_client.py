"""Small GitHub REST client with bounded responses and explicit errors."""
import httpx

from .config import Settings


class GitHubAPIError(RuntimeError):
    """Safe, user-facing GitHub API error."""


class GitHubClient:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def _headers(self) -> dict[str, str]:
        headers = {
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "DevBridge-MCP/0.1.0",
        }
        if self.settings.github_token:
            headers["Authorization"] = f"Bearer {self.settings.github_token}"
        return headers

    async def get(self, path: str, params: dict | None = None):
        url = f"{self.settings.github_api_base}/{path.lstrip('/')}"
        try:
            async with httpx.AsyncClient(
                timeout=self.settings.http_timeout_seconds, follow_redirects=False
            ) as client:
                response = await client.get(url, headers=self._headers(), params=params)
        except httpx.TimeoutException as exc:
            raise GitHubAPIError("GitHub API request timed out. Try again.") from exc
        except httpx.HTTPError as exc:
            raise GitHubAPIError("Could not connect to GitHub API.") from exc

        if response.status_code == 404:
            raise GitHubAPIError("Resource not found or not accessible to this token.")
        if response.status_code == 401:
            raise GitHubAPIError("GitHub token is invalid or expired.")
        if response.status_code == 403:
            raise GitHubAPIError("GitHub denied the request. Check token permissions or rate limits.")
        if response.status_code >= 400:
            raise GitHubAPIError(f"GitHub API returned HTTP {response.status_code}.")
        try:
            return response.json()
        except ValueError as exc:
            raise GitHubAPIError("GitHub API returned an invalid response.") from exc
