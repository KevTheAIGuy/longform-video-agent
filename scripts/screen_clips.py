"""Cut screen takes into the cropped clips and stills an edit uses: the cutting half of the screen-recording
method in docs/method/screen-recording.md. Local only (ffmpeg, ffprobe, Pillow). Run from the repo root.

  python scripts/screen_clips.py <slug|spec.json>            build what is missing
  python scripts/screen_clips.py <slug|spec.json> --force    rebuild everything
  python scripts/screen_clips.py <slug|spec.json> --only=a,b cut these names again, leave the rest
  python scripts/screen_clips.py <slug|spec.json> --sheet    also write sheet-N.jpg (first and last moving frame of
                                                             every clip, every still) to look at before building
  python scripts/screen_clips.py --flash <plate.mp4> [black|white]   plate second where the sync flash starts
  python scripts/screen_clips.py --timeline <take folder>    every click, typed string and mark in plate seconds
  python scripts/screen_clips.py --fit <image.png> x y w h   snap a highlight rectangle to whole lines of text

A slug names the episode: the spec is episodes/<slug>/captures/screens.json. A path to any spec file also works.
Paths inside the spec are relative to the spec file's folder.

spec (times are plate seconds; rectangles are plate pixels):
  {
    "out": "clips",                          where clips, stills and index.json go (default "clips")
    "size": [1474, 834], "fps": 24,          the clip shape: the box the edit shows it in (these are the defaults)
    "pad_color": "0xFBFCFA",                 page color used when a crop runs past the plate's right edge
    "plates": {"A": "A-setup/plate.mp4"},
    "crops": {"DIALOG": [500, 400, 1500]},   x, y, width; the height follows the clip shape (add a 4th number to force it)
    "blurs": {"ADDR": [846, 658, 250, 38], "LATE": [1098, 1189, 182, 38, 3.65, 99]},
                                             x, y, w, h and optionally from, to: seconds after the clip's "from", at
                                             real speed (before "speed" is applied), for a page that scrolls
    "clips": {"a-type": {"plate": "A", "from": 14.1, "to": 22.6, "crop": "DIALOG", "speed": 1.9, "hold": 4, "blur": ["ADDR"]}},
    "stills": {"s-answer": {"plate": "A", "at": 56.0, "crop": "DIALOG", "blur": []}}
  }
speed 1.0 is real time; raise it to keep typing brisk or to turn a long wait into a few seconds (label that honestly in
the edit, for example "About a minute later"). hold repeats the last frame so the finished state can sit under narration.
A crop or blur may also be given inline as a list instead of a name. A still ignores a blur's time window.
Every clip is encoded with every frame a keyframe so an editor can seek to any frame. index.json lists each file
(path relative to the spec's folder), its length and what it was cut from.

Plate time for a logged action = (action t_ms - meta.json anchor_start.t_start) / 1000 + the flash second
(--flash prints it; --timeline does the sum for every logged action).

fit_box(image, rect) snaps a highlight rectangle to whole lines of text so its border never cuts through a neighboring line.
"""
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
FFMPEG = os.environ.get("FFMPEG", "ffmpeg")
FFPROBE = os.environ.get("FFPROBE", "ffprobe")


def run(cmd):
    subprocess.run(cmd, check=True)


