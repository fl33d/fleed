#!/usr/bin/env python3
"""Static assertions for the fleed.app draft-loop claims (Draft 2-4).

Run: python3 scripts/verify-draft-loop.py
Checks token contrast (>=4.5:1), hairline removal overrides, viewer
letterbox rules, tilt guards, and the no-green rule. Pure stdlib.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CSS = (ROOT / "public" / "portal-enhancements.css").read_text()
JS = (ROOT / "public" / "portal-enhancements.js").read_text()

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


# Last definition wins, mirroring the cascade across the two :root blocks.
variables = {}
for name, value in re.findall(r"(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,8})", CSS):
    variables[name] = value

backgrounds = {
    "--t3-canvas": variables.get("--t3-canvas", "#EDEAF4"),
    "--paper": variables.get("--paper", "#F7F7F8"),
    "white": "#FFFFFF",
    "--t3-lav-soft": variables.get("--t3-lav-soft", "#E7E5F3"),
}
for token in ("--muted", "--subtle", "--t3-muted", "--t3-lav-deep"):
    value = variables.get(token, "")
    ratios = {bg: round(contrast(value, bgv), 2) for bg, bgv in backgrounds.items()} if value else {}
    check(f"{token} contrast >=4.5:1 on all backgrounds",
          bool(value) and all(r >= 4.5 for r in ratios.values()),
          f"{value} {ratios}")

for selector, prop in [
    (r"\.topbar\{[^}]*border-bottom-color:transparent", "topbar line out"),
    (r"\.intro\{border-bottom-color:transparent\}", "intro line out"),
    (r"\.section-heading\{border-bottom-color:transparent\}", "section-heading line out"),
    (r"\.project\{border-bottom-color:transparent\}", "project line out"),
    (r"\.footer\{border-top-color:transparent\}", "footer line out"),
    (r"\.intro-bottom\{border-top-color:transparent\}", "intro-bottom line out"),
    (r"\.viewer-top\{border-bottom-color:transparent\}", "viewer-top line out"),
    (r"\.viewer-bottom\{border-top-color:transparent\}", "viewer-bottom line out"),
    (r"\.search-top\{border-bottom-color:transparent\}", "search-top line out"),
    (r"\.search-foot\{border-top-color:transparent\}", "search-foot line out"),
]:
    check(prop, re.search(selector, CSS) is not None)

check("viewer stage is flex (letterbox)", ".viewer-stage{display:flex" in CSS)
check("exactly one .viewer-stage img rule", CSS.count(".viewer-stage img{") == 1,
      f"count={CSS.count('.viewer-stage img{')}")
check("no permanent will-change", "will-change" not in CSS)
check("tilt reduced-motion guard in JS", "prefers-reduced-motion" in JS)
check("tilt fine-pointer guard in JS", '"(pointer: fine)"' in JS)

green = []
for hexc in re.findall(r"#([0-9a-fA-F]{6})\b", CSS + JS):
    r, g, b = (int(hexc[i:i + 2], 16) for i in (0, 2, 4))
    if g > r + 20 and g > b + 20:
        green.append("#" + hexc)
check("no green-dominant hex", not green, ", ".join(sorted(set(green))))

print(f"\nFAILURES: {len(failures)}")
sys.exit(1 if failures else 0)
