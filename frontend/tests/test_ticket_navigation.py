"""Regression test for the production bundle. Every network request is intercepted."""

from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import Page, Route, expect

DIST = Path(__file__).resolve().parents[1] / "dist"


def test_ticket_navigation_keeps_drafts_and_late_replies_separate(page: Page):
    pending: list[Route] = []
    errors = []
    page.on("pageerror", errors.append)

    def serve(route: Route):
        url = urlsplit(route.request.url)
        path = url.path
        if url.hostname != "support.test":
            return route.abort()
        if path.startswith("/assets/") and path == "/assets/" + Path(path).name:
            return route.fulfill(path=DIST / "assets" / Path(path).name)
        if path in {"/tickets/1", "/tickets/2"}:
            return route.fulfill(path=DIST / "index.html")
        if path == "/v1/auth/me":
            return route.fulfill(json={"id": 7, "role": "agent", "email": "agent@example.test"})
        if path == "/v1/agent/respond/1":
            pending.append(route)
            return
        if path in {"/v1/tickets/1", "/v1/tickets/2"}:
            ticket = int(path[-1])
            return route.fulfill(json={
                "id": ticket, "title": f"Case {ticket}", "status": "open",
                "priority": "medium", "created_at": "2026-01-01T00:00:00Z",
            })
        if path in {"/v1/tickets/1/messages", "/v1/tickets/2/messages"}:
            return route.fulfill(json=[{
                "id": 1, "role": "user", "content": f"History for {path.split('/')[3]}",
                "created_at": "2026-01-01T01:00:00Z",
            }])
        return route.fulfill(status=404)

    page.route("**/*", serve)
    page.add_init_script("localStorage.setItem('access_token', 'test-only')")
    page.goto("https://support.test/tickets/1")
    draft = page.get_by_role("textbox")
    draft.fill("First draft")
    with page.expect_request("**/v1/agent/respond/1"):
        page.get_by_role("button", name="AI Respond").click()
    expect(draft).to_be_disabled()

    # Same React Router instance. A full reload would trivially discard all state.
    page.evaluate("""() => {
        history.pushState({idx: 1}, '', '/tickets/2')
        window.dispatchEvent(new PopStateEvent('popstate', {state: history.state}))
    }""")
    expect(page.get_by_text("History for 2")).to_be_visible()
    expect(draft).to_be_enabled()
    expect(draft).to_have_value("")
    draft.fill("Second draft")
    assert len(pending) == 1
    with page.expect_response("**/v1/tickets/1/messages") as old_history:
        pending[0].fulfill(json={"model": "old-model", "context_used": []})
    old_history.value.finished()
    page.evaluate("() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))")
    expect(page.get_by_text("History for 2")).to_be_visible()
    expect(page.get_by_text("History for 1")).to_have_count(0)
    expect(page.get_by_text("AI Response Info")).to_have_count(0)
    expect(draft).to_have_value("Second draft")
    assert not errors
