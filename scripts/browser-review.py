from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os

BASE = os.environ.get("FLEED_URL", "http://127.0.0.1:8765")
OUT = Path("visual-review")
OUT.mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 980}, device_scale_factor=1)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    response = page.goto(BASE, wait_until="networkidle")
    assert response and response.status == 200
    page.evaluate("localStorage.clear()")
    expect(page.locator("h1")).to_have_text("projects")
    expect(page.locator("#feature-title")).to_have_text("fleed")
    expect(page.locator("#feature-image")).to_have_attribute("src", "/previews/gallery/folio-live-editor.webp")
    expect(page.locator(".project-tab")).to_have_count(3)
    assert "fleed" in page.locator("body").inner_text().lower()

    page.locator('.project-tab[data-project="studeed"]').click()
    expect(page.locator("#feature-title")).to_have_text("studeed")
    expect(page.locator("#feature-image")).to_have_attribute("src", "/previews/gallery/studeed-subjects-wide.webp")
    expect(page.locator("#feature-open-link")).to_have_attribute("href", "https://study.fleed.app")

    page.locator('.project-tab[data-project="code"]').click()
    expect(page.locator("#feature-title")).to_have_text("code")
    expect(page.locator("#feature-image")).to_have_attribute("src", "/previews/gallery/code-workspace.webp")
    expect(page.locator("#feature-open-link")).to_have_attribute("href", "https://github.com/fl33d/fleedai")
    expect(page.locator("#feature-source-link")).to_be_hidden()

    page.locator('.rail-card[data-project="folio"]').click()
    expect(page.locator("#feature-title")).to_have_text("fleed")
    page.locator("#feature-open").click()
    expect(page.locator("#preview-viewer")).to_be_visible()
    page.locator("#viewer-close").click()
    expect(page.locator("#preview-viewer")).to_be_hidden()

    page.locator("#search-open").click()
    expect(page.locator("#search-dialog")).to_be_visible()
    page.locator("#search-input").fill("code")
    expect(page.locator('[data-search-project="code"]')).to_be_visible()
    page.locator('[data-search-project="code"]').click()
    expect(page.locator("#feature-title")).to_have_text("code")

    page.locator("#idea-wall-open").click()
    expect(page.locator("#idea-wall")).to_be_visible()
    page.locator("#idea-wall-close").click()

    for width in (390, 768, 1024, 1440):
        page.set_viewport_size({"width": width, "height": 900})
        page.goto(BASE, wait_until="networkidle")
        metrics = page.evaluate("""() => ({
          body: document.body.scrollWidth,
          document: document.documentElement.scrollWidth,
          viewport: document.documentElement.clientWidth,
          feature: document.querySelector('.feature').getBoundingClientRect().toJSON(),
          image: document.querySelector('#feature-image').getBoundingClientRect().toJSON()
        })""")
        assert metrics["body"] <= width + 1 and metrics["document"] <= width + 1, f"horizontal overflow at {width}: {metrics}"
        assert metrics["feature"]["width"] > 200
        assert metrics["image"]["width"] > 100 and metrics["image"]["height"] > 80
        page.screenshot(path=str(OUT / f"portal-{width}.png"), full_page=True)

    assert not errors, "browser errors: " + " | ".join(errors)
    (OUT / "results.txt").write_text("PASS: editorial project index, authentic local screenshots, product selection, viewer, search, idea wall, responsive layouts and no browser errors.\n")
    browser.close()