def flash_second(plate, color="black"):
    """First plate second (within the first 20) where the whole frame is the sync-flash color."""
    raw = subprocess.run([FFMPEG, "-v", "error", "-t", "20", "-i", str(plate), "-vf", "fps=30,scale=32:18,format=gray", "-f", "rawvideo", "-"],
                         capture_output=True, check=True).stdout
    n = 32 * 18
    for i in range(len(raw) // n):
        m = sum(raw[i * n:(i + 1) * n]) / n
        if (m < 8 if color == "black" else m > 247):
            return round(i / 30, 3)
    return None


def timeline(take_dir):
    """Print every logged click, typed string and mark in plate seconds."""
    d = Path(take_dir)
    meta = json.loads((d / "meta.json").read_text(encoding="utf-8"))
    anchor = meta["anchor_start"]
    flash = flash_second(d / "plate.mp4", anchor.get("color", "black"))
    if flash is None:
        sys.exit("no sync flash found in the first 20 seconds of the plate")
    print(f"flash starts at plate second {flash}; error in meta: {meta.get('error')}")
    for line in (d / "actions.jsonl").read_text(encoding="utf-8").splitlines():
        e = json.loads(line)
        if e["action"] in ("move",):
            continue
        sec = (e["t"] - anchor["t_start"]) / 1000 + flash
        what = {k: v for k, v in e.items() if k not in ("t", "action")}
        print(f"{sec:8.2f}  {e['action']:<11} {json.dumps(what)}")


def fit_box(image_path, rect, ink=70):
    """rect [x, y, w, h] on the image -> the same box moved to the nearest gaps between lines (top, bottom) and words (left, right)."""
    from PIL import Image
    im = Image.open(image_path).convert("L")
    W_, H_ = im.size
    px = im.load()
    x, y, w, h = [int(v) for v in rect]
    x1, y1 = min(W_ - 1, x + w), min(H_ - 1, y + h)
    xs = range(max(0, x + 8), max(x + 9, x1 - 8))
    sample = sorted(px[i, j] for i in list(xs)[::7] for j in range(max(0, y), y1, 5))
    bg = sample[-max(1, len(sample) // 4)]
    ink_row = lambda j: any(px[i, j] < bg - ink for i in xs)

    def gap_y(j0):
        for d in range(0, 26):
            for j in (j0 - d, j0 + d):
                if 0 <= j < H_ and not ink_row(j):
                    a = b = j
                    while a > 0 and not ink_row(a - 1) and j - a < 14:
                        a -= 1
                    while b < H_ - 1 and not ink_row(b + 1) and b - j < 14:
                        b += 1
                    return (a + b) // 2
        return j0
    top, bot = gap_y(y), gap_y(y1)
    if bot - top < 16:
        return list(rect)
    ink_col = lambda i: any(px[i, j] < bg - ink for j in range(top + 1, bot))

    def gap_x(i0):
        for d in range(0, 30):
            for i in (i0 - d, i0 + d):
                if 0 <= i < W_ and not any(ink_col(k) for k in range(max(0, i - 3), min(W_, i + 4))):
                    return i
        return i0
    lft, rgt = gap_x(x), gap_x(x1)
    return [lft - 4, top - 2, rgt - lft + 8, bot - top + 4]


def resolve_spec(arg):
    p = Path(arg)
    if p.is_file():
        return p.resolve()
    cand = REPO / "episodes" / arg / "captures" / "screens.json"
    if cand.is_file():
        return cand
    sys.exit(f"no spec found: '{arg}' is not a file and {cand} does not exist")


def probe_size(path):
    out = subprocess.check_output([FFPROBE, "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(path)]).decode()
    w, h = [int(v) for v in out.strip().strip(",").split(",")[:2]]
    return w, h


def build(argv):
    spec_path = resolve_spec(argv[0])
    base = spec_path.parent
    S = json.loads(spec_path.read_text(encoding="utf-8-sig"))
    W, H = S.get("size", [1474, 834])
    FPS = S.get("fps", 24)
    AR = W / H
    out_rel = S.get("out", "clips")
    OUT = base / out_rel
    OUT.mkdir(parents=True, exist_ok=True)
    plates = {k: str(base / v) for k, v in S["plates"].items()}
    for k, p in plates.items():
        if not os.path.isfile(p):
            sys.exit(f"plate {k} not found: {p}")
    plate_dim = {k: probe_size(p) for k, p in plates.items()}
    pad_color = S.get("pad_color", "0xFFFFFF")
    force = "--force" in argv
    only = {n for a in argv if a.startswith("--only=") for n in a.split("=", 1)[1].split(",")}

    def crop_of(c, plate):
        c = S.get("crops", {})[c] if isinstance(c, str) else c
        x, y, w = c[:3]
        h = c[3] if len(c) > 3 else int(round(w / AR / 2)) * 2
        pw, ph = plate_dim[plate]
        if x < 0 or y < 0 or y + h > ph or x >= pw:
            sys.exit(f"crop {c} falls outside the {pw}x{ph} plate {plate} (only the right edge may run past it; it is padded)")
        return (x, y, w, h)

    def chain(plate, crop, blurs):
        x, y, w, h = crop
        parts, last = [], "0:v"
        for i, b in enumerate(blurs):
            b = S.get("blurs", {})[b] if isinstance(b, str) else b
            bx, by, bw, bh = b[:4]
            when = f":enable='between(t,{b[4]},{b[5]})'" if len(b) > 4 else ""
            parts.append(f"[{last}]split[m{i}][n{i}];[n{i}]crop={bw}:{bh}:{bx}:{by},gblur=sigma=14[b{i}];[m{i}][b{i}]overlay={bx}:{by}{when}[o{i}]")
            last = f"o{i}"
        pad = f"pad={x + w}:ih:0:0:color={pad_color}," if x + w > plate_dim[plate][0] else ""
        return parts, last, f"{pad}crop={w}:{h}:{x}:{y},scale={W}:{H}:flags=lanczos"

    def rel(name, ext):
        return f"{out_rel}/{name}.{ext}"

    index = {}
    for name, c in S.get("clips", {}).items():
        a, b, speed, hold = c["from"], c["to"], c.get("speed", 1.0), c.get("hold", 0)
        crop = crop_of(c["crop"], c["plate"])
        out = str(OUT / (name + ".mp4"))
        parts, last, tail = chain(c["plate"], crop, c.get("blur", []))
        graph = ";".join(parts + [f"[{last}]{tail},setpts=(PTS-STARTPTS)/{speed},fps={FPS},tpad=stop_mode=clone:stop_duration={hold}[v]"])
        redo = force or name in only
        if redo or not os.path.exists(out):
            run([FFMPEG, "-y", "-v", "error", "-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", plates[c["plate"]], "-filter_complex", graph, "-map", "[v]",
                 "-an", "-c:v", "libx264", "-crf", "15", "-preset", "medium", "-g", "1", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out])
        d = float(subprocess.check_output([FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]).decode())
        index[name] = {"file": rel(name, "mp4"), "seconds": round(d, 3), "moving": round((b - a) / speed, 3), "plate": c["plate"], "from": a, "to": b,
                       "crop": list(crop), "speed": speed}
        poster = str(OUT / (name + ".png"))
        if redo or not os.path.exists(poster):
            run([FFMPEG, "-y", "-v", "error", "-i", out, "-frames:v", "1", poster])
    for name, c in S.get("stills", {}).items():
        crop = crop_of(c["crop"], c["plate"])
        out = str(OUT / (name + ".png"))
        blurs = [b[:4] if not isinstance(b, str) else S["blurs"][b][:4] for b in c.get("blur", [])]     # a still has no time
        parts, last, tail = chain(c["plate"], crop, blurs)
        if force or name in only or not os.path.exists(out):
            run([FFMPEG, "-y", "-v", "error", "-ss", f"{c['at']:.3f}", "-i", plates[c["plate"]], "-filter_complex", ";".join(parts + [f"[{last}]{tail}[v]"]),
                 "-map", "[v]", "-frames:v", "1", out])
        index[name] = {"file": rel(name, "png"), "plate": c["plate"], "at": c["at"], "crop": list(crop)}
    (OUT / "index.json").write_text(json.dumps(index, indent=1), encoding="utf-8")
    print(len(S.get("clips", {})), "clips,", len(S.get("stills", {})), "stills in", OUT)

    if "--sheet" in argv:
        from PIL import Image, ImageDraw
        tmp = OUT / "_sheet"
        tmp.mkdir(exist_ok=True)
        cells = []
        for name in S.get("clips", {}):
            for k, at in enumerate((0.0, max(0.0, index[name]["moving"] - 0.05))):
                f = str(tmp / f"{name}-{k}.png")
                run([FFMPEG, "-y", "-v", "error", "-ss", f"{at:.3f}", "-i", str(OUT / (name + ".mp4")), "-frames:v", "1", f])
                cells.append((f"{name} {'start' if k == 0 else 'end'}", f))
        cells += [(name, str(OUT / (name + ".png"))) for name in S.get("stills", {})]
        cw, ch = 740, int(740 / AR) + 26
        for part, first in enumerate(range(0, len(cells), 9)):
            sheet = Image.new("RGB", (3 * cw, 3 * ch), "#202020")
            d = ImageDraw.Draw(sheet)
            for n, (label, f) in enumerate(cells[first:first + 9]):
                x0, y0 = (n % 3) * cw, (n // 3) * ch
                sheet.paste(Image.open(f).convert("RGB").resize((cw - 6, ch - 26)), (x0 + 3, y0 + 24))
                d.text((x0 + 6, y0 + 5), label, fill="#ffffff")
            p = OUT / f"sheet-{part + 1}.jpg"
            sheet.save(p, quality=88)
            print("sheet", p)
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    argv = sys.argv[1:]
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__)
        return
    if argv[0] == "--flash":
        print(flash_second(argv[1], argv[2] if len(argv) > 2 else "black"))
        return
    if argv[0] == "--timeline":
        timeline(argv[1])
        return
    if argv[0] == "--fit":
        print(json.dumps(fit_box(argv[1], [float(v) for v in argv[2:6]])))
        return
    build(argv)


if __name__ == "__main__":
    main()
