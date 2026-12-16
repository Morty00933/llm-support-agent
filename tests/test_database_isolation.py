"""Guard the CI database, even if a developer accidentally passes a dev URL."""

import pytest

from src.core.config import DatabaseConfig
from tests.conftest import isolated_database_url


@pytest.mark.parametrize(("env", "name"), [("prod", "ci_test"), ("test", "llm_agent")])
def test_reject_unsafe_database(env, name):
    with pytest.raises(RuntimeError, match="ENV=test"):
        isolated_database_url(env, DatabaseConfig(DB_NAME=name))


def test_keep_database_fields_separate():
    db = DatabaseConfig(
        DB_NAME="ci_test", DB_HOST="localhost", DB_PORT=5439,
        DB_USER="ci", DB_PASSWORD="example@/test",
    )
    url = isolated_database_url("test", db)
    assert (url.host, url.port, url.database) == ("localhost", 5439, "ci_test")
    assert url.username == db.user and url.password == db.password



@pytest.mark.parametrize("connected", [True, False, None])
def test_db_health_counts_one_terminal_state(monkeypatch, connected):
    from importlib import import_module
    from unittest.mock import Mock, call
    tasks = import_module("src.core.celery_app")

    async def probe():
        if connected is None:
            raise OSError("test database unavailable")
        return connected

    counter = Mock()
    monkeypatch.setattr("src.core.db.check_db_connection", probe)
    monkeypatch.setattr(tasks, "TASKS_TOTAL", counter)
    result = tasks.check_db_task.run()
    assert result["database"] == {True: "connected", False: "disconnected", None: "error"}[connected]
    assert counter.labels.call_args_list == [
        call("health.check_db", "started"),
        call("health.check_db", "succeeded" if connected else "failed"),
    ]
