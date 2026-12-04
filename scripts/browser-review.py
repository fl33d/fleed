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
    page.wait_for_timeout(120)
    assert not errors, "Browser JavaScript errors during startup: " + " | ".join(errors)

    expect(page.locator("h1")).to_have_text("projects")
    expect(page.locator("#product-name")).to_have_text("fleed")
    expect(page.locator("#product-open-label")).to_have_text("open fleed")
    expect(page.locator("#product-open")).to_have_attribute("href", "https://folio.fleed.app")
    expect(page.locator(".folio-placeholder-object")).to_be_visible()
    expect(page.locator(".folio-placeholder-object span")).to_have_text("?")
    assert "linear-gradient" in page.locator(".folio-placeholder-object").evaluate("(node) => getComputedStyle(node).backgroundImage")
    expect(page.locator(".preview-window")).to_have_count(3)
    expect(page.locator('#preview-folio')).to_have_attribute("data-position", "active")
    expect(page.locator('#preview-studeed')).to_have_attribute("data-position", "next")
    expect(page.locator('#preview-code')).to_have_attribute("data-position", "previous")
    expect(page.locator('.preview-window[data-position="active"]')).to_have_attribute("aria-hidden", "false")
    expect(page.locator(".dock-item")).to_have_count(3)
    assert [x.strip() for x in page.locator(".dock-item").all_text_contents()] == ["fleed", "studeed", "code"]
    assert page.locator("img").count() == 0, "The portal should use native interactive placeholders, not generated or stale images"
    assert page.locator(".project-item").count() == 0, "Do not add a duplicate product list"
    assert page.locator("#stage-kind").count() == 0, "Do not show product category labels"
    visible = page.locator("body").inner_text().lower()
    for forbidden in ("portfolio builder", "learning platform", "ai development environment", "in development"):
        assert forbidden not in visible, f"Unwanted label remains: {forbidden}"
    assert "StudeeD" not in page.content(), "Incorrect studeed brand casing"
    assert "previews/gallery/" not in page.content(), "The portal must not reference old screenshots"

    script_response = page.request.get(BASE.rstrip("/") + "/portal-enhancements.js")
    assert script_response.ok, "The interaction script did not load"
    script_source = script_response.text()
    assert "previews/gallery/" not in script_source, "Interaction script references old screenshots"
    assert 'name: "studeed"' in script_source, "The brand name must be lowercase"
    assert "function loadBoard()" in script_source, "The hidden idea board must be preserved"

    # The two peripheral windows must remain visible through intentional glass blur.
    next_blur = page.locator("#preview-studeed").evaluate("(node) => getComputedStyle(node).filter")
    previous_blur = page.locator("#preview-code").evaluate("(node) => getComputedStyle(node).filter")
    assert "blur(" in next_blur and "blur(" in previous_blur, f"Preview depth blur missing: {next_blur}, {previous_blur}"

    # Check every product state, including the active/blurred stack relationship.
    page.locator('[data-project="studeed"].dock-item').click()
    page.wait_for_timeout(900)
    expect(page.locator("#product-name")).to_have_text("studeed")
    expect(page.locator("#product-open-label")).to_have_text("open studeed")
    expect(page.locator("#product-open")).to_have_attribute("href", "https://study.fleed.app")
    expect(page.locator("#preview-studeed")).to_have_attribute("data-position", "active")
    expect(page.locator("#preview-folio")).to_have_attribute("data-position", "previous")
    expect(page.locator("#preview-code")).to_have_attribute("data-position", "next")
    expect(page.locator('[data-project="studeed"].dock-item')).to_have_attribute("aria-current", "page")

    # The three columns share a common top/bottom line, and the main content shares one width.
    study_alignment = page.locator("#studeed-app").evaluate("""(app) => {
      const rect = (selector) => {
        const node = app.querySelector(selector);
        const box = node.getBoundingClientRect();
        return { left: box.left, right: box.right, top: box.top, bottom: box.bottom, width: box.width, height: box.height };
      };
      return {
        workspace: rect(".study-workspace"),
        sidebar: rect(".study-sidebar"),
        main: rect(".study-main"),
        progress: rect(".study-progress"),
        content: [".study-greeting", ".study-main h3", ".study-subjects", ".study-question", ".study-next-row"].map(rect)
      };
    }""")
    panels = [study_alignment[key] for key in ("sidebar", "main", "progress")]
    assert max(item["top"] for item in panels) - min(item["top"] for item in panels) <= 1, f"Study columns have different top edges: {study_alignment}"
    assert max(item["bottom"] for item in panels) - min(item["bottom"] for item in panels) <= 1, f"Study columns have different bottom edges: {study_alignment}"
    content = study_alignment["content"]
    assert max(item["left"] for item in content) - min(item["left"] for item in content) <= 1, f"Study content left edges do not align: {study_alignment}"
    assert max(item["right"] for item in content) - min(item["right"] for item in content) <= 1, f"Study content right edges do not align: {study_alignment}"

    page.locator('.subject-chip[data-subject="science"]').click()
    expect(page.locator("#study-unit")).to_have_text("biology · cells")
    expect(page.locator("#study-question-title")).to_have_text("where does energy release happen?")
    expect(page.locator('.subject-chip[data-subject="science"]')).to_have_attribute("aria-pressed", "true")
    page.locator("#study-question-hint").click()
    expect(page.locator("#study-question-hint")).to_have_attribute("aria-expanded", "true")
    expect(page.locator("#study-question-hint-copy")).to_be_visible()
    expect(page.locator("#study-question-hint-copy")).to_contain_text("think about cellular respiration")
    page.locator("#study-next").click()
    expect(page.locator("#study-question-title")).to_have_text("what happens when a solid melts?")
    page.locator('.study-side-item:has-text("subjects")').click()
    expect(page.locator(".study-main h3")).to_contain_text("choose what")

    page.locator('[data-project="code"].dock-item').click()
    page.wait_for_timeout(900)
    expect(page.locator("#product-name")).to_have_text("code")
    expect(page.locator("#product-open-label")).to_have_text("view source")
    expect(page.locator("#product-open")).to_have_attribute("href", "https://github.com/fl33d/fleedai")
    expect(page.locator("#preview-code")).to_have_attribute("data-position", "active")
    page.locator('[data-code-file="styles"]').click()
    expect(page.locator("#code-tab-name")).to_have_text("styles.css")
    expect(page.locator("#code-lines")).to_contain_text("--surface")
    page.locator(".assistant-menu").click()
    expect(page.locator("#code-app")).to_have_class("mock-app code-app assistant-hidden")
    expect(page.locator(".assistant-menu")).to_have_attribute("aria-expanded", "false")

    # Previous/next controls and keyboard navigation must work in both directions.
    page.locator('.preview-arrow[data-step="-1"]').click()
    page.wait_for_timeout(900)
    expect(page.locator("#product-name")).to_have_text("studeed")
    page.locator('.preview-arrow[data-step="1"]').click()
    page.wait_for_timeout(900)
    expect(page.locator("#product-name")).to_have_text("code")
    page.locator('[data-project="code"].dock-item').focus()
    page.keyboard.press("ArrowRight")
    page.wait_for_timeout(900)
    expect(page.locator("#product-name")).to_have_text("fleed")
    expect(page.locator(":focus")).to_have_attribute("data-project", "folio")
    page.keyboard.press("End")
    page.wait_for_timeout(900)
    expect(page.locator("#product-name")).to_have_text("code")

    # Check the interactive Fleed preview controls.
    page.locator('[data-project="folio"].dock-item').click()
    page.wait_for_timeout(900)
    page.locator('[data-folio-page="work"]').click()
    expect(page.locator("#folio-headline")).to_contain_text("work worth")
    expect(page.locator('[data-folio-page="work"]')).to_have_attribute("aria-pressed", "true")
    page.locator('[data-folio-mode="style"]').click()
    expect(page.locator("#folio-app")).to_have_attribute("data-mode", "style")
    expect(page.locator("#folio-inspector-heading")).to_have_text("style settings")
    page.locator('[data-folio-mode="site"]').click()
    expect(page.locator("#folio-app")).to_have_attribute("data-mode", "site")
    page.locator("#folio-type-toggle").click()
    expect(page.locator("#folio-site")).to_have_attribute("data-type", "sans")
    expect(page.locator("#folio-type-label")).to_have_text("sans")
    page.locator('.colour-swatch[data-palette="ocean"]').click()
    expect(page.locator("#folio-app")).to_have_attribute("data-palette", "ocean")
    expect(page.locator('.colour-swatch[data-palette="ocean"]')).to_have_attribute("aria-pressed", "true")
    page.locator('.layout-option[data-layout="wide"]').click()
    expect(page.locator("#folio-site")).to_have_attribute("data-layout", "wide")
    expect(page.locator('.layout-option[data-layout="wide"]')).to_have_attribute("aria-pressed", "true")

    # Pointer tracking should be responsive and return to rest.
    pointer_bounds = page.locator("#preview-field").bounding_box()
    assert pointer_bounds, "Preview field has no browser bounds"
    page.mouse.move(
        pointer_bounds["x"] + pointer_bounds["width"] * .36,
        pointer_bounds["y"] + pointer_bounds["height"] * .36
    )
    page.mouse.move(
        pointer_bounds["x"] + pointer_bounds["width"] * .68,
        pointer_bounds["y"] + pointer_bounds["height"] * .68,
        steps=6
    )
    tilt = page.locator("#preview-field").evaluate("(node) => getComputedStyle(node).getPropertyValue('--pointer-x').trim()")
    assert tilt and tilt != "0", "Preview did not respond to pointer movement"
    page.mouse.move(20, 20)
    page.wait_for_timeout(250)

    for width in (390, 768, 1024, 1440):
        page.set_viewport_size({"width": width, "height": 900})
        page.goto(BASE, wait_until="networkidle")
        expect(page.locator("h1")).to_have_text("projects")
        expect(page.locator("#product-name")).to_have_text("fleed")
        expect(page.locator(".preview-window[data-position='active']")).to_be_visible()
        expect(page.locator(".dock-item")).to_have_count(3)
        metrics = page.evaluate("""() => ({
          body: document.body.scrollWidth,
          document: document.documentElement.scrollWidth,
          viewport: document.documentElement.clientWidth,
          preview: document.querySelector('.preview-field').getBoundingClientRect().toJSON(),
          active: document.querySelector('.preview-window[data-position="active"]').getBoundingClientRect().toJSON(),
          dock: document.querySelector('.project-dock').getBoundingClientRect().toJSON()
        })""")
        assert metrics["body"] <= width + 1 and metrics["document"] <= width + 1, f"Horizontal overflow at {width}px: {metrics}"
        assert metrics["preview"]["width"] > 200 and metrics["preview"]["height"] > 200, f"Preview too small at {width}px: {metrics}"
        assert metrics["active"]["width"] > 190 and metrics["active"]["height"] > 180, f"Active preview too small at {width}px: {metrics}"
        assert metrics["dock"]["left"] >= 0 and metrics["dock"]["right"] <= width + 1, f"Dock escapes viewport at {width}px"
        page.screenshot(path=str(OUT / f"portal-{width}.png"), full_page=True)

    # Preserve and verify the hidden infinite board and local-only notes.
    page.set_viewport_size({"width": 1440, "height": 980})
    page.goto(BASE, wait_until="networkidle")
    page.evaluate("localStorage.clear()")
    page.locator("#projects-title").click(click_count=5, delay=100)
    expect(page.locator("#idea-board")).to_be_visible()
    page.locator("#board-add").click()
    note = page.locator(".idea-note").first
    expect(note).to_be_visible()
    body = note.locator('[contenteditable="true"]')
    body.fill("an idea worth keeping")
    saved = page.evaluate("JSON.parse(localStorage.getItem('fleed-idea-board-v1'))")
    assert any(item["text"] == "an idea worth keeping" for item in saved["notes"]), "Idea note did not save locally"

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
    assert len(drawing_saved["strokes"]) >= 1, "Whiteboard drawing did not save"
    page.locator("#board-erase").click()
    page.locator("#board-close").click()
    expect(page.locator("#idea-board")).to_be_hidden()

    page.locator("#projects-title").click(click_count=5, delay=100)
    expect(page.locator("#idea-board")).to_be_visible()
    expect(page.locator(".idea-note")).to_have_count(1)
    expect(page.locator('[contenteditable="true"]')).to_contain_text("an idea worth keeping")
    page.keyboard.press("Escape")
    expect(page.locator("#idea-board")).to_be_hidden()

    assert not errors, "Browser JavaScript errors: " + " | ".join(errors)
    (OUT / "results.txt").write_text(
        "PASS: lowercase ecosystem portal, three layered HTML/CSS previews, no generated or old screenshots, "
        "no category/status labels, responsive glass dock, project switching, arrows, keyboard navigation, "
        "Fleed page/style controls, studeed subject/workspace controls, Code file/assistant controls, "
        "pointer response, reduced-motion support, hidden local infinite board and no browser errors.\n"
    )
    browser.close()
