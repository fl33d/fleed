from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os

BASE = os.environ.get("FLEED_URL", "http://127.0.0.1:8765")
OUT = Path("visual-review")
OUT.mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(
        viewport={"width": 1440, "height": 1000},
        device_scale_factor=1,
        reduced_motion="no-preference",
    )
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))

    response = page.goto(BASE, wait_until="networkidle")
    assert response and response.status == 200
    page.add_style_tag(content="html { scroll-behavior: auto !important; }")

    # Restored project-index structure and the new monochrome visual assets.
    expect(page.locator(".page-intro h1")).to_have_text("Projects")
    expect(page.locator(".project-tab")).to_have_count(3)
    expect(page.locator("#rail-sequence > .rail-card")).to_have_count(3)
    expect(page.locator("#feature-open .question-blob")).to_have_count(1)
    expect(page.locator("#rail-sequence .question-blob")).to_have_count(3)
    expect(page.locator("#preview-viewer .question-blob")).to_have_count(1)
    expect(page.locator('link[href="/portal-monochrome.css"]')).to_have_count(1)
    expect(page.locator('script[src="/portal-interactions.js"]')).to_have_count(1)
    expect(page.locator("#cursor-note")).to_be_attached()

    feature_blob = page.locator(".question-blob-feature")
    animation_name = feature_blob.evaluate(
        "(el) => getComputedStyle(el).animationName"
    )
    assert animation_name == "blob-shape", f"question blob animation missing: {animation_name}"

    # All three project selections update the featured project and its live link.
    page.locator('.project-tab[data-project="studeed"]').click()
    expect(page.locator("#feature-title")).to_have_text("StudeeD")
    expect(page.locator("#feature-open-link")).to_have_attribute(
        "href", "https://study.fleed.app"
    )

    page.locator('.project-tab[data-project="fleedai"]').click()
    expect(page.locator("#feature-title")).to_have_text("FleedAI")
    expect(page.locator("#feature-status")).to_have_text("Local only")
    expect(page.locator("#feature-open-link")).to_have_attribute(
        "href", "https://github.com/fl33d/fleedai"
    )

    page.locator('.project-tab[data-project="folio"]').click()
    expect(page.locator("#feature-title")).to_have_text("Fleedfolio")

    # The continuous project rail also selects projects.
    page.locator('#rail-sequence .rail-card[data-project="studeed"]').evaluate("(el) => el.click()")
    expect(page.locator("#feature-title")).to_have_text("StudeeD")
    page.locator('.project-tab[data-project="folio"]').click()

    # The project viewer changes project context, then closes cleanly.
    page.locator("#feature-open").click()
    expect(page.locator("#preview-viewer")).to_be_visible()
    expect(page.locator("#viewer-title")).to_have_text("Fleedfolio")
    page.locator("#viewer-next").click()
    expect(page.locator("#viewer-title")).to_have_text("StudeeD")
    expect(page.locator("#viewer-link")).to_have_attribute("href", "https://study.fleed.app")
    page.locator("#viewer-close").click()
    expect(page.locator("#preview-viewer")).to_be_hidden()

    # Keyboard-first search filters and selects a project.
    page.locator("#search-open").click()
    expect(page.locator("#search-dialog")).to_be_visible()
    page.locator("#search-input").fill("studeed")
    result = page.locator('.search-item[data-search-project="studeed"]')
    expect(result).to_be_visible()
    result.click()
    expect(page.locator("#search-dialog")).to_be_hidden()
    expect(page.locator("#feature-title")).to_have_text("StudeeD")

    # Hover labels and the blob's click easter egg are wired.
    page.locator("#search-open").hover()
    expect(page.locator("#cursor-note.is-visible")).to_be_visible()
    page.mouse.move(8, 8)
    page.locator(".question-blob-feature").click()
    page.locator(".question-blob-feature").click()
    expect(page.locator("#secret-toast")).to_contain_text(
        "A good project starts with a better question."
    )

    # The idea wall remains available and dismissible.
    page.locator("#idea-wall-open").click()
    expect(page.locator("#idea-wall")).to_be_visible()
    page.locator("#idea-wall-close").click()
    expect(page.locator("#idea-wall")).to_be_hidden()

    # Mobile navigation and responsive layouts remain within the viewport.
    page.set_viewport_size({"width": 390, "height": 844})
    page.reload(wait_until="networkidle")
    page.locator("#mobile-menu").click()
    expect(page.locator(".topbar.menu-open .main-nav")).to_be_visible()
    page.locator(".main-nav a").first.click()
    expect(page.locator(".topbar")).not_to_have_class("topbar menu-open")

    for width in (390, 768, 1024, 1440):
        page.set_viewport_size({"width": width, "height": 900})
        page.goto(BASE, wait_until="networkidle")
        page.add_style_tag(content="html { scroll-behavior: auto !important; }")
        metrics = page.evaluate("""() => ({
            body: document.body.scrollWidth,
            document: document.documentElement.scrollWidth,
            viewport: document.documentElement.clientWidth,
            feature: document.querySelector('.feature').getBoundingClientRect().toJSON(),
            blob: document.querySelector('.question-blob-feature').getBoundingClientRect().toJSON(),
            rail: document.querySelector('.project-rail-section').getBoundingClientRect().toJSON()
        })""")
        assert metrics["body"] <= width + 1, f"body overflow at {width}: {metrics}"
        assert metrics["document"] <= width + 1, f"document overflow at {width}: {metrics}"
        assert metrics["feature"]["width"] > 240
        assert metrics["blob"]["width"] > 100
        assert metrics["rail"]["width"] > 240
        page.screenshot(path=str(OUT / f"fleed-{width}.png"), full_page=True)

    assert not errors, "browser errors: " + " | ".join(errors)
    (OUT / "results.txt").write_text(
        "PASS: restored project index, project switching, project rail, viewer, search, "
        "cursor notes, question-blob motion/easter egg, idea wall, mobile navigation, "
        "and 390/768/1024/1440 layouts.\\n"
    )
    context.close()
    browser.close()
