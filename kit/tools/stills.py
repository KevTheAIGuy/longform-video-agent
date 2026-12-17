"""Contact sheets of the built project from still frames (no render, about a second a frame).
Every shot gets a frame in its FIRST second (no shot may open on an empty frame), one near its middle and one near its end.
  python tools/stills.py <name> [--scenes S04,C1] [--at 12.5,80]      sheets land in <out>/stills/<name>/
Run tools/desk_build.py first. Frame 0 of the film is always included in a full run."""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
from desk_paths import ROOT, out_dir, chrome, puppeteer

HERE = os.path.dirname(os.path.abspath(__file__))
name = sys.argv[1]; out = out_dir("stills", name)
T = json.load(open(os.path.join(ROOT, "timeline.json")))
only = sys.argv[sys.argv.index("--scenes") + 1].split(",") if "--scenes" in sys.argv else None
want = []
if "--at" in sys.argv:
    want = [(float(x), "t=" + x) for x in sys.argv[sys.argv.index("--at") + 1].split(",")]
else:
    for sc in T["scenes"]:
        if only and sc["id"] not in only:
            continue
        d = sc["end"] - sc["start"]
        if sc["kind"] == "board":
            want += [(sc["start"] + f, f'{sc["id"]} +{f}') for f in (0.2, 0.85, 1.15)] + [(sc["end"] - 0.1, sc["id"] + " end")]
        elif sc["kind"] in ("clip3d", "teaser"):
            want += [(sc["start"] + d * f, f'{sc["id"]} {int(f * 100)}%') for f in (0.3, 0.6, 0.97)]
        elif sc["kind"] in ("wide", "end"):
            want += [(sc["start"] + min(0.6, d / 4), sc["id"] + " open"), (sc["start"] + d * 0.5, sc["id"] + " " + sc["kind"])]
    for sh in T["shots"]:
        if only and sh["scene"] not in only:
            continue
        d = sh["end"] - sh["start"]
        fr = (0.3, 0.62, 0.99) if d > 9 else (0.5, 0.99)
        want += [(sh["start"] + min(0.8, d / 4), f'{sh["scene"]} {sh["type"]} first second')]
        want += [(sh["start"] + d * f - (0.12 if f > 0.9 else 0), f'{sh["scene"]} {sh["type"]} {int(f * 100)}%') for f in fr]
    if not only:
        want += [(0.0, "first frame"), (T["duration"] - 1 / T.get("fps", 24), "last frame")]
want.sort()
for f in os.listdir(out):
    os.remove(os.path.join(out, f))
env = {**os.environ, "PPT": puppeteer(), "CHROME": chrome(), "DESK_INDEX": os.path.join(ROOT, "index.html")}
r = subprocess.run(["node", os.path.join(HERE, "stills.js"), out] + [f"{t:.3f}" for t, _ in want], env=env, capture_output=True, text=True)
print((r.stdout + r.stderr).strip()[-3000:])
files = sorted(f for f in os.listdir(out) if f.startswith("t"))
try:
    font = ImageFont.truetype("arial.ttf", 20)
except OSError:                                   # no Arial on this system: Pillow's own font
    try:
        font = ImageFont.load_default(size=20)
    except TypeError:
        font = ImageFont.load_default()
W, H, COLS, ROWS = 640, 360, 3, 3
for n in range(0, len(files), COLS * ROWS):
    sheet = Image.new("RGB", (W * COLS, (H + 28) * ROWS), "#111")
    for k, f in enumerate(files[n:n + COLS * ROWS]):
        im = Image.open(os.path.join(out, f)).convert("RGB").resize((W, H)); x, y = (k % COLS) * W, (k // COLS) * (H + 28)
        sheet.paste(im, (x, y + 28)); t, lab = want[n + k]; ImageDraw.Draw(sheet).text((x + 6, y + 3), f"{t:7.2f}s  {lab}", fill="#fff", font=font)
    sheet.save(os.path.join(out, f"sheet-{n // 9 + 1:02d}.jpg"), quality=86)
print(len(files), "frames ->", out)
