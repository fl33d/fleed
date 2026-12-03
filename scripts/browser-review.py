from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os

BASE = os.environ.get("FLEED_URL", "http://127.0.0.1:8765")
OUT = Path("visual-review")
OUT.mkdir(exist_ok=True)

EXPECTED_PROJECTS = {
    "folio": "https://folio.fleed.app",
    "studeed": "https://study.fleed.app",
    "code": "https://github.com/fl33d/fleedai",
}

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 1000}, device_scale_factor=1)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    response = page.goto(BASE, wait_until="networkidle")
    assert response and response.status == 200, "Fleed did not return HTTP 200"
    page.evaluate("localStorage.clear()")

    expect(page.locator("h1")).to_have_text("Projects")
    expect(page.locator(".project-link")).to_have_count(3)
    expect(page.locator(".ecosystem-stage")).to_be_visible()
    expect(page.locator("#stage-art")).to_have_class("stage-art art-ecosystem")
    assert [x.strip() for x in page.locator(".project-name").all_text_contents()] == ["Fleedfolio", "studeed", "Code"]
    assert [x.strip() for x in page.locator(".dock-item").all_text_contents()] == ["Fleed", "studeed", "Code"]
    assert "StudeeD" not in page.content(), "Incorrect studeed brand casing"
    assert "portfolio" not in page.content().lower(), "Portal must not describe itself as a portfolio"
    assert "INDEPENDENT SOFTWARE" not in page.content()
    assert "EST. 2026" not in page.content()
    assert "THE TOOLKIT" not in page.content()
    assert "search-dialog" not in page.content()
    assert "filter" not in page.content().lower()
    assert "project-dialog" not in page.content()
    assert "previews/gallery/" not in page.content(), "Homepage still references old screenshot assets"
    assert page.locator("img").count() == 0, "Old captures must not be used as current product screenshots"

    for project_id, expected_url in EXPECTED_PROJECTS.items():
        link = page.locator(f'#project-{project_id}')
        expect(link).to_have_attribute("href", expected_url)
        expect(link).to_have_attribute("target", "_blank")
        expect(link).to_have_attribute("rel", "noopener noreferrer")
        dock_link = page.locator(f'.dock-item[data-project="{project_id}"]')
        expect(dock_link).to_have_attribute("href", expected_url)
        expect(dock_link).to_have_attribute("target", "_blank")

    dock_height = page.locator(".dock-item").evaluate_all("(items) => Math.min(...items.map(item => item.getBoundingClientRect().height))")
    row_height = page.locator(".project-link").evaluate_all("(items) => Math.min(...items.map(item => item.getBoundingClientRect().height))")
    assert dock_height >= 44, f"Dock targets too small: {dock_height}"
    assert row_height >= 44, f"Project targets too small: {row_height}"

    script_response = page.request.get(BASE.rstrip("/") + "/portal-enhancements.js")
    assert script_response.ok, "The portal interaction script did not load"
    script_source = script_response.text()
    assert "previews/gallery/" not in script_source, "Interaction script still references old screenshot assets"
    assert "projectDialog" not in script_source, "Portal should launch products directly rather than opening a detail modal"

    page.locator("#project-studeed").hover()
    expect(page.locator("#ecosystem-stage")).to_have_attribute("data-active", "studeed")
    expect(page.locator("#stage-art")).to_have_class("stage-art art-studeed")
    page.locator("#ecosystem-stage").hover()
    expect(page.locator("#ecosystem-stage")).to_have_attribute("data-active", "studeed")
    page.locator("#project-code").focus()
    expect(page.locator("#ecosystem-stage")).to_have_attribute("data-active", "code")
    expect(page.locator("#stage-art")).to_have_class("stage-art art-code")

    page.locator("#ecosystem-stage").hover(position={"x": 300, "y": 160})
    stage_motion = page.locator("#stage-art").evaluate("(node) => [node.style.getPropertyValue('--px'), node.style.getPropertyValue('--py')]")
    assert stage_motion != ["", ""], "Stage should respond to pointer movement"

    page.locator("#project-code").evaluate("(node) => node.blur()")
    for project_id in ("folio", "studeed", "code"):
        page.locator(f"#project-{project_id}").hover()
        expect(page.locator("#ecosystem-stage")).to_have_attribute("data-active", project_id)
        expect(page.locator("#stage-art i").first).to_be_visible()
        page.wait_for_timeout(560)
        assert page.locator("#stage-art i").count() >= 5, f"Missing placeholder shapes for {project_id}"
        page.screenshot(path=str(OUT / f"stage-{project_id}.png"), full_page=True)

    for width in (390, 768, 1024, 1440):
        page.set_viewport_size({"width": width, "height": 980})
        page.goto(BASE, wait_until="networkidle")
        expect(page.locator("h1")).to_have_text("Projects")
        expect(page.locator(".project-link")).to_have_count(3)
        expect(page.locator(".ecosystem-stage")).to_be_visible()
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
        "PASS: Fleed ecosystem portal, direct product launches, correctly branded text dock, "
        "shared responsive ecosystem stage, pointer/focus morphing, no obsolete screenshots, "
        "no portfolio modal, responsive layouts, and hidden local infinite idea board.\n"
    )
    browser.close()
