"""Environment-backed configuration."""
from dataclasses import dataclass
import os

from dotenv import load_dotenv

load_dotenv()


def _positive_float(name: str, default: float) -> float:
    try:
        value = float(os.getenv(name, str(default)))
    except ValueError as exc:
        raise ValueError(f"{name} must be a number") from exc
    if value <= 0:
        raise ValueError(f"{name} must be greater than zero")
    return value


def _bounded_int(name: str, default: int, minimum: int, maximum: int) -> int:
    try:
        value = int(os.getenv(name, str(default)))
    except ValueError as exc:
        raise ValueError(f"{name} must be an integer") from exc
    if not minimum <= value <= maximum:
        raise ValueError(f"{name} must be between {minimum} and {maximum}")
    return value


@dataclass(frozen=True)
class Settings:
    github_token: str | None
    github_api_base: str
    http_timeout_seconds: float
    max_results: int


def load_settings() -> Settings:
    api_base = os.getenv("GITHUB_API_BASE", "https://api.github.com").rstrip("/")
    if not api_base.startswith("https://"):
        raise ValueError("GITHUB_API_BASE must use HTTPS")
    token = os.getenv("GITHUB_TOKEN", "").strip() or None
    return Settings(
        github_token=token,
        github_api_base=api_base,
        http_timeout_seconds=_positive_float("HTTP_TIMEOUT_SECONDS", 10.0),
        max_results=_bounded_int("MAX_RESULTS", 10, 1, 30),
    )
