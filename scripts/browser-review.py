from __future__ import annotations

import json
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE_URL = "http://127.0.0.1:8765"
VIEWPORTS = (390, 768, 1024, 1440)
OUTPUT = Path("visual-review")
OUTPUT.mkdir(exist_ok=True)

errors: list[str] = []
results: dict[str, object] = {"viewports": {}, "interactions": [], "console_errors": errors}

def check(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)

with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    page = browser.new_page(viewport={"width": 1440, "height": 960}, device_scale_factor=1)
    page.on("pageerror", lambda error: errors.append("pageerror: " + str(error)))
    page.on("console", lambda message: errors.append("console: " + message.text) if message.type == "error" else None)
    page.on("requestfailed", lambda request: errors.append("request failed: " + request.url))

    response = page.goto(BASE_URL, wait_until="networkidle")
    check(response is not None and response.ok, "portal did not load successfully")
    page.wait_for_selector("#projects-title")
    check(page.locator(".product-section").count() == 3, "expected exactly three product sections")
    check(page.locator(".project-dock .dock-item").count() == 3, "expected three project dock links")
    check(page.locator("#fleed .preview-frame").count() == 1, "fleed preview is missing")
    check(page.locator("#studeed .preview-frame").count() == 1, "studeed preview is missing")
    check(page.locator("#code .preview-frame").count() == 1, "code preview is missing")

    expected_links = {
        "#fleed .product-link": "https://folio.fleed.app/",
        "#studeed .product-link": "https://study.fleed.app/",
        "#code .product-link": "https://github.com/fl33d/fleedai",
    }
    for selector, expected in expected_links.items():
        check(page.locator(selector).get_attribute("href") == expected, f"wrong destination for {selector}")

    check(page.locator("img").count() == 0, "unexpected image element; product visuals should use available assets or authored interface components")
    # Code syntax is intentionally not prose; exclude the code sample from the UI-copy check.
    body_copy = page.locator("body").inner_text()
    code_sample = page.locator("#code-lines").inner_text()
    visible_ui_copy = body_copy.replace(code_sample, "").lower()
    for prohibited in ("portfolio builder", "learning platform", "ai development environment", "in development"):
        check(prohibited not in visible_ui_copy, f"obsolete descriptor still present: {prohibited}")
    check(body_copy.replace(code_sample, "") == visible_ui_copy, "visible interface copy must be lowercase")

    # Product navigation must scroll between sections instead of hiding the other products.
    page.locator('.dock-item[data-project="studeed"]').click()
    page.wait_for_timeout(100)
    check(page.url.endswith("#studeed"), "studeed dock link did not navigate to its section")
    page.wait_for_function(
        """() => document.querySelector('.dock-item[data-project="studeed"]').getAttribute("aria-current") === "page" """,
        timeout=2000
    )
    check(page.locator('.dock-item[data-project="studeed"]').get_attribute("aria-current") == "page", "studeed dock state did not update")

    page.locator('.dock-item[data-project="code"]').click()
    page.wait_for_timeout(100)
    check(page.url.endswith("#code"), "code dock link did not navigate to its section")
    page.wait_for_function(
        """() => document.querySelector('.dock-item[data-project="code"]').getAttribute("aria-current") === "page" """,
        timeout=2000
    )
    check(page.locator('.dock-item[data-project="code"]').get_attribute("aria-current") == "page", "code dock state did not update")
    results["interactions"].append("project dock navigation and active state")

    # Fleed preview controls.
    page.locator('.folio-page[data-folio-page="work"]').click()
    check("work worth" in page.locator("#folio-headline").inner_text().lower(), "folio page control did not change the preview")
    page.locator('.mock-tab[data-folio-mode="style"]').click()
    check(page.locator("#folio-app").get_attribute("data-mode") == "style", "folio style mode did not activate")
    page.locator('#folio-type-toggle').click()
    check(page.locator("#folio-site").get_attribute("data-type") == "sans", "folio type toggle did not change the type")
    page.locator('.colour-swatch[data-palette="clay"]').click()
    check(page.locator("#folio-app").get_attribute("data-palette") == "clay", "folio palette control did not work")
    page.locator('.layout-option[data-layout="wide"]').click()
    check(page.locator("#folio-site").get_attribute("data-layout") == "wide", "folio layout control did not work")
    results["interactions"].append("folio page, mode, type, palette and layout controls")

    # StudeeD subject, hint and question controls.
    page.locator('.subject-chip[data-subject="english"]').click()
    check("language" in page.locator("#study-unit").inner_text().lower(), "studeed subject switch did not update question content")
    page.locator("#study-question-hint").click()
    check(page.locator("#study-question-hint").get_attribute("aria-expanded") == "true", "studeed hint did not open")
    check(not page.locator("#study-question-hint-copy").is_hidden(), "studeed hint copy remains hidden")
    previous_question = page.locator("#study-question-title").inner_text()
    page.locator("#study-next").click()
    check(page.locator("#study-question-title").inner_text() != previous_question, "studeed next-question control did not advance")
    page.locator('.subject-chip[data-subject="maths"]').click()
    check("number" in page.locator("#study-unit").inner_text().lower(), "studeed maths subject did not restore")
    results["interactions"].append("studeed subject switching, hints and question progression")

    # Code preview controls.
    page.locator('.code-file[data-code-file="styles"]').click()
    check(page.locator("#code-tab-name").inner_text() == "styles.css", "code file selector did not change the editor")
    page.locator(".assistant-menu").click()
    check(page.locator("#code-app").evaluate("(node) => node.classList.contains('assistant-hidden')"), "code workflow panel did not collapse")
    page.locator(".assistant-menu").click()
    check(not page.locator("#code-app").evaluate("(node) => node.classList.contains('assistant-hidden')"), "code workflow panel did not reopen")
    check(page.locator(".workflow-step").count() == 4, "code task workflow should show plan, workers, critique and synthesis")
    results["interactions"].append("code file selection and workflow panel")

    # The hidden idea board remains available and stores notes locally.
    for _ in range(5):
        page.locator("#projects-title").click()
    check(not page.locator("#idea-board").is_hidden(), "five title clicks did not open the idea board")
    page.locator("#board-add").click()
    check(page.locator(".idea-note").count() == 1, "idea board did not create a note")
    page.locator(".note-body").fill("browser review note")
    check(page.evaluate("localStorage.getItem('fleed-idea-board-v1') || ''").find("browser review note") >= 0, "idea board note was not saved locally")
    page.locator("#board-close").click()
    check(page.locator("#idea-board").is_hidden(), "idea board did not close")
    results["interactions"].append("hidden idea board, note creation and local persistence")

    # Full-page responsive review, with StudeeD column alignment checked at desktop widths.
    for width in VIEWPORTS:
        page.set_viewport_size({"width": width, "height": 960})
        page.goto(BASE_URL, wait_until="networkidle")
        page.wait_for_timeout(150)
        metrics = page.evaluate("""() => {
          const rect = (selector) => {
            const node = document.querySelector(selector);
            if (!node) return null;
            const r = node.getBoundingClientRect();
            return {left:r.left, right:r.right, top:r.top, bottom:r.bottom, width:r.width, height:r.height};
          };
          const studyPanels = [".study-sidebar", ".study-main", ".study-progress"]
            .map((selector) => rect("#studeed " + selector))
            .filter(Boolean);
          return {
            viewport: innerWidth,
            documentWidth: document.documentElement.scrollWidth,
            bodyWidth: document.body.scrollWidth,
            hero: rect(".hero"),
            folio: rect("#fleed .preview-frame"),
            studyIntro: rect("#studeed .study-intro"),
            studyFrame: rect("#studeed .preview-frame"),
            studyPanels,
            studyPanelDisplay: getComputedStyle(document.querySelector("#studeed .study-progress")).display,
            dockDisplay: getComputedStyle(document.querySelector(".project-dock")).display,
            code: rect("#code .preview-frame")
          };
        }""")
        check(metrics["documentWidth"] <= width + 1, f"horizontal document overflow at {width}px: {metrics['documentWidth']}")
        check(metrics["bodyWidth"] <= width + 1, f"horizontal body overflow at {width}px: {metrics['bodyWidth']}")
        if width <= 1100:
            check(metrics["dockDisplay"] == "none", f"floating dock must not cover tablet/mobile previews at {width}px")
        else:
            check(metrics["dockDisplay"] != "none", "desktop project dock should remain available")
        check(metrics["folio"]["width"] > 0 and metrics["studyFrame"]["width"] > 0 and metrics["code"]["width"] > 0, f"a product preview is missing at {width}px")
        check(abs(metrics["studyIntro"]["left"] - metrics["studyFrame"]["left"]) <= 1.5, f"studeed heading and preview left edges drift at {width}px")
        if width > 760:
            bottoms = [panel["bottom"] for panel in metrics["studyPanels"]]
            check(max(bottoms) - min(bottoms) <= 1.5, f"studeed workspace columns do not share a bottom edge at {width}px: {bottoms}")
        else:
            check(metrics["studyPanelDisplay"] == "none", f"studeed progress rail should collapse on mobile at {width}px")
        # Trigger every intentional scroll reveal before capturing a full-page image.
        for selector in (
            ".hero-copy", ".hero-index",
            "#fleed .product-copy", "#fleed .product-visual",
            "#studeed .study-intro", "#studeed .product-visual",
            "#code .product-visual", "#code .code-intro"
        ):
            target = page.locator(selector)
            target.scroll_into_view_if_needed()
            page.wait_for_timeout(700)
        page.locator('.dock-item[data-project="folio"]').click()
        page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
        page.wait_for_timeout(700)
        page.screenshot(path=str(OUTPUT / f"portal-{width}.png"), full_page=True, animations="disabled")
        results["viewports"][str(width)] = metrics

    # Motion preference must leave the page usable without animated scrolling.
    page.emulate_media(reduced_motion="reduce")
    check(page.evaluate("getComputedStyle(document.documentElement).scrollBehavior") == "auto", "reduced-motion mode should disable smooth scrolling")
    results["interactions"].append("reduced-motion preference")

    check(not errors, "browser emitted errors: " + json.dumps(errors, ensure_ascii=False))
    browser.close()

(OUTPUT / "results.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
print(json.dumps(results, indent=2))
