"""Render short test windows and tile chosen frames into one sheet. Local only.
  python tools/preflight.py <name> A:B[:t1,t2,...] [A:B[:...]] ...
Each window A to B seconds is rendered to <out>/preflight/<name>-N.mp4; listed absolute times (default: start, middle, end) go on the sheet.

Use it for what stills cannot prove: video layers, blur fades, clip runs, 3D text, a take's first and last frames, frame 0 of the film.
Give every window about 3 seconds of each video clip in it: with less, the renderer's coverage gate stops the render (lengthen the
window; never switch the gate off). A failed window is reported and the rest still run."""
import os, subprocess, sys
from desk_paths import ROOT, FPS, out_dir, RENDER

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = out_dir("preflight")
name, tiles, failed = sys.argv[1], [], []
for n, spec in enumerate(sys.argv[2:], 1):
    parts = spec.split(":")
    a, b = float(parts[0]), float(parts[1])
    times = [float(x) for x in parts[2].split(",")] if len(parts) > 2 else [a, (a + b) / 2, b - 0.05]
    subprocess.run([sys.executable, os.path.join(HERE, "desk_build.py"), "--no-media", "--window", str(a), str(b)], check=True, capture_output=True)
    out = os.path.join(OUT, f"{name}-{n}.mp4")
    with open(out + ".log", "w", encoding="utf-8", errors="replace") as lf:
        r = subprocess.run(RENDER.format(fps=FPS, out=out), cwd=ROOT, shell=True, stdout=lf, stderr=subprocess.STDOUT)
    if r.returncode or not os.path.exists(out):
        failed.append(n); print("window", n, a, b, "FAILED; see", out + ".log", flush=True); continue
    for t in times:
        png = os.path.join(OUT, f"{name}-{n}-{len(tiles)}.png")
        f = max(0, round((t - round(a * FPS) / FPS) * FPS))
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", out, "-vf", f"select='eq(n\\,{f})',scale=640:360", "-frames:v", "1", png], check=True)
        tiles.append(png)
    print("window", n, a, b, "ok", flush=True)
subprocess.run([sys.executable, os.path.join(HERE, "desk_build.py"), "--no-media"], check=True, capture_output=True)   # leave the project whole
if tiles:
    cols = 4
    cmd = ["ffmpeg", "-y", "-v", "error"]
    for t in tiles:
        cmd += ["-i", t]
    if len(tiles) > 1:
        cmd += ["-filter_complex", f"xstack=inputs={len(tiles)}:layout=" + "|".join(f"{(i % cols) * 640}_{(i // cols) * 360}" for i in range(len(tiles))) + ":fill=black"]
    cmd += ["-frames:v", "1", "-q:v", "3", os.path.join(OUT, f"{name}-sheet.jpg")]
    subprocess.run(cmd, check=True)
    print("sheet:", os.path.join(OUT, f"{name}-sheet.jpg"), len(tiles), "frames")
if failed:
    raise SystemExit(f"{len(failed)} window(s) failed: {failed}")
