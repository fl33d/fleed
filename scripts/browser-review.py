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

    expect(page.locator(".project-card")).to_have_count(3)
    expect(page.locator("#work-title")).to_contain_text("Current projects")
    for width in (390, 768, 1024, 1440):
        page.set_viewport_size({"width": width, "height": 1000})
        page.goto(BASE, wait_until="networkidle")
        expect(page.locator(".project-card")).to_have_count(3)
        expect(page.locator(".project-image img").first).to_be_visible()
        metrics = page.evaluate("""() => ({body:document.body.scrollWidth,document:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth})""")
        assert metrics["body"] <= width + 1 and metrics["document"] <= width + 1, f"Horizontal overflow at {width}px: {metrics}"
        page.screenshot(path=str(OUT / f"home-{width}.png"), full_page=True)

    page.set_viewport_size({"width": 1440, "height": 1000})
    page.goto(BASE, wait_until="networkidle")
    expect(page.locator('[data-project="folio"] h3')).to_have_text("Fleedfolio")
    expect(page.locator('[data-project="studeed"] .round-link')).to_have_attribute("href", "https://study.fleed.app")
    expect(page.locator('[data-project="code"] .status')).to_have_text("IN DEVELOPMENT")
    expect(page.locator('[data-project="code"] a[href="https://github.com/fl33d/fleedai"]')).to_be_visible()
    assert "ai.fleed.app" not in page.content()

    page.locator('[data-preview="folio"]').click()
    expect(page.locator("#preview-dialog")).to_be_visible()
    expect(page.locator("#preview-name")).to_have_text("Fleedfolio")
    expect(page.locator("#preview-link")).to_have_attribute("href", "https://folio.fleed.app")
    page.keyboard.press("Escape")
    expect(page.locator("#preview-dialog")).not_to_be_visible()

    page.keyboard.press("Control+k")
    expect(page.locator("#search-dialog")).to_be_visible()
    page.locator("#search-input").fill("LangGraph")
    expect(page.locator("[data-id]")).to_have_count(1)
    expect(page.locator("[data-id]")).to_contain_text("Code")
    page.keyboard.press("Escape")
    expect(page.locator("#search-dialog")).not_to_be_visible()

    page.locator('[data-filter="live"]').click()
    expect(page.locator('[data-project="folio"]')).to_be_visible()
    expect(page.locator('[data-project="studeed"]')).to_be_visible()
    expect(page.locator('[data-project="code"]')).to_be_hidden()
    page.locator('[data-filter="all"]').click()
    expect(page.locator(".project-card:visible")).to_have_count(3)

    page.locator('.nav-link[href="#stack"]').click()
    assert page.url.endswith("#stack"), f"Stack navigation failed: {page.url}"
    expect(page.locator("#stack")).to_be_visible()

    page.set_viewport_size({"width": 390, "height": 844})
    page.goto(BASE, wait_until="networkidle")
    expect(page.locator('.nav-link[href="#work"]')).to_be_visible()
    expect(page.locator('[data-project="folio"] .round-link')).to_be_visible()
    page.screenshot(path=str(OUT / "mobile-390.png"), full_page=True)

    assert not errors, "Browser JavaScript errors: " + " | ".join(errors)
    (OUT / "results.txt").write_text("PASS: new Fleed identity, factual project links, responsive layouts, image viewer, keyboard search, status filters and stack navigation.\n")
    browser.close()
