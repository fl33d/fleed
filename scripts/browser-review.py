from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os

BASE = os.environ.get("FLEED_URL", "http://127.0.0.1:8765")
OUT = Path("visual-review")
OUT.mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1440, "height": 1000}, device_scale_factor=1)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    response = page.goto(BASE, wait_until="networkidle")
    assert response and response.status == 200
    page.add_style_tag(content="html { scroll-behavior: auto !important; }")
    expect(page.locator("h1")).to_have_text("fleed.")
    expect(page.locator(".project")).to_have_count(3)
    expect(page.locator("#technologies")).to_be_visible()

    expected = {
        "folio": ("/previews/gallery/folio-live-editor.webp", "https://folio.fleed.app"),
        "studeed": ("/previews/gallery/studeed-subjects-wide.webp", "https://study.fleed.app"),
        "pergus": ("/previews/gallery/pergus-overview-wide.webp", "https://github.com/fl33d/pergus"),
    }
    for project, (image_src, href) in expected.items():
        section = page.locator("#" + project)
        expect(section.locator("img")).to_have_attribute("src", image_src)
        section.locator("img").scroll_into_view_if_needed()
        expect(section.locator("img")).to_have_js_property("complete", True)
        natural_width = section.locator("img").evaluate("(img) => img.naturalWidth")
        assert natural_width > 0, f"{project} screenshot did not load"
        expect(section.locator(".project-primary")).to_have_attribute("href", href)

    page.locator("#open-folio-image").click()
    expect(page.locator("#preview-viewer")).to_be_visible()
    expect(page.locator("#viewer-title")).to_have_text("fleed")
    page.locator("#viewer-next").click()
    expect(page.locator("#viewer-title")).to_have_text("studeed")
    page.locator("#viewer-close").click()
    expect(page.locator("#preview-viewer")).to_be_hidden()

    page.locator("#search-open").click()
    expect(page.locator("#search-dialog")).to_be_visible()
    page.locator("#search-input").fill("studeed")
    expect(page.locator('[data-search-target="studeed"]')).to_be_visible()
    page.locator('[data-search-target="studeed"]').click()
    expect(page.locator("#search-dialog")).to_be_hidden()

    page.locator("#idea-wall-open").click()
    expect(page.locator("#idea-board")).to_be_visible()
    page.locator("#board-add").click()
    expect(page.locator(".idea-note")).to_have_count(1)
    page.keyboard.press("Escape")
    expect(page.locator("#idea-board")).to_be_hidden()

    # Board focus containment (Draft 2 audit B1/B2): focus enters the
    # board, Tab cycles never leave it, Escape restores the invoker,
    # and the 5-click title path falls back to the footer button.
    page.locator("#idea-wall-open").click()
    expect(page.locator("#idea-board")).to_be_visible()
    assert page.evaluate("document.activeElement.id") == "board-close"
    assert page.evaluate("document.querySelector('.skip-link').inert") is True
    assert page.evaluate("document.querySelector('.footer').inert") is True
    for _ in range(10):
        page.keyboard.press("Tab")
        assert page.evaluate("!!document.activeElement.closest('#idea-board')"), "Tab escaped the idea board"
    page.keyboard.press("Shift+Tab")
    assert page.evaluate("!!document.activeElement.closest('#idea-board')"), "Shift+Tab escaped the idea board"
    page.keyboard.press("Escape")
    expect(page.locator("#idea-board")).to_be_hidden()
    assert page.evaluate("document.activeElement.id") == "idea-wall-open"
    for _ in range(5):
        page.locator("#projects-title").click()
    expect(page.locator("#idea-board")).to_be_visible()
    page.keyboard.press("Escape")
    expect(page.locator("#idea-board")).to_be_hidden()
    assert page.evaluate("document.activeElement.id") == "idea-wall-open"

    for width in (320, 390, 768, 1024, 1440):
        page.set_viewport_size({"width": width, "height": 900})
        page.goto(BASE, wait_until="networkidle")
        page.add_style_tag(content="html { scroll-behavior: auto !important; }")
        for image in page.locator(".project-visual img").all():
            image.scroll_into_view_if_needed()
            expect(image).to_have_js_property("complete", True)
            assert image.evaluate("(img) => img.naturalWidth") > 0, "project screenshot did not load"
        page.evaluate("window.scrollTo({top: 0, left: 0, behavior: 'instant'})")
        page.wait_for_function("window.scrollY === 0")
        metrics = page.evaluate("""() => ({
          body: document.body.scrollWidth,
          document: document.documentElement.scrollWidth,
          viewport: document.documentElement.clientWidth,
          intro: document.querySelector('.intro').getBoundingClientRect().toJSON(),
          firstImage: document.querySelector('#folio img').getBoundingClientRect().toJSON(),
          tech: document.querySelector('#technologies').getBoundingClientRect().toJSON()
        })""")
        assert metrics["body"] <= width + 1 and metrics["document"] <= width + 1, f"horizontal overflow at {width}: {metrics}"
        assert metrics["intro"]["width"] > 240
        assert metrics["firstImage"]["width"] > 160 and metrics["firstImage"]["height"] > 100
        assert metrics["tech"]["width"] > 220
        page.screenshot(path=str(OUT / f"fleed-{width}.png"), full_page=True)

    assert not errors, "browser errors: " + " | ".join(errors)
    (OUT / "results.txt").write_text("PASS: editorial project stories, authentic screenshots, live/source links, viewer, search, idea board and 320/390/768/1024/1440 layouts.\n")
    context.close()
    browser.close()
