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
    expect(page.locator("#page-title")).to_have_text("Projects.")
    expect(page.locator(".project-card")).to_have_count(3)

    # Actual layouts and screenshots at the target breakpoints.
    for width in (390, 768, 1024, 1440):
        page.set_viewport_size({"width": width, "height": 1000})
        page.goto(BASE, wait_until="networkidle")
        expect(page.locator(".project-card")).to_have_count(3)
        expect(page.locator(".project-image-button img").first).to_be_visible()
        metrics = page.evaluate("""() => ({
          viewport: document.documentElement.clientWidth,
          body: document.body.scrollWidth,
          doc: document.documentElement.scrollWidth
        })""")
        assert metrics["body"] <= width + 1 and metrics["doc"] <= width + 1, f"Horizontal overflow at {width}px: {metrics}"
        page.screenshot(path=str(OUT / f"home-{width}.png"), full_page=True)

    page.set_viewport_size({"width": 1440, "height": 1000})
    page.goto(BASE, wait_until="networkidle")

    # Project names, factual status and destination links.
    expect(page.locator("#project-folio h2")).to_have_text("Fleedfolio")
    expect(page.locator("#project-folio .primary-link")).to_have_attribute("href", "https://folio.fleed.app")
    expect(page.locator("#project-studeed .primary-link")).to_have_attribute("href", "https://study.fleed.app")
    expect(page.locator("#project-code .development-note")).to_have_text("In development")
    expect(page.locator("#project-code .project-card-actions a")).to_have_attribute("href", "https://github.com/fl33d/fleedai")
    retired_host = "ai" + ".fleed.app"
    assert retired_host not in page.content(), "The retired AI hostname must not appear in the public portal"

    # Filters show the intended projects and recover to the full index.
    page.locator('[data-filter="live"]').click()
    expect(page.locator(".project-card")).to_have_count(2)
    expect(page.locator("#project-folio")).to_be_visible()
    expect(page.locator("#project-studeed")).to_be_visible()
    expect(page.locator("#project-code")).to_have_count(0)

    page.locator('[data-filter="local"]').click()
    expect(page.locator(".project-card")).to_have_count(1)
    expect(page.locator("#project-code")).to_be_visible()

    page.locator('[data-filter="other"]').click()
    expect(page.locator(".project-card")).to_have_count(0)
    expect(page.locator("#empty-projects")).to_be_visible()

    page.locator('[data-filter="all"]').click()
    expect(page.locator(".project-card")).to_have_count(3)
    page.locator('[data-layout="list"]').click()
    expect(page.locator("#project-grid")).to_have_class("project-grid is-list")
    expect(page.locator('[data-layout="list"]')).to_have_attribute("aria-pressed", "true")
    page.locator('[data-layout="grid"]').click()
    expect(page.locator("#project-grid")).not_to_have_class("is-list")

    # The screenshot viewer opens the selected project's real capture and supports navigation.
    page.locator('[data-preview="folio"]').click()
    expect(page.locator("#preview-viewer")).to_be_visible()
    expect(page.locator("#viewer-title")).to_have_text("Fleedfolio")
    page.locator("#viewer-prev").click()
    expect(page.locator("#viewer-title")).to_have_text("Code")
    page.locator("#viewer-next").click()
    expect(page.locator("#viewer-title")).to_have_text("Fleedfolio")
    page.screenshot(path=str(OUT / "viewer.png"), full_page=True)
    page.keyboard.press("Escape")
    expect(page.locator("#preview-viewer")).not_to_be_visible()

    # Search is keyboard-openable and jumps to the matching project.
    page.keyboard.press("Control+k")
    expect(page.locator("#search-dialog")).to_be_visible()
    page.locator("#search-input").fill("StudeeD")
    page.locator('[data-search-project="studeed"]').click()
    expect(page.locator("#search-dialog")).not_to_be_visible()
    expect(page.locator("#project-studeed .project-image-button")).to_be_focused()
    page.screenshot(path=str(OUT / "search-selected.png"), full_page=True)

    # Technologies navigation and mobile menu remain accessible.
    expect(page.locator("#technologies")).to_be_visible()
    page.set_viewport_size({"width": 390, "height": 844})
    page.goto(BASE, wait_until="networkidle")
    menu = page.locator("#mobile-menu")
    expect(menu).to_be_visible()
    menu.click()
    expect(menu).to_have_attribute("aria-expanded", "true")
    expect(page.locator('#main-nav a[href="#technologies"]')).to_be_visible()
    page.screenshot(path=str(OUT / "mobile-menu-390.png"), full_page=True)
    page.locator('#main-nav a[href="#technologies"]').click()
    expect(menu).to_have_attribute("aria-expanded", "false")
    assert page.url.endswith("#technologies"), f"Technologies navigation did not update the URL: {page.url}"

    assert not errors, "Browser JavaScript errors: " + " | ".join(errors)
    (OUT / "results.txt").write_text("PASS: responsive project grid, factual links, live/local/other filters, grid/list layout, screenshot viewer, keyboard search, Technologies navigation and mobile menu.\\n")
    browser.close()
