from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os

BASE = os.environ.get("FLEED_URL", "http://127.0.0.1:8765")
OUT = Path("visual-review")
OUT.mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))

    response = page.goto(BASE, wait_until="networkidle")
    assert response and response.status == 200
    expect(page.locator("h1")).to_have_text("fleed")
    expect(page.locator(".lead")).to_have_text("a few things I’m building.")
    expect(page.locator(".projects li")).to_have_count(3)

    expected = {
        "folio": ("https://folio.fleed.app", "a simple portfolio builder."),
        "studeed": ("https://study.fleed.app", "gcse maths revision."),
        "pergus": ("https://github.com/fl33d/pergus", "a home for different ai models."),
    }
    for name, (href, description) in expected.items():
        row = page.locator(".projects li").filter(has=page.get_by_text(name, exact=True))
        expect(row.locator("strong")).to_have_text(name)
        expect(row.locator(".desc")).to_have_text(description)
        expect(row.locator(".links a").first).to_have_attribute("href", href)

    # The dock opens on hover and every button uses the same hover treatment.
    dock = page.locator("#side-nav")
    dock.hover()
    page.wait_for_timeout(450)
    dimensions = dock.evaluate(
        "(el) => ({width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height})"
    )
    assert dimensions["width"] >= 38 and dimensions["height"] >= 170, dimensions

    button_ids = ["#nav-add", "#nav-draw", "#nav-connect", "#nav-customise", "#nav-delete"]
    previous = None
    for button_id in button_ids:
        button = page.locator(button_id)
        button.hover()
        page.wait_for_timeout(220)
        state = button.evaluate(
            "(el) => ({background: getComputedStyle(el).backgroundColor, border: getComputedStyle(el).borderColor})"
        )
        assert state["background"] == "rgba(255, 255, 255, 0.15)", (button_id, state)
        assert state["border"] == "rgba(255, 255, 255, 0.28)", (button_id, state)
        if previous:
            previous_state = page.locator(previous).evaluate(
                "(el) => getComputedStyle(el).backgroundColor"
            )
            assert previous_state == "rgba(0, 0, 0, 0)", (previous, previous_state)
        previous = button_id

    # Pressing is brief; a selected tool keeps the same highlight after release.
    draw = page.locator("#nav-draw")
    draw.hover()
    page.mouse.down()
    page.wait_for_timeout(45)
    pressed_transform = draw.evaluate("(el) => getComputedStyle(el).transform")
    assert pressed_transform not in ("none", "matrix(1, 0, 0, 1, 0, 0)"), pressed_transform
    page.mouse.up()
    draw.click()
    expect(draw).to_have_attribute("aria-pressed", "true")
    expect(draw).to_have_class("nav-item active")
    expect(page.locator("#draw-overlay")).to_have_class("draw-overlay active")

    # Draw and connect are exclusive; selecting connect turns drawing off.
    connect = page.locator("#nav-connect")
    connect.click()
    expect(connect).to_have_attribute("aria-pressed", "true")
    expect(connect).to_have_class("nav-item active")
    expect(draw).to_have_attribute("aria-pressed", "false")
    assert not draw.evaluate("(el) => el.classList.contains('active')")
    assert not page.locator("#draw-overlay").evaluate("(el) => el.classList.contains('active')")

    connect.click()
    expect(connect).to_have_attribute("aria-pressed", "false")
    assert not connect.evaluate("(el) => el.classList.contains('active')")

    # The tones button stays selected only while its popover is open.
    customise = page.locator("#nav-customise")
    customise.click()
    expect(customise).to_have_attribute("aria-expanded", "true")
    expect(customise).to_have_class("nav-item active")
    expect(page.locator("#tone-popover")).to_have_class("tone-popover open")
    page.locator(".tone-btn").first.click()
    expect(customise).to_have_attribute("aria-expanded", "false")
    assert not customise.evaluate("(el) => el.classList.contains('active')")

    # Add and clear are momentary actions, not persistent selected states.
    dock.hover()
    page.wait_for_timeout(450)
    add = page.locator("#nav-add")
    add.click()
    expect(page.locator(".idea-note")).to_have_count(4)
    assert not add.evaluate("(el) => el.classList.contains('active')")
    clear = page.locator("#nav-delete")
    clear.click()
    expect(page.locator(".idea-note")).to_have_count(0)
    assert not clear.evaluate("(el) => el.classList.contains('active')")

    # Verify narrow and wide layouts stay within the viewport.
    for width in (320, 390, 768, 1024, 1440):
        page.set_viewport_size({"width": width, "height": 900})
        page.wait_for_timeout(80)
        metrics = page.evaluate(
            "() => ({body: document.body.scrollWidth, document: document.documentElement.scrollWidth, viewport: document.documentElement.clientWidth})"
        )
        assert metrics["body"] <= width + 1 and metrics["document"] <= width + 1, (width, metrics)
        if width == 1440:
            page.screenshot(path=str(OUT / "fleed-dock.png"), full_page=True)

    assert not errors, "browser errors: " + " | ".join(errors)
    (OUT / "results.txt").write_text(
        "PASS: concise project list, dock hover on all five buttons, press animation, "
        "exclusive draw/connect states, tone popover state, momentary actions and responsive layouts.\n"
    )
    context.close()
    browser.close()
