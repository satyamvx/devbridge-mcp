import pytest

from devbridge_mcp.server import _safe_path


def test_safe_path_empty():
    assert _safe_path("") == ""


def test_safe_path_nested():
    assert _safe_path("src/devbridge_mcp/") == "src/devbridge_mcp"


@pytest.mark.parametrize("path", ["../secret", "src/../secret", "/etc/passwd", r"src\\secret"])
def test_rejects_unsafe_paths(path):
    with pytest.raises(ValueError):
        _safe_path(path)
