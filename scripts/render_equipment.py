#!/usr/bin/env python3
"""
3-Angle Equipment Inspection Renderer for Kraft White Liquor Plant (plant.html).
Renders any single equipment tag or all 19 equipment modules from 3 deterministic angles:
  1) Hero 3/4 Isometric
  2) Cutaway / Elevation View
  3) Close-Up Mechanical / Nozzle / Drive Detail
Outputs individual PNGs AND a crisp 1920x540 labeled 3-panel contact sheet: shots/<tag>_3view.png
"""
import argparse
import datetime
import functools
import http.server
import os
import sys
import threading
import time
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

BASE_DIR = Path(__file__).resolve().parent.parent
SITE_DIR = BASE_DIR / "site"
HTML_PATH = SITE_DIR / "index.html"
SHOTS_DIR = BASE_DIR / "shots"
RENDERS_DIR = BASE_DIR / "renders"

# 3 deterministic inspection angles [hero, cutaway/side, detail] for every equipment module
EQUIPMENT_VIEWS = {
    "TK-051": {
        "cutaway": True,
        "angles": [
            ("Hero 3/4",         [-47.0, 14.0,  2.0], [-37.2,  6.5, -11.8]),
            ("Cutaway Internals",[-37.2,  8.5,  3.5], [-37.2,  6.0, -11.8]),
            ("AG-051A/B & Roof", [-28.0,  5.5, -3.0], [-33.5,  2.2, -10.5]),
        ],
    },
    "XF-051A/B": {
        "cutaway": True,
        "angles": [
            ("Hero 3/4",         [-19.5, 11.5, -1.5], [-27.2,  5.6, -10.2]),
            ("Cutaway Socks",    [-27.2,  6.8, -1.2], [-27.2,  5.4,  -7.2]),
            ("Dome/Bolts/Aux",   [-21.2,  9.5, -4.5], [-27.2,  8.2,  -8.2]),
        ],
    },
    "CF-051A/B": {
        "cutaway": True,
        "angles": [
            ("Hero 3/4",         [-28.0,  9.5,  1.2], [-37.3,  4.2,   9.0]),
            ("Cutaway Bowls",    [-35.0,  7.6,  5.2], [-37.3,  5.3,   9.0]),
            ("Ground Tanks/Skip",[-45.0,  4.5, 16.5], [-37.5,  2.2,  10.0]),
        ],
    },
    "TK-102": {
        "cutaway": True,
        "angles": [
            ("Hero 3/4",         [-58.5, 13.5,  0.5], [-49.5,  6.2, -12.2]),
            ("Cutaway Internals",[-49.5,  8.0,  2.5], [-49.5,  6.0, -12.2]),
            ("P-102A/B & Roof",  [-42.5,  3.6, -1.5], [-47.2,  1.5,  -6.2]),
        ],
    },
    "TK-101": {
        "cutaway": True,
        "angles": [
            ("Hero 3/4",         [-25.0, 14.5,  1.0], [-15.2,  7.0, -12.0]),
            ("Cutaway Internals",[-15.2,  8.8,  3.5], [-15.2,  6.5, -12.0]),
            ("P-101A/B & Manway",[-5.5,   3.2, -2.5], [-10.0,  1.5,  -7.0]),
        ],
    },
    "E-101": {
        "cutaway": True,
        "angles": [
            ("Hero 3/4",         [-8.2,   3.4, -2.5], [-4.2,   1.5,  -6.6]),
            ("Cutaway Tubes",    [-4.2,   2.2, -2.8], [-4.2,   1.45, -6.6]),
            ("TCV-101 & V-101",  [-0.8,   2.6, -3.4], [-4.2,   1.45, -6.6]),
        ],
    },
    "BN-201": {
        "cutaway": True,
        "angles": [
            ("Hero 3/4",         [-23.0, 21.5,  7.5], [-15.4, 16.8,  15.6]),
            ("Cutaway Silo",     [-15.4, 17.5,  7.5], [-15.4, 16.5,  15.6]),
            ("Feeder & Baghouse",[-10.2, 15.2, 10.5], [-15.4, 13.6,  13.8]),
        ],
    },
    "SL-201": {
        "cutaway": True,
        "angles": [
            ("Hero 3/4",         [-23.5, 14.5,  1.8], [-15.4, 10.5,  10.8]),
            ("Cutaway Slaker",   [-15.4, 11.8,  2.5], [-15.4, 10.5,  10.8]),
            ("Classifier/Scrub", [-10.0, 14.8,  4.2], [-15.4, 11.5,   9.5]),
        ],
    },
    "R-301": {
        "cutaway": True,
        "angles": [
            ("Hero 3/4",         [-15.0, 13.5, -1.0], [  1.5,  5.5,  10.8]),
            ("Cutaway Cascade",  [  1.5,  7.5, -3.5], [  1.5,  5.2,  10.8]),
            ("Bridge & P-301",   [ 14.5,  9.5,  1.2], [  7.5,  4.5,   8.5]),
        ],
    },
    "FL-401A": {
        "cutaway": True,
        "angles": [
            ("Hero 3/4",         [ 14.8, 12.2, -0.5], [  8.2,  9.6,  -6.8]),
            ("Cutaway Discs",    [  8.2, 10.8, -1.2], [  8.2,  9.5,  -6.8]),
            ("Drive & CPR End",  [  2.8, 11.2, -2.5], [  8.2,  9.5,  -6.8]),
        ],
    },
    "V-402A/B": {
        "cutaway": True,
        "angles": [
            ("Hero 3/4",         [ -2.2,  4.8, -1.2], [  7.2,  2.1,  -9.2]),
            ("Cutaway V402/404", [  6.5,  3.2, -0.8], [  6.5,  2.0,  -6.8]),
            ("V-401 & TK-402/3", [ 19.2,  4.2, -3.5], [ 13.0,  2.0,  -9.5]),
        ],
    },
    "TK-501": {
        "cutaway": True,
        "angles": [
            ("Hero 3/4",         [ 38.0, 15.5,  1.5], [ 25.5,  7.5, -12.2]),
            ("Cutaway Internals",[ 25.5,  9.5,  4.5], [ 25.5,  7.0, -12.2]),
            ("P-501 & AT-501",   [ 17.5,  3.5,  0.5], [ 24.5,  1.8,  -5.5]),
        ],
    },
    "TK-601": {
        "cutaway": True,
        "angles": [
            ("Hero 3/4",         [ 36.5, 14.5, -1.5], [ 24.5,  6.8,  11.2]),
            ("Cutaway Rake",     [ 24.5,  8.5, -3.5], [ 24.5,  6.5,  11.2]),
            ("Bridge & P-601",   [ 18.0,  9.0, 21.5], [ 24.5,  5.5,  14.5]),
        ],
    },
    "FL-701": {
        "cutaway": True,
        "angles": [
            ("Hero 3/4",         [ 23.0, 12.2, 16.5], [ 31.2,  8.5,  24.4]),
            ("Cutaway Discs",    [ 31.2, 10.6, 18.5], [ 31.2,  8.5,  24.4]),
            ("VP-701 & SC-701",  [ 24.5,  4.5, 18.2], [ 29.5,  2.5,  24.4]),
        ],
    },
    "FD-701": {
        "cutaway": True,
        "angles": [
            ("Hero 3/4",         [ 24.0, 20.5, 16.0], [ 36.2, 13.0,  31.0]),
            ("Cutaway Cyclones", [ 36.5, 17.5, 43.0], [ 36.5, 14.5,  31.0]),
            ("Fluffer & Ducts",  [ 28.0, 11.2, 22.0], [ 35.5,  9.5,  30.5]),
        ],
    },
    "ESP-701": {
        "cutaway": True,
        "angles": [
            ("Hero 3/4",         [ 37.5, 14.5, 48.0], [ 47.0,  8.5,  31.0]),
            ("Cutaway Plates",   [ 44.5,  7.5, 42.5], [ 44.5,  6.5,  31.0]),
            ("FN-701 & ST-701",  [ 57.0, 12.0, 45.5], [ 52.0, 10.0,  31.0]),
        ],
    },
    "KL-801": {
        "cutaway": True,
        "angles": [
            ("Hero 52m Kiln",    [  4.0, 18.0, 58.0], [  6.0,  6.2,  31.0]),
            ("Cutaway Flame/Bed",[ -6.0,  8.5, 42.5], [ -6.0,  5.5,  31.0]),
            ("DR-801 & LimeCool",[-14.5,  7.5, 42.0], [ -6.5,  4.5,  31.0]),
        ],
    },
    "FH-801": {
        "cutaway": True,
        "angles": [
            ("Hero 3/4",         [-32.0,  9.2, 40.5], [-23.0,  4.2,  31.0]),
            ("Cutaway CR-801",   [-21.8,  3.2, 37.5], [-21.8,  2.2,  31.0]),
            ("Burner & Fuel",    [-29.2,  6.0, 35.2], [-25.0,  4.5,  31.0]),
        ],
    },
    "BN-901": {
        "cutaway": True,
        "angles": [
            ("Hero 3/4",         [-36.0, 18.0, 34.5], [-21.5, 11.0,  21.5]),
            ("Cutaway Bins/BE",  [-23.0, 12.5, 34.5], [-22.5, 10.5,  22.5]),
            ("CV-901 & BL-902",  [-10.5, 14.5, 29.0], [-18.5, 11.5,  20.5]),
        ],
    },
    "PR-100": {
        "cutaway": False,
        "angles": [
            ("Pipe Rack Spine",  [-35.0,  9.5,  6.0], [-10.0,  5.5,  -1.0]),
            ("Rack Bents & Elb", [-12.0,  8.0,  4.5], [  4.0,  5.2,  -1.0]),
            ("Valves & Headers", [ 12.0,  7.5,  5.0], [ 24.0,  4.5,  -2.0]),
        ],
    },
    "ST-100": {
        "cutaway": False,
        "angles": [
            ("Platforms Hero",   [-24.0, 16.5,  4.0], [-14.0,  9.5,  11.5]),
            ("Stairs & Cages",   [  0.0, 14.0,  2.0], [  8.0,  8.5,  -7.5]),
            ("Kiln & Dryer Deck",[ 36.0, 12.0,  4.0], [ 42.0,  6.5,  14.0]),
        ],
    },
    "IC-100": {
        "cutaway": False,
        "angles": [
            ("Instruments & DCS",[-18.0,  6.5,  2.0], [-10.0,  2.5,  -7.0]),
            ("Safety Showers",   [ -6.0,  5.5, 16.0], [  2.0,  2.5,  10.8]),
            ("Field Panels",     [ 18.0,  6.5,  4.0], [ 25.0,  2.5,  -6.0]),
        ],
    },
}


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_site_server():
    handler = functools.partial(QuietHandler, directory=str(SITE_DIR))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def save_under_500kb(img, out_path):
    out_path = Path(out_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_path, optimize=True)
    if out_path.stat().st_size <= 495_000:
        return out_path
    # Quantize to 256-color palette PNG (keeps crisp CAD edges, stays ~220-380 KB)
    q = img.quantize(colors=256, method=Image.Quantize.MEDIANCUT)
    q.save(out_path, optimize=True)
    if out_path.stat().st_size <= 495_000:
        return out_path
    # Fallback: resize slightly to guarantee < 500 KB
    w, h = img.size
    small = img.resize((int(w * 0.8), int(h * 0.8)), Image.Resampling.LANCZOS).quantize(colors=256, method=Image.Quantize.MEDIANCUT)
    small.save(out_path, optimize=True)
    return out_path


