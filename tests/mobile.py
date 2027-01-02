"""Exercise Tend through a browser's touch UI using a temporary, synthetic journal.

Optional development dependency: Python Playwright with Chromium or WebKit.
"""
import os
from datetime import datetime
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from xml.etree import ElementTree
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright


class App(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def run(browser, server):
    url = f"http://127.0.0.1:{server.server_port}/"
    context = browser.new_context(viewport={"width": 390, "height": 844},
                                  timezone_id="America/New_York", is_mobile=True,
                                  has_touch=True, reduced_motion="reduce")
    page = context.new_page()
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("dialog", lambda dialog: (errors.append(dialog.message), dialog.dismiss()))
    page.clock.set_fixed_time(datetime.fromisoformat("2027-05-02T08:00:00-04:00"))
    page.goto(url)
    page.wait_for_function("navigator.serviceWorker?.controller != null", timeout=10000)
    sheet = page.locator("dialog")
    main = page.locator("main")

    def tap(name, scope=page):
        scope.get_by_role("button", name=name, exact=True).tap()

    def close():
        tap("Close", sheet)

    def tab(name):
        tap(name, page.locator("nav"))

    def state():
        return page.evaluate("async()=>{await pending;return data}")

    day = "2027-05-02"
    yesterday = "2027-05-01"
    intention = "Go for a walk & watch the birds."
    tap("Write intention", main)
    sheet.locator("textarea").fill(intention)
    tap("Save reflection")
    tap("No alcohol", main)
    expect(main.locator(".intention")).to_contain_text(intention)
    tap("What helped today?")
    sheet.locator("#note").fill("A walk <before> dinner")
    sheet.locator("#keep").check()
    tap("Save note")
    tap("Steady me")
    tap("I want a drink")
    sheet.get_by_text("A note I kept", exact=True).tap()
    expect(sheet).to_contain_text("A walk <before> dinner")
    tap("Three breaths · 30 sec")
    tap("Finish early")
    tap("It passed without a drink · Log it")
    assert state()["days"][day]["passed"] == 1
    assert state()["days"][day]["drink"] == 0
    tap("Read your note")
    sheet.locator("#keep").uncheck()
    tap("Save note")
    tap("Steady me")
    tap("I want a drink")
    expect(sheet).not_to_contain_text("A walk <before> dinner")
    close()
    tab("Journal")
    tap("Write", main)
    tap("Evening gratitude", sheet)
    expect(sheet).to_contain_text(intention)
    sheet.locator("textarea").fill("Birdsong.")
    tap("Save reflection")
    tab("Today")
    tap("Edit", main.locator(".checkCard"))
    tap("I drank", sheet)
    tap("Undo check-in", sheet)
    tap("Done")
    assert "drink" not in state()["days"][day]
    assert state()["days"][day]["evening"] == ["Birdsong."]
    tap("I drank", main)
    tap("+ Feelings", main)
    sheet.locator(".chips label").first.tap()
    tap("Save", sheet)
    assert state()["days"][day]["tags"] == [0]
    print("Passed intention, evening, note visibility, cravings, undo and feelings")

    # Habits logged from a past date's sheet stay on that date and return to it.
    main.locator(".week button").nth(5).tap()
    tap("No alcohol", sheet)
    sheet.locator(".habit", has_text="Movement").tap()
    sheet.locator("select").select_option("1")
    sheet.locator("[name=minutes]").fill("25")
    tap("Save session")
    tap("Meat-free", sheet)
    expect(sheet.locator(".pair [aria-pressed=true]")).to_have_text("Meat-free")
    sheet.locator(".habit", has_text="Weight").tap()
    sheet.locator("[name=lb]").fill("170.5")
    tap("Save weight")
    expect(sheet).to_contain_text("1 session")
    expect(sheet).to_contain_text("Weighed in")
    expect(sheet).not_to_contain_text("170.5")
    close()
    assert "2027-05-02" not in state()["care"]
    tab("Journal")
    tap("Review this month", main)
    expect(sheet).to_contain_text("1 alcohol-free day across 2 check-ins")
    expect(sheet).to_contain_text("1 exercise session")
    expect(sheet).not_to_contain_text("170.5")
    sheet.locator("textarea").first.fill("An easy day")
    tap("Save reflection")
    assert state()["care"][yesterday]["sessions"] == [{"type": 1, "minutes": 25}]
    assert page.evaluate("clearDays(year)") == [yesterday]
    tab("Garden")
    expect(main).to_contain_text("170.5 lb average")
    tap("Customize")
    sheet.locator("[name=movement]").uncheck()
    tap("Save preferences")
    expect(main).not_to_contain_text("Movement")
    tab("Today")
    expect(main).not_to_contain_text("Movement")
    main.get_by_role("button", name="Ate meat", exact=True).tap()
    assert state()["care"][day]["meat"] == 1
    assert len(state()["care"][yesterday]["sessions"]) == 1
    print("Passed date continuity, garden isolation, monthly review and hidden habits")

    tab("Practice")
    tap("Bookmark reading", main)
    tap("Reflect on this", main)
    title = sheet.locator("h2").inner_text()
    tap("Sit with this for a minute")
    tap("Finish early")
    expect(sheet.locator("h2")).to_have_text(title)
    tap("Write a response")
    sheet.locator("textarea").fill("A thought worth revisiting.")
    tap("Save to journal")
    tap("Saved", main)
    tap(title, main)
    tap("Edit your response", sheet)
    expect(sheet.locator("textarea")).to_have_value("A thought worth revisiting.")
    close()
    tab("Garden")
    tap("Year", main)
    tap("Previous year")
    expect(main.locator(".period")).to_contain_text("2026")
    tap("Dec", main)
    tap("Next month")
    expect(main.locator(".period")).to_contain_text("January 2027")
    tab("Journal")
    tap("My why", main)
    tap("Write my reason")
    sheet.locator("#why").fill("A personal reason")
    sheet.locator("#plan").fill("Step outside for five minutes.")
    tap("Save my words")
    tap("Steady me")
    tap("I want a drink")
    expect(sheet).to_contain_text("Step outside for five minutes.")
    close()
    # Anxiety help rates before and after, and leaves the alcohol check-in alone.
    before = state()["days"]
    tap("Steady me")
    tap("Both")
    expect(sheet).to_contain_text("Step outside for five minutes.")
    tap("7", sheet)
    expect(sheet.locator(".ratings [aria-pressed=true]")).to_have_text("7")
    sheet.get_by_role("button", name="Breathe with me").tap()
    expect(sheet.locator("#step")).to_have_text("Breathe in")
    tap("Finish early")
    tap("4", sheet)
    expect(sheet.locator("h2")).to_have_text("7 → 4")
    tap("Try something else")
    expect(sheet.locator(".ratings [aria-pressed=true]")).to_have_text("4")
    sheet.get_by_role("button", name="What’s around you").tap()
    for _ in range(4):
        tap("Next", sheet)
    tap("Finish", sheet)
    tap("5", sheet)
    tap("Try something else")
    sheet.get_by_role("button", name="Still Life").tap()
    page.frame_locator("dialog iframe").get_by_role("button", name="Leave Still Life").tap()
    expect(sheet).to_contain_text("How strong is it now?")
    tap("Done", sheet)
    assert state()["steady"][day] == [{"kind": "exhale", "before": 7, "after": 4},
                                      {"kind": "senses", "before": 4, "after": 5}]
    assert state()["days"] == before
    tab("Garden")
    expect(main).to_contain_text("What steadies me")
    tab("Today")
    main.get_by_role("button", name="Feeling anxious?").tap()
    expect(sheet).to_contain_text("Let’s take this slowly.")
    expect(sheet.locator(".ratings [aria-pressed=true]")).to_have_count(0)
    expect(sheet).not_to_contain_text("Step outside for five minutes.")
    for width in [320, 390, 768]:
        page.set_viewport_size({"width": width, "height": 800})
        assert sheet.evaluate("e=>e.scrollWidth<=e.clientWidth"), width
    page.set_viewport_size({"width": 390, "height": 844})
    close()
    print("Passed anxiety help, ratings and return from Still Life")
    print("Passed bookmarks, practice return, journal responses, year boundary and plan")

    for width in [320, 390, 768, 1024, 1440]:
        page.set_viewport_size({"width": width, "height": 800})
        for name in ["Today", "Journal", "Garden", "Practice"]:
            tab(name)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (width, name)
    print("Passed navigation and horizontal overflow checks at five widths")
    # Free writing saves without a button, and exports as a Word document.
    tab("Today")
    main.get_by_role("button", name="Write in my journal").tap()
    sheet.locator("textarea").fill("A long <day> & a good one.\nSlept well.")
    close()
    assert state()["days"][day]["thoughts"][0]["words"].startswith("A long <day>")
    tab("Journal")
    expect(main).to_contain_text("A long <day> & a good one.")
    page.evaluate("navigator.canShare=()=>false")
    tap("Export my journal to Word", main)
    with page.expect_download() as download:
        tap("Save document", sheet)
    assert download.value.suggested_filename == "Tend journal 2027-05.docx"
    with ZipFile(download.value.path()) as doc:
        assert doc.testzip() is None
        for name in doc.namelist():
            ElementTree.fromstring(doc.read(name))
        words = doc.read("word/document.xml").decode()
    assert "A long &lt;day&gt; &amp; a good one." in words and "An easy day" in words
    assert "Meat" not in words and "I drank" not in words
    close()
    print("Passed free writing and Word export")
    tab("Today")
    tap("Settings")
    tap("Set a passphrase")
    sheet.locator("#pw").fill("synthetic passphrase")
    sheet.locator("#again").fill("synthetic passphrase")
    tap("Enable encryption")
    expect(sheet.get_by_role("button", name="Lock now")).to_be_visible()
    close()
    # Locking mid-sentence keeps what was typed.
    main.get_by_role("button", name="Write in my journal").tap()
    sheet.locator("textarea").fill("Interrupted")
    page.evaluate("lock()")
    tap("I feel anxious", main)
    sheet.get_by_role("button", name="Breathe with me").tap()
    expect(sheet.locator("#step")).to_have_text("Breathe in")
    tap("Finish early")
    tap("Done", sheet)
    tap("Steady me")
    tap("I want a drink")
    expect(sheet).not_to_contain_text("Step outside")
    expect(sheet).not_to_contain_text(intention)
    close()
    # Stop the origin itself. WebKit can intercept a forced offline mode before the worker runs.
    server.shutdown()
    server.server_close()
    page.reload()
    main.locator("#pw").fill("synthetic passphrase")
    tap("Unlock")
    expect(main.locator(".intention")).to_contain_text(intention)
    assert state()["days"][day]["thoughts"][1]["words"] == "Interrupted"
    assert state()["days"][yesterday]["drink"] == 0
    assert state()["reviews"]["2027-05"][0] == "An easy day"
    assert not errors, errors
    context.close()
    print("Passed locked help, encrypted offline reload and unlock")


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    handler = partial(App, directory=str(root))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as p:
        Thread(target=server.serve_forever, daemon=True).start()
        engine = os.getenv("BROWSER", "chromium")
        browser = getattr(p, engine).launch(executable_path=os.getenv("BROWSER_PATH"))
        try:
            run(browser, server)
        finally:
            browser.close()
            server.shutdown()
