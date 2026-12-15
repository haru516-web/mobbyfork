"""Offline browser smoke test. Requires Python Playwright and its Chromium or Chrome.

Run python scripts/test-quiz-stage.py from the checkout. No HTTP server or API keys needed.
"""
from pathlib import Path
from urllib.parse import unquote, urlsplit

from playwright.sync_api import sync_playwright

DOCS = Path(__file__).resolve().parents[1] / "docs"
ORIGIN = "https://www.mobby.online"
NEXT = "#btnNext, [data-love-page-next]"
PREVIOUS = "#btnPrev, [data-love-page-prev]"
CARDS = ".qCard, .love-question"


def offline(route):
    request = route.request
    url = urlsplit(request.url)
    path = (DOCS / unquote(url.path).lstrip("/")).resolve()
    if (request.method != "GET" or not request.url.startswith(ORIGIN + "/")
            or not path.is_relative_to(DOCS) or url.path.startswith("/api/") or not path.is_file()):
        return route.abort()
    mime = {".js": "text/javascript", ".css": "text/css", ".html": "text/html; charset=utf-8"}
    route.fulfill(path=path, content_type=mime.get(path.suffix))


def progress(page):
    return int(page.locator(".mq-track").get_attribute("aria-valuenow"))


def run(browser, name, gender=None):
    page = browser.new_page(viewport={"width": 360, "height": 740}, is_mobile=True,
                            has_touch=True, reduced_motion="reduce", service_workers="block")
    page.set_default_timeout(6000)
    page.route("**/*", offline)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    try:
        page.goto(f"{ORIGIN}/{name}/index.html?quality=2d", wait_until="domcontentloaded")
        page.wait_for_selector(".mq-intro canvas")
        page.locator("#btnStart, [data-love-diagnosis-start]").first.tap()
        if gender:
            page.locator("#btn" + gender).tap()
        page.wait_for_selector('.mq-quiz .mq-play[data-engine="canvas"] canvas')
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert progress(page) == 0
        if name == "16renai":
            assert page.locator(NEXT).is_disabled()
        else:
            page.locator(NEXT).tap()
            assert page.locator(".mq-missing").count() == 1
        card = page.locator(CARDS).first
        options = card.locator(".likert-btn, .love-answer-option")
        options.first.tap()
        options.last.tap()
        assert progress(page) == 1
        assert card.locator(".selected, .is-selected").count() == 1
        page.locator(".mq-toggle").tap()
        for n in range(8):
            assert page.locator(".mq-stage.mq-mini").count() == 1
            assert page.locator(CARDS).count() == 5
            # Let the real input handlers save and score each choice.
            page.locator(CARDS).evaluate_all("""(cards, n) => cards.forEach((card, i) => {
                const buttons = card.querySelectorAll('.likert-btn, [data-love-answer]');
                if (buttons.length !== 7) throw Error('Expected a 7-point scale');
                buttons[(n * 5 + i) % 7].click();
            })""", n)
            assert progress(page) == (n + 1) * 5
            assert page.locator(".mq-done").count() == 5
            if n == 7:
                break
            page.locator(NEXT).tap()
            if n == 0:
                page.reload(wait_until="domcontentloaded")
                page.wait_for_selector(".mq-stage.mq-mini")
                assert progress(page) == 5 and page.locator(".mq-done").count() == 0
                page.locator(PREVIOUS).tap()
                assert page.locator(".mq-done").count() == 5
                page.locator(NEXT).tap()
        page.locator(".mq-toggle").tap()
        page.wait_for_selector(".mq-finale canvas")
        page.locator(NEXT).tap()
        page.wait_for_selector("#regName, #loveGateName")
        assert not page.locator(".mq-stage, body[data-mq]").count()
        assert not errors, errors
        print("PASS", name, gender or "")
    finally:
        page.close()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        chromium = playwright.chromium
        channel = None if Path(chromium.executable_path).exists() else "chrome"
        browser = chromium.launch(channel=channel)
        try:
            run(browser, "16school", "Male")
            run(browser, "16school", "Female")
            for diagnosis in ("16love", "16renai", "16night"):
                run(browser, diagnosis)
        finally:
            browser.close()
