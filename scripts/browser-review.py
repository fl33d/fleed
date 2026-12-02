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
    assert response and response.status == 200, "Fleed site did not return HTTP 200"
    expect(page.locator("#hero-title")).to_have_text("Projects.")
    expect(page.locator(".project-row")).to_have_count(3)

    # All genuine captures load without horizontal overflow at the target widths.
    for width in (390, 768, 1024, 1440):
        page.set_viewport_size({"width": width, "height": 1000})
        page.goto(BASE, wait_until="networkidle")
        expect(page.locator(".project-row")).to_have_count(3)
        expect(page.locator(".project-visual img").first).to_be_visible()
        metrics = page.evaluate("""() => ({
          body: document.body.scrollWidth,
          document: document.documentElement.scrollWidth,
          viewport: document.documentElement.clientWidth
        })""")
        assert metrics["body"] <= width + 1 and metrics["document"] <= width + 1, (
            f"Horizontal overflow at {width}px: {metrics}"
        )
        page.screenshot(path=str(OUT / f"home-{width}.png"), full_page=True)

    page.set_viewport_size({"width": 1440, "height": 1000})
    page.goto(BASE, wait_until="networkidle")

    # Project names, statuses, captures and real destinations.
    expect(page.locator("#project-folio h3")).to_have_text("Fleedfolio")
    expect(page.locator("#project-folio .project-action--primary")).to_have_attribute(
        "href", "https://folio.fleed.app"
    )
    expect(page.locator("#project-studeed .project-action--primary")).to_have_attribute(
        "href", "https://study.fleed.app"
    )
    expect(page.locator("#project-code .project-state")).to_have_text("IN DEVELOPMENT")
    expect(page.locator("#project-code .project-actions a")).to_have_attribute(
        "href", "https://github.com/fl33d/fleedai"
    )
    assert "ai.fleed.app" not in page.content(), "A retired public hostname must not appear"
    expect(page.locator("#project-code img")).to_have_attribute(
        "src", "/previews/gallery/code-workspace.webp"
    )

    # Clicking a real project image opens a navigable screenshot viewer.
    page.locator('[data-preview="folio"]').click()
    expect(page.locator("#preview-dialog")).to_be_visible()
    expect(page.locator("#preview-title")).to_have_text("Fleedfolio")
    page.locator("#preview-next").click()
    expect(page.locator("#preview-title")).to_have_text("StudeeD")
    page.keyboard.press("ArrowRight")
    expect(page.locator("#preview-title")).to_have_text("Code")
    expect(page.locator("#preview-link")).to_have_attribute(
        "href", "https://github.com/fl33d/fleedai"
    )
    page.keyboard.press("Escape")
    expect(page.locator("#preview-dialog")).not_to_be_visible()

    # Search works from the header and keyboard, and returns a project by technology.
    page.keyboard.press("Control+k")
    expect(page.locator("#search-dialog")).to_be_visible()
    page.locator("#search-input").fill("LangGraph")
    expect(page.locator("[data-search-id]")).to_have_count(1)
    expect(page.locator("[data-search-id]")).to_contain_text("Code")
    page.keyboard.press("Escape")
    expect(page.locator("#search-dialog")).not_to_be_visible()

    page.keyboard.press("/")
    expect(page.locator("#search-dialog")).to_be_visible()
    page.locator("#search-input").fill("e")
    expect(page.locator("[data-search-id]")).to_have_count(3)
    page.keyboard.press("ArrowDown")
    page.keyboard.press("Enter")
    expect(page.locator("#search-dialog")).not_to_be_visible()
    expect(page.locator("#project-studeed .project-visual")).to_be_focused()

    # Main navigation reaches the technology index.
    page.locator('.nav-link[href="#technology"]').click()
    assert page.url.endswith("#technology"), f"Technology navigation failed: {page.url}"
    expect(page.locator("#technology")).to_be_visible()

    # Mobile page keeps its navigation, project actions and screenshots usable.
    page.set_viewport_size({"width": 390, "height": 844})
    page.goto(BASE, wait_until="networkidle")
    expect(page.locator(".nav-link[href='#projects']")).to_be_visible()
    expect(page.locator("#project-folio .project-action--primary")).to_be_visible()
    page.screenshot(path=str(OUT / "mobile-390.png"), full_page=True)

    assert not errors, "Browser JavaScript errors: " + " | ".join(errors)
    (OUT / "results.txt").write_text(
        "PASS: editorial project index, genuine previews, factual links, responsive layouts, "
        "screenshot viewer, keyboard search and technology navigation.\n"
    )
    browser.close()
