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
    assert response and response.status == 200, "Fleed did not return HTTP 200"
    page.evaluate("localStorage.clear()")

    expect(page.locator("h1")).to_have_text("Projects")
    expect(page.locator("#stage-title")).to_have_text("Fleedfolio")
    expect(page.locator("#stage-kind")).to_have_text("Portfolio builder")
    expect(page.locator("#stage-launch")).to_have_attribute("href", "https://folio.fleed.app")
    expect(page.locator("#stage-launch-label")).to_have_text("Open Fleedfolio")
    expect(page.locator(".stage-visual .artwork")).to_have_class("artwork art-folio")
    expect(page.locator(".dock-item")).to_have_count(3)
    expect(page.locator(".project-dock")).to_have_attribute("data-active", "folio")
    assert [x.strip() for x in page.locator(".dock-item").all_text_contents()] == ["Fleed", "studeed", "Code"]
    expect(page.locator('.dock-item[data-project="folio"]')).to_have_attribute("aria-current", "page")
    assert page.locator(".project-item").count() == 0, "Do not duplicate projects in a second list"
    assert page.locator("#project-dialog").count() == 0, "Portal entries should not open portfolio case-study dialogs"
    assert "StudeeD" not in page.content(), "Incorrect studeed brand casing"
    assert "INDEPENDENT SOFTWARE" not in page.content()
    assert "EST. 2026" not in page.content()
    assert "THE TOOLKIT" not in page.content()
    assert "search-dialog" not in page.content()
    assert "previews/gallery/" not in page.content(), "Homepage references old product screenshots"

    script_response = page.request.get(BASE.rstrip("/") + "/portal-enhancements.js")
    assert script_response.ok, "The portal interaction script did not load"
    script_source = script_response.text()
    assert "previews/gallery/" not in script_source, "Interaction script references old screenshots"
    assert 'name: "studeed"' in script_source, "Project data brand must be lowercase studeed"

    for width in (390, 768, 1024, 1440):
        page.set_viewport_size({"width": width, "height": 900})
        page.goto(BASE, wait_until="networkidle")
        expect(page.locator("h1")).to_have_text("Projects")
        expect(page.locator("#stage-title")).to_have_text("Fleedfolio")
        expect(page.locator(".stage-visual .artwork")).to_have_class("artwork art-folio")
        expect(page.locator(".dock-item")).to_have_count(3)
        metrics = page.evaluate("""() => ({
          body: document.body.scrollWidth,
          document: document.documentElement.scrollWidth,
          viewport: document.documentElement.clientWidth,
          stage: document.querySelector('.stage-visual').getBoundingClientRect().toJSON()
        })""")
        assert metrics["body"] <= width + 1 and metrics["document"] <= width + 1, f"Horizontal overflow at {width}px: {metrics}"
        assert metrics["stage"]["width"] > 150 and metrics["stage"]["height"] > 150, f"Stage art too small at {width}px: {metrics['stage']}"
        page.screenshot(path=str(OUT / f"portal-{width}.png"), full_page=True)

    page.set_viewport_size({"width": 1440, "height": 980})
    page.goto(BASE, wait_until="networkidle")
    page.locator('[data-project="studeed"].dock-item').click()
    page.wait_for_timeout(700)
    expect(page.locator("#stage-title")).to_have_text("studeed")
    expect(page.locator("#stage-kind")).to_have_text("Learning platform")
    expect(page.locator("#stage-launch")).to_have_attribute("href", "https://study.fleed.app")
    expect(page.locator("#stage-launch-label")).to_have_text("Open studeed")
    expect(page.locator(".stage-visual .artwork")).to_have_class("artwork art-studeed")
    page.screenshot(path=str(OUT / "stage-studeed-1440.png"), full_page=True)
    expect(page.locator('[data-project="studeed"].dock-item')).to_have_attribute("aria-current", "page")
    expect(page.locator('[data-project="folio"].dock-item')).to_have_attribute("aria-current", "false")

    page.locator('[data-project="code"].dock-item').click()
    page.wait_for_timeout(700)
    expect(page.locator("#stage-title")).to_have_text("Code")
    expect(page.locator("#stage-kind")).to_have_text("AI development environment · in development")
    expect(page.locator("#stage-launch")).to_have_attribute("href", "https://github.com/fl33d/fleedai")
    expect(page.locator("#stage-launch-label")).to_have_text("View source")
    expect(page.locator(".stage-visual .artwork")).to_have_class("artwork art-code")
    page.screenshot(path=str(OUT / "stage-code-1440.png"), full_page=True)

    page.locator('[data-project="folio"].dock-item').focus()
    page.keyboard.press("ArrowRight")
    expect(page.locator("#stage-title")).to_have_text("studeed")
    expect(page.locator(":focus")).to_have_attribute("data-project", "studeed")
    page.keyboard.press("End")
    expect(page.locator("#stage-title")).to_have_text("Code")
    expect(page.locator(":focus")).to_have_attribute("data-project", "code")
    page.keyboard.press("Home")
    expect(page.locator("#stage-title")).to_have_text("Fleedfolio")
    expect(page.locator(":focus")).to_have_attribute("data-project", "folio")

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
        "PASS: ecosystem-portal entry point, single selected-product stage, direct product launch "
        "destinations, text-only Fleed / studeed / Code dock, original abstract placeholders, no "
        "old screenshot references, responsive layouts, arrow/Home/End keyboard navigation, "
        "hidden idea board, local note persistence, pan, zoom, drawing and erasing.\n"
    )
    browser.close()
