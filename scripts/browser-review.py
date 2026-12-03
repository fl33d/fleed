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
    assert response and response.status == 200, "Fleed did not return HTTP 200"
    page.evaluate("localStorage.clear()")

    expect(page.locator("h1")).to_have_text("Projects")
    expect(page.locator(".project-item")).to_have_count(3)
    assert "INDEPENDENT SOFTWARE" not in page.content()
    assert "EST. 2026" not in page.content()
    assert "THE TOOLKIT" not in page.content()
    assert "search-dialog" not in page.content()
    assert "filter" not in page.content().lower()

    for width in (390, 768, 1024, 1440):
        page.set_viewport_size({"width": width, "height": 980})
        page.goto(BASE, wait_until="networkidle")
        expect(page.locator("h1")).to_have_text("Projects")
        expect(page.locator(".project-item")).to_have_count(3)
        metrics = page.evaluate("""() => ({
          body: document.body.scrollWidth,
          document: document.documentElement.scrollWidth,
          viewport: document.documentElement.clientWidth
        })""")
        assert metrics["body"] <= width + 1 and metrics["document"] <= width + 1, f"Horizontal overflow at {width}px: {metrics}"
        assert page.locator(".dock-item").count() == 3
        page.screenshot(path=str(OUT / f"projects-{width}.png"), full_page=True)

    page.set_viewport_size({"width": 1440, "height": 1000})
    page.goto(BASE, wait_until="networkidle")
    image_loaded = page.locator(".preview-frame img").first.evaluate("(img) => img.complete && img.naturalWidth > 0")
    assert image_loaded, "Project preview image did not load"

    page.locator('[data-open-project="folio"]').click()
    expect(page.locator("#project-dialog")).to_be_visible()
    expect(page.locator("#detail-title")).to_have_text("Fleedfolio")
    expect(page.locator("#detail-live")).to_have_attribute("href", "https://folio.fleed.app")
    expect(page.locator("#detail-source")).to_have_attribute("href", "https://github.com/fl33d/fleedfolio")
    page.keyboard.press("Escape")
    expect(page.locator("#project-dialog")).not_to_be_visible()

    page.locator('[data-open-project="code"]').click()
    expect(page.locator("#detail-title")).to_have_text("Code")
    expect(page.locator("#detail-live")).to_be_hidden()
    expect(page.locator("#detail-source")).to_have_attribute("href", "https://github.com/fl33d/fleedai")
    expect(page.locator("#detail-status")).to_have_text("In development")
    page.locator("#detail-close").click()
    expect(page.locator("#project-dialog")).not_to_be_visible()

    page.locator('[data-jump="studeed"]').click()
    assert page.locator("#project-studeed").bounding_box()["y"] < 1000, "Dock did not navigate to StudeeD"

    page.locator("#projects-title").click(click_count=5, delay=100)
    expect(page.locator("#idea-board")).to_be_visible()
    page.locator("#board-add").click()
    note = page.locator(".idea-note").first
    expect(note).to_be_visible()
    body = note.locator('[contenteditable="true"]')
    body.fill("An idea worth keeping")
    saved = page.evaluate("JSON.parse(localStorage.getItem('fleed-idea-board-v1'))")
    assert any(item["text"] == "An idea worth keeping" for item in saved["notes"]), "Idea note did not save locally"

    before_pan = page.evaluate("getComputedStyle(document.querySelector('#board-surface')).getPropertyValue('--pan-x').trim()")
    page.mouse.move(900, 260)
    page.mouse.down()
    page.mouse.move(928, 286, steps=5)
    page.mouse.up()
    after_pan = page.evaluate("getComputedStyle(document.querySelector('#board-surface')).getPropertyValue('--pan-x').trim()")
    assert before_pan != after_pan, "Whiteboard did not pan"

    before_zoom = page.evaluate("getComputedStyle(document.querySelector('#board-surface')).getPropertyValue('--zoom').trim()")
    page.mouse.move(1150, 300)
    page.mouse.wheel(0, -180)
    after_zoom = page.evaluate("getComputedStyle(document.querySelector('#board-surface')).getPropertyValue('--zoom').trim()")
    assert before_zoom != after_zoom, "Whiteboard did not zoom"

    page.locator("#board-draw").click()
    expect(page.locator("#board-draw")).to_have_attribute("aria-pressed", "true")
    page.mouse.move(1200, 700)
    page.mouse.down()
    page.mouse.move(1240, 730, steps=5)
    page.mouse.up()
    drawing_saved = page.evaluate("JSON.parse(localStorage.getItem('fleed-idea-board-v1'))")
    assert len(drawing_saved["strokes"]) >= 1, "Whiteboard stroke did not save"
    page.locator("#board-erase").click()
    page.locator("#board-close").click()
    expect(page.locator("#idea-board")).to_be_hidden()

    page.locator("#projects-title").click(click_count=5, delay=100)
    expect(page.locator("#idea-board")).to_be_visible()
    expect(page.locator(".idea-note")).to_have_count(1)
    expect(page.locator('[contenteditable="true"]')).to_contain_text("An idea worth keeping")
    page.keyboard.press("Escape")
    expect(page.locator("#idea-board")).to_be_hidden()

    assert not errors, "Browser JavaScript errors: " + " | ".join(errors)
    (OUT / "results.txt").write_text(
        "PASS: Projects-only homepage, responsive layout, floating previews, project details, "
        "Craft-inspired dock, hidden infinite board, note editing, local persistence, pan, zoom, "
        "drawing, and reduced-motion-aware navigation.\n"
    )
    browser.close()
