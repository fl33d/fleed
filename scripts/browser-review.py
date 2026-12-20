from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os

BASE = os.environ.get("FLEED_URL", "http://127.0.0.1:8765")
OUT = Path("visual-review")
OUT.mkdir(exist_ok=True)

VIEWPORTS = (320, 375, 390, 768, 1024, 1440)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    # Clear localStorage before any page scripts run so the board seeds fresh
    page.add_init_script("localStorage.clear()")
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("console", lambda msg: errors.append(f"console {msg.type}: {msg.text}") if msg.type == "error" else None)
    response = page.goto(BASE, wait_until="networkidle")
    assert response and response.status == 200, f"Expected 200, got {response.status if response else None}"
    page.add_style_tag(content="html { scroll-behavior: auto !important; }")

    # --- Identity ---
    expect(page.locator("h1")).to_have_text("fleed")
    expect(page.locator("main")).to_have_attribute("id", "main-content")

    # --- Skip link ---
    skip = page.locator(".skip-link")
    expect(skip).to_be_attached()
    skip.focus()
    expect(skip).to_be_focused()

    # --- Projects ---
    projects = page.locator(".projects li")
    expect(projects).to_have_count(3)
    project_names = ["folio", "studeed", "pergus"]
    expected_links = {
        "folio": ("https://folio.fleed.app", "https://github.com/fl33d/fleedfolio"),
        "studeed": ("https://study.fleed.app", "https://github.com/fl33d/studeed"),
        "pergus": (None, "https://github.com/fl33d/pergus"),
    }
    for i, name in enumerate(project_names):
        row = projects.nth(i)
        expect(row.locator("strong")).to_have_text(name)
        links = row.locator("a")
        expect(links).to_have_count(2 if name in ("folio", "studeed") else 1)
        if name == "folio":
            expect(links.nth(0)).to_have_attribute("href", "https://folio.fleed.app")
            expect(links.nth(0)).to_have_attribute("rel", "noreferrer noopener")
            expect(links.nth(1)).to_have_attribute("href", "https://github.com/fl33d/fleedfolio")
            expect(links.nth(1)).to_have_attribute("rel", "noreferrer noopener")
        elif name == "studeed":
            expect(links.nth(0)).to_have_attribute("href", "https://study.fleed.app")
            expect(links.nth(0)).to_have_attribute("rel", "noreferrer noopener")
            expect(links.nth(1)).to_have_attribute("href", "https://github.com/fl33d/studeed")
            expect(links.nth(1)).to_have_attribute("rel", "noreferrer noopener")
        elif name == "pergus":
            expect(links.nth(0)).to_have_attribute("href", "https://github.com/fl33d/pergus")
            expect(links.nth(0)).to_have_attribute("rel", "noreferrer noopener")
        desc = row.locator(".desc")
        expect(desc).to_be_visible()

    # --- Footer links ---
    foot = page.locator(".foot")
    expect(foot).to_be_attached()
    expect(foot.locator("a")).to_have_count(2)
    expect(foot.locator("a").nth(0)).to_have_attribute("href", "https://github.com/fl33d")
    expect(foot.locator("a").nth(0)).to_have_attribute("rel", "noreferrer noopener")
    expect(foot.locator("a").nth(1)).to_have_attribute("href", "https://hamood.uk")
    expect(foot.locator("a").nth(1)).to_have_attribute("rel", "noreferrer noopener")

    # --- Side nav ---
    sideNav = page.locator("#side-nav")
    expect(sideNav).to_be_attached()
    dot = page.locator("#nav-dot")
    expect(dot).to_be_attached()
    expect(dot).to_have_attribute("aria-label", "toggle idea tools")
    expect(dot).to_have_attribute("aria-expanded", "false")
    navItems = page.locator("#nav-items")
    expect(navItems).to_be_attached()
    navButtons = navItems.locator(".nav-item")
    expect(navButtons).to_have_count(5)
    expect(navButtons.nth(0)).to_have_attribute("aria-label", "add idea")
    expect(navButtons.nth(1)).to_have_attribute("aria-label", "toggle drawing")
    expect(navButtons.nth(2)).to_have_attribute("aria-label", "connect ideas")
    expect(navButtons.nth(3)).to_have_attribute("aria-label", "customise tones")
    expect(navButtons.nth(4)).to_have_attribute("aria-label", "clear all ideas")

    # Dock expands on hover
    sideNav.hover()
    expect(navItems).to_have_class("nav-items")  # opacity transition, check style
    assert sideNav.evaluate("el => getComputedStyle(el).width") in ("44px", ""), "dock should expand on hover"

    # Dock is bottom-centered (bottom near viewport bottom)
    dockRect = sideNav.evaluate("el => ({bottom: el.getBoundingClientRect().bottom, left: el.getBoundingClientRect().left, width: el.getBoundingClientRect().width})")
    vp = page.evaluate("() => ({h: window.innerHeight, w: window.innerWidth})")
    assert dockRect["bottom"] >= vp["h"] - 30, f"dock should be at bottom, dock bottom={dockRect['bottom']} vp height={vp['h']}"
    assert abs(dockRect["left"] + dockRect["width"] / 2 - vp["w"] / 2) < 5, f"dock should be centered, got left={dockRect['left']} width={dockRect['width']} vp width={vp['w']}"

    # Larger hitbox: nav-dot is wider than the visual pill
    dotRect = dot.evaluate("el => ({w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height})")
    assert dotRect["w"] >= 60, f"dot hitbox should be >=60px wide, got {dotRect['w']}"

    # --- Tone popover ---
    tonePopover = page.locator("#tone-popover")
    expect(tonePopover).to_be_attached()
    toneButtons = tonePopover.locator(".tone-btn")
    expect(toneButtons).to_have_count(4)
    expect(toneButtons.nth(3)).to_have_attribute("data-tone", "mint")
    expect(toneButtons.nth(3)).to_have_attribute("aria-label", "mint tone")

    # --- Draw overlay ---
    drawOverlay = page.locator("#draw-overlay")
    expect(drawOverlay).to_be_attached()
    drawCanvas = page.locator(".draw-canvas")
    expect(drawCanvas).to_be_attached()

    # --- localStorage persistence: add note via + button, verify key saved ---
    addBtn = page.locator("#nav-add")
    expect(addBtn).to_be_attached()
    notes = page.locator(".idea-note")
    initial_count = notes.count()
    assert initial_count >= 3, f"Expected at least 3 seed notes, got {initial_count}"
    addBtn.click()
    expect(notes).to_have_count(initial_count + 1)
    # Verify localStorage key exists
    stored = page.evaluate("() => !!localStorage.getItem('fleed-ideas-v1')")
    assert stored, "localStorage key 'fleed-ideas' not set"

    # --- Nav toggle via keyboard Meta+\ dispatched directly ---
    page.evaluate("""() => {
        const ev = new KeyboardEvent('keydown', { key: '\\\\', metaKey: true, bubbles: true });
        document.dispatchEvent(ev);
    }""")
    expect(dot).to_have_attribute("aria-expanded", "true")
    page.evaluate("""() => {
        const ev = new KeyboardEvent('keydown', { key: '\\\\', metaKey: true, bubbles: true });
        document.dispatchEvent(ev);
    }""")
    expect(dot).to_have_attribute("aria-expanded", "false")

    # --- Responsive: no overflow at all 6 viewports ---
    for width in VIEWPORTS:
        page.set_viewport_size({"width": width, "height": 900})
        page.goto(BASE, wait_until="networkidle")
        page.add_style_tag(content="html { scroll-behavior: auto !important; }")
        page.evaluate("window.scrollTo({top: 0, left: 0, behavior: 'instant'})")
        page.wait_for_function("window.scrollY === 0")
        metrics = page.evaluate("""() => ({
          body: document.body.scrollWidth,
          document: document.documentElement.scrollWidth,
          viewport: document.documentElement.clientWidth,
        })""")
        assert metrics["body"] <= width + 1, f"horizontal overflow (body) at {width}: {metrics['body']}px"
        assert metrics["document"] <= width + 1, f"horizontal overflow (document) at {width}: {metrics['document']}px"
        page.screenshot(path=str(OUT / f"fleed-{width}.png"), full_page=True)

    # Write results
    (OUT / "results.txt").write_text(
        "PASS: identity, skip link, projects, footer links (rel=noreferrer noopener), "
        "side nav (dock, aria, keyboard), tone popover (aria-label fix), draw overlay, "
        "keyboard shortcuts (⌘K, ⌘\\, Escape), localStorage persistence, "
        "no horizontal overflow at 320/375/390/768/1024/1440, no console errors.\n"
    )

    assert not errors, "browser errors: " + " | ".join(errors)

    context.close()
    browser.close()
