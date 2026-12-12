#!/usr/bin/env python3
"""Static assertions for the fleed.app proper fix-up (Draft 1, 2026-12-12).

Run: python3 scripts/verify-proper-fixup.py
Computed-style browser probes remain the primary evidence; these checks
guard the specific cascade/defect repairs from regressing silently.
Pure stdlib.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CSS = (ROOT / "public" / "portal-enhancements.css").read_text()
JS = (ROOT / "public" / "portal-enhancements.js").read_text()
HTML = (ROOT / "public" / "index.html").read_text()

failures = []


def check(name, ok, detail=""):
    print(f"{'PASS' if ok else 'FAIL'} {name}" + (f" ({detail})" if detail else ""))
    if not ok:
        failures.append(name)


def luminance(hexc):
    h = hexc.lstrip("#")
    rgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    rgb = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]


def contrast(a, b):
    l1, l2 = sorted([luminance(a), luminance(b)], reverse=True)
    return (l1 + 0.05) / (l2 + 0.05)


def blend(fg, alpha, bg):
    f = [int(fg.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)]
    b = [int(bg.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)]
    out = [round(f[i] * alpha + b[i] * (1 - alpha)) for i in range(3)]
    return "#" + "".join(f"{c:02x}" for c in out)


# F1: focus ring uses the deep token at the (0,1,1) source rule, not --accent.
m = re.search(r"button:focus-visible,a:focus-visible,input:focus-visible\{outline:2px solid ([^;]+);", CSS)
check("focus outline deep token", bool(m) and m.group(1).strip() == "var(--t3-lav-deep)",
      m.group(1).strip() if m else "rule missing")
check("focus deep contrast >=4.5 on canvas/white",
      contrast("#4C4F8F", "#EDEAF4") >= 4.5 and contrast("#4C4F8F", "#FFFFFF") >= 4.5)

# F2/F3: nav scroll-state + search keyboard state have visible styles.
check("nav is-active styled", re.search(r"\.main-nav a\.is-active\{[^}]*background:var\(--t3-panel\)", CSS) is not None)
check("search is-active uses lav-soft", ".search-result.is-active{background:var(--t3-lav-soft)}" in CSS)
check("search row focus-within ring", ".search-top:focus-within{box-shadow:inset 0 0 0 2px var(--t3-lav-deep)}" in CSS)

# F4: 320px topbar budget rules exist; nav links cannot wrap.
check("nav nowrap", ".main-nav a{white-space:nowrap}" in CSS)
check("420px topbar block", "@media (max-width:420px)" in CSS and ".main-nav{gap:2px;margin-right:6px}" in CSS)
check("mobile nav font >=10px", ".main-nav a{font-size:10px;padding:7px 10px}" in CSS)

# F5: idea board moves focus in, inerts background, restores on close.
# Draft 2 (audit B1/B2): inert every body child except the board (the
# skip-link, z-100, escaped a fixed selector list), wrap Tab at board
# edges, and fall back to #idea-wall-open when open left focus on BODY.
check("board inert helper", "function setBackgroundInert" in JS and "el.inert = inert" in JS)
check("board inerts all but board", "document.body.children" in JS and "el !== board" in JS)
check("board Tab trap", 'event.key === "Tab"' in JS and "focusables.includes(document.activeElement)" in JS)
check("board focuses close on open", 'closeBtn.focus()' in JS)
check("board restore fallback", 'ae !== document.body' in JS and '$("#idea-wall-open")' in JS)
check("board restores focus on close", "boardReturnFocus.isConnected" in JS and "restoreTo.focus()" in JS)

# F6: note placeholder/remove alpha raised (computed below).
alpha_ph = re.search(r"\.note-body:empty:before\{[^}]*rgba\(9,9,11,(\.\d+)\)", CSS)
check("note placeholder alpha >=0.6", bool(alpha_ph) and float(alpha_ph.group(1)) >= 0.6,
      alpha_ph.group(1) if alpha_ph else "missing")
for bg in ("#eeedbd", "#dce6f1", "#f0dfe2", "#e8e8e6"):
    blended = blend("#09090b", 0.65, bg)
    check(f"note placeholder contrast {bg} >=4.5", contrast(blended, bg) >= 4.5,
          f"{blended} {round(contrast(blended, bg), 2)}:1")

# F8: image dimension attributes match natural size; viewer img sized.
check("no stale 1600x900 attrs", 'width="1600"' not in HTML)
check("gallery attrs 1440x900", HTML.count('width="1440" height="900"') == 4,
      f"count={HTML.count(chr(34)+'1440'+chr(34))}")
check("viewer aria-live title", 'id="viewer-title" aria-live="polite"' in HTML)

# F9: technology separators decorative + deep colour.
check("separators aria-hidden", "<span>·</span>" not in HTML and 'aria-hidden="true">·</span>' in HTML)
check("separator deep colour", ".technology-row p span{padding:0 4px;color:var(--t3-lav-deep)}" in CSS)

# F10: window chrome seam removed (both halves).
check("chrome seam out", ".project-visual::before{border-bottom-width:0}" in CSS
      and ".project-visual img{border-top-width:0}" in CSS)

# F7/F11/F12: theme colour, OG dims, search foot size.
check("theme-color canvas", '<meta name="theme-color" content="#EDEAF4">' in HTML)
check("og image dims", 'og:image:width" content="1200"' in HTML and 'og:image:height" content="630"' in HTML)
check("search foot 9px", "font-size:9px}" in CSS and ".search-foot{" in CSS)

green = []
for hexc in re.findall(r"#([0-9a-fA-F]{6})\b", CSS + JS + HTML):
    r, g, b = (int(hexc[i:i + 2], 16) for i in (0, 2, 4))
    if g > r + 20 and g > b + 20:
        green.append("#" + hexc)
check("no green-dominant hex", not green, ", ".join(sorted(set(green))))

print(f"\nFAILURES: {len(failures)}")
sys.exit(1 if failures else 0)