def stitch_three(img_paths, labels, tag, out_path):
    imgs = [Image.open(p).convert("RGB") for p in img_paths]
    w, h = imgs[0].size
    canvas = Image.new("RGB", (w * 3 + 8, h + 34), (15, 23, 42))
    draw = ImageDraw.Draw(canvas)
    for idx, (im, lbl) in enumerate(zip(imgs, labels)):
        x0 = idx * (w + 4)
        canvas.paste(im, (x0, 34))
        draw.text((x0 + 10, 9), f"{tag} — {idx + 1}/3: {lbl}", fill=(226, 232, 240))
    save_under_500kb(canvas, out_path)


def render_tags(tags, save_render=False, score=None, date_str=None):
    SHOTS_DIR.mkdir(parents=True, exist_ok=True)
    httpd, port = start_site_server()
    url = f"http://127.0.0.1:{port}/index.html"
    errors = []

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path="/usr/bin/google-chrome",
                headless=True,
                args=[
                    "--use-gl=angle", "--use-angle=swiftshader",
                    "--enable-webgl", "--ignore-gpu-blocklist", "--no-sandbox",
                ],
            )
            page = browser.new_page(viewport={"width": 640, "height": 480})
            page.on("pageerror", lambda e: errors.append(f"PAGEERROR: {e}"))
            page.on("console", lambda m: errors.append(f"CONSOLE_ERR: {m.text}") if m.type == "error" else None)

            page.goto(url, wait_until="domcontentloaded", timeout=30000)
            page.wait_for_function("() => !!window.__factoryViewer", timeout=25000)

            page.evaluate("""() => {
              for (const id of ['app-header', 'pfd-bar', 'sidebar', 'hint-pill']) {
                const el = document.getElementById(id);
                if (el) el.style.display = 'none';
              }
              const v = window.__factoryViewer;
              v.setPlaying(false);
              v.setShowTags(false);
              v.setLodMode('ultra');
              window.dispatchEvent(new Event('resize'));
            }""")
            time.sleep(0.5)

            for tag in tags:
                cfg = EQUIPMENT_VIEWS[tag]
                safe = tag.replace("/", "_").replace(" ", "_")
                page.evaluate("""(arg) => {
                  const v = window.__factoryViewer;
                  v.setCutawayAll(false);
                  if (arg.cutaway) {
                    if (arg.tag === 'CF-051A/B') {
                      v.toggleUnitCutaway('CF-051A');
                      v.toggleUnitCutaway('CF-051B');
                    } else {
                      v.toggleUnitCutaway(arg.tag);
                    }
                  }
                }""", {"tag": tag, "cutaway": cfg["cutaway"]})

                paths, labels = [], []
                for i, (lbl, pos, target) in enumerate(cfg["angles"], 1):
                    page.evaluate(
                        "([p, t]) => { window.__factoryViewer.setCamera(p, t); }",
                        [pos, target],
                    )
                    time.sleep(0.18)
                    out_single = SHOTS_DIR / f"{safe}_{i}.png"
                    page.locator("#viewport").screenshot(path=str(out_single))
                    paths.append(out_single)
                    labels.append(lbl)

                sheet = SHOTS_DIR / f"{safe}_3view.png"
                stitch_three(paths, labels, tag, sheet)
                kb = sheet.stat().st_size / 1024.0
                print(f"RENDERED {tag} -> {sheet} ({kb:.1f} KB)")

                if save_render and score is not None:
                    d = date_str or datetime.date.today().isoformat()
                    rdir = RENDERS_DIR / safe
                    rdir.mkdir(parents=True, exist_ok=True)
                    rpath = rdir / f"{d}_score{score}.png"
                    stitch_three(paths, labels, f"{tag} [score {score}/10]", rpath)
                    rkb = rpath.stat().st_size / 1024.0
                    print(f"SAVED RENDER -> {rpath} ({rkb:.1f} KB)")

            browser.close()
    finally:
        httpd.shutdown()

    real_errs = [e for e in errors if "tailwindcss" not in e and "ERR_INTERNET_DISCONNECTED" not in e]
    if real_errs:
        print("ERRORS_DETECTED:", real_errs, file=sys.stderr)
        sys.exit(2)
    print(f"DONE ({len(tags)} items rendered, 0 console/page errors)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--tag", action="append", help="Equipment tag(s) to render (repeatable)")
    ap.add_argument("--all", action="store_true", help="Render all equipment modules")
    ap.add_argument("--save-render", action="store_true", help="Also save to renders/<tag>/<date>_score<N>.png (<500 KB)")
    ap.add_argument("--score", type=int, default=None, help="Score integer (0-10) for renders/ filename")
    ap.add_argument("--date", type=str, default=None, help="YYYY-MM-DD date override")
    args = ap.parse_args()
    if args.all:
        tags = list(EQUIPMENT_VIEWS.keys())
    elif args.tag:
        tags = args.tag
        for t in tags:
            if t not in EQUIPMENT_VIEWS:
                ap.error(f"Unknown tag '{t}'. Valid: {', '.join(EQUIPMENT_VIEWS)}")
    else:
        ap.error("Provide --tag <TAG> or --all")
    render_tags(tags, save_render=args.save_render, score=args.score, date_str=args.date)


if __name__ == "__main__":
    main()
