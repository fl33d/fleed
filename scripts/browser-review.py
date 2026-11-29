from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os

BASE = os.environ.get("FLEED_URL", "http://127.0.0.1:8765")
OUT = Path("visual-review")
OUT.mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 1000}, device_scale_factor=1)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))

    response = page.goto(BASE, wait_until="networkidle")
    assert response and response.status == 200, "Fleed project index did not return HTTP 200"

    # Actual layout and assets at all target breakpoints.
    for width in (390, 768, 1024, 1440):
        page.set_viewport_size({"width": width, "height": 1000})
        page.goto(BASE, wait_until="networkidle")
        expect(page.locator(".feature-visual img")).to_be_visible()
        metrics = page.evaluate("""() => ({
          viewport: document.documentElement.clientWidth,
          body: document.body.scrollWidth,
          doc: document.documentElement.scrollWidth
        })""")
        assert metrics["body"] <= width + 1 and metrics["doc"] <= width + 1, f"Horizontal overflow at {width}px: {metrics}"
        page.screenshot(path=str(OUT / f"home-{width}.png"), full_page=True)

    page.set_viewport_size({"width": 1440, "height": 1000})
    page.goto(BASE, wait_until="networkidle")

    # The selected-project state, content and links must all remain in sync.
    for project, title, href in [
        ("folio", "Fleedfolio", "https://folio.fleed.app"),
        ("studeed", "Studeed", "https://study.fleed.app"),
        ("fleedai", "FleedAI", "https://ai.fleed.app"),
    ]:
        tab = page.locator(f'.project-tab[data-project="{project}"]')
        tab.click()
        expect(tab).to_have_attribute("aria-pressed", "true")
        expect(page.locator("#feature-title")).to_have_text(title)
        expect(page.locator("#feature-open-link")).to_have_attribute("href", href)
        page.screenshot(path=str(OUT / f"project-{project}.png"), full_page=True)

    # The project viewer uses the genuine capture and supports next/previous/Escape.
    page.locator("#feature-open").click()
    expect(page.locator("#preview-viewer")).to_be_visible()
    expect(page.locator("#viewer-title")).to_have_text("FleedAI")
    page.locator("#viewer-prev").click()
    expect(page.locator("#viewer-title")).to_have_text("Studeed")
    page.locator("#viewer-next").click()
    expect(page.locator("#viewer-title")).to_have_text("FleedAI")
    page.screenshot(path=str(OUT / "viewer.png"), full_page=True)
    page.keyboard.press("Escape")
    expect(page.locator("#preview-viewer")).not_to_be_visible()

    # Search is keyboard-openable and changes the selected project.
    page.keyboard.press("Control+k")
    expect(page.locator("#search-dialog")).to_be_visible()
    page.locator("#search-input").fill("Studeed")
    page.locator('.search-item[data-search-project="studeed"]').click()
    expect(page.locator("#feature-title")).to_have_text("Studeed")
    expect(page.locator("#search-dialog")).not_to_be_visible()
    page.screenshot(path=str(OUT / "search-selected.png"), full_page=True)

    # Mobile navigation remains accessible and interactive.
    page.set_viewport_size({"width": 390, "height": 844})
    page.goto(BASE, wait_until="networkidle")
    menu = page.locator("#mobile-menu")
    expect(menu).to_be_visible()
    menu.click()
    expect(menu).to_have_attribute("aria-expanded", "true")
    page.screenshot(path=str(OUT / "mobile-menu-390.png"), full_page=True)
    menu.click()
    expect(menu).to_have_attribute("aria-expanded", "false")

    # FleedAI must remain labelled private in public UI.
    page.locator('.project-tab[data-project="fleedai"]').click()
    expect(page.locator(".local-mark")).to_be_visible()
    expect(page.locator("#feature-description")).to_contain_text("Cloudflare Access")

    assert not errors, "Browser JavaScript errors: " + " | ".join(errors)
    (OUT / "results.txt").write_text("PASS: responsive layouts, project state, viewer navigation, search, mobile navigation, private FleedAI labelling.\n")
    browser.close()
