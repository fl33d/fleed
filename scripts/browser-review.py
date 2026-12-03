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
    assert page.locator(".preview-art").count() == 3
    assert page.locator(".hover-preview img").count() == 0, "Old screenshots must not be used as placeholders"
    assert [x.strip() for x in page.locator(".dock-item").all_text_contents()] == ["Fleed", "studeed", "Code"]
    assert "StudeeD" not in page.content(), "Incorrect studeed brand casing"
    assert "INDEPENDENT SOFTWARE" not in page.content()
    assert "EST. 2026" not in page.content()
    assert "THE TOOLKIT" not in page.content()
    assert "search-dialog" not in page.content()
    assert "filter" not in page.content().lower()
    assert "previews/gallery/" not in page.content(), "Homepage still references previous screenshot assets"

    script_response = page.request.get(BASE.rstrip("/") + "/portal-enhancements.js")
    assert script_response.ok, "The portal interaction script did not load"
    script_source = script_response.text()
    assert "previews/gallery/" not in script_source, "Interaction script still references old screenshot assets"
    assert 'name: "studeed"' in script_source, "Project data brand must be lowercase studeed"

    for width in (390, 768, 1024, 1440):
        page.set_viewport_size({"width": width, "height": 980})
        page.goto(BASE, wait_until="networkidle")
        expect(page.locator("h1")).to_have_text("Projects")
        expect(page.locator(".project-item")).to_have_count(3)
        assert [x.strip() for x in page.locator(".dock-item").all_text_contents()] == ["Fleed", "studeed", "Code"]
        metrics = page.evaluate("""() => ({
          body: document.body.scrollWidth,
          document: document.documentElement.scrollWidth,
          viewport: document.documentElement.clientWidth
        })""")
        assert metrics["body"] <= width + 1 and metrics["document"] <= width + 1, f"Horizontal overflow at {width}px: {metrics}"
        page.screenshot(path=str(OUT / f"projects-{width}.png"), full_page=True)

    page.set_viewport_size({"width": 1440, "height": 1000})
    page.goto(BASE, wait_until="networkidle")
    page.locator('[data-open-project="folio"]').click()
    expect(page.locator("#project-dialog")).to_be_visible()
    expect(page.locator("#detail-title")).to_have_text("Fleedfolio")
    expect(page.locator("#detail-visual .detail-art")).to_have_class("detail-art art-folio")
    assert page.locator("#detail-visual img").count() == 0, "Detail view should use original visual placeholder, not an old screenshot"
    expect(page.locator("#detail-live")).to_have_attribute("href", "https://folio.fleed.app")
    expect(page.locator("#detail-source")).to_have_attribute("href", "https://github.com/fl33d/fleedfolio")
    page.keyboard.press("Escape")
    expect(page.locator("#project-dialog")).not_to_be_visible()

    page.locator('[data-open-project="studeed"]').click()
    expect(page.locator("#detail-title")).to_have_text("studeed")
    expect(page.locator("#detail-visual .detail-art")).to_have_class("detail-art art-studeed")
    page.locator("#detail-close").click()
    expect(page.locator("#project-dialog")).not_to_be_visible()

    page.locator('[data-open-project="code"]').click()
    expect(page.locator("#detail-title")).to_have_text("Code")
    expect(page.locator("#detail-visual .detail-art")).to_have_class("detail-art art-code")
    expect(page.locator("#detail-live")).to_be_hidden()
    expect(page.locator("#detail-source")).to_have_attribute("href", "https://github.com/fl33d/fleedai")
    expect(page.locator("#detail-status")).to_have_text("In development")
    page.locator("#detail-close").click()
    expect(page.locator("#project-dialog")).not_to_be_visible()

    page.locator('[data-jump="studeed"]').click()
    assert page.locator(".project-dock").get_attribute("data-active") == "studeed"
    assert page.locator("#project-studeed").bounding_box()["y"] < 1000, "Dock did not navigate to studeed"
    page.locator('[data-jump="folio"]').focus()
    page.keyboard.press("ArrowRight")
    assert page.locator(":focus").get_attribute("data-jump") == "studeed", "Dock arrow navigation failed"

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
        "PASS: Projects-only homepage, text-only Fleed / studeed / Code dock, "
        "original abstract placeholder artwork, no stale screenshot references, "
        "responsive layouts, project details, dock navigation, hidden idea board, "
        "local note persistence, pan, zoom, drawing, and erasing.\n"
    )
    browser.close()
