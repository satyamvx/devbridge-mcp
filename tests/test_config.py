import pytest

from devbridge_mcp.config import _bounded_int, _positive_float


def test_positive_float_accepts_valid_value(monkeypatch):
    monkeypatch.setenv("TEST_TIMEOUT", "2.5")
    assert _positive_float("TEST_TIMEOUT", 10) == 2.5


def test_positive_float_rejects_zero(monkeypatch):
    monkeypatch.setenv("TEST_TIMEOUT", "0")
    with pytest.raises(ValueError):
        _positive_float("TEST_TIMEOUT", 10)


def test_bounded_int_rejects_out_of_range(monkeypatch):
    monkeypatch.setenv("TEST_LIMIT", "99")
    with pytest.raises(ValueError):
        _bounded_int("TEST_LIMIT", 10, 1, 30)
