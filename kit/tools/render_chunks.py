"""Render the episode in chunks that each fit the temporary-frame budget, then join them. Local only.

A single render of an 11-minute film needed about 131 GB of temporary frames. Chunks start and end on chapter boards, which are
clean cuts; a new chunk starts at the first board once the current chunk is at least 150 seconds long ("chunk_gap" in src/desk.json; lower it
when the drive is short of space: 97 fit a drive with about 50 GB free). The video streams are
joined without re-encoding and the full sound mix is added once, so there is no audio seam.

  python tools/render_chunks.py            render missing chunks, join, write <out>/render/native-full.mp4
  python tools/render_chunks.py --plan     only print the chunks

A chunk whose file already has the right number of frames is kept. After an edit, delete only the chunk that changed."""
import json, os, subprocess, sys
from desk_paths import ROOT, FPS, out_dir, RENDER

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = out_dir("render")
GAP = float(json.load(open(os.path.join(ROOT, "src", "desk.json"), encoding="utf-8")).get("chunk_gap") or 150)


def build(*args):
    r = subprocess.run([sys.executable, os.path.join(HERE, "desk_build.py"), "--no-media", *map(str, args)], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit("build failed: " + (r.stdout + r.stderr)[-800:])


def frames(path):
    return int(subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries", "stream=nb_read_frames",
                               "-of", "default=nw=1:nk=1", path], capture_output=True, text=True).stdout.strip())


build()
tl = json.load(open(os.path.join(ROOT, "timeline.json")))
edges = [0.0]
for s in tl["scenes"]:
    if s["kind"] == "board" and s["start"] - edges[-1] >= GAP and tl["duration"] - s["start"] >= 30:
        edges.append(s["start"])
edges.append(tl["duration"])
for n, (a, b) in enumerate(zip(edges, edges[1:]), 1):
    print(f"chunk {n}: {a:.3f} to {b:.3f}s, {round((b - a) * FPS)} frames")
if "--plan" in sys.argv:
    raise SystemExit(0)
parts = []
for n, (a, b) in enumerate(zip(edges, edges[1:]), 1):
    out = os.path.join(OUT, f"chunk-{n}.mp4")
    want = round((b - a) * FPS)
    if os.path.exists(out) and frames(out) == want:
        print(f"chunk {n}: exists, {want} frames", flush=True)
    else:
        build("--window", a, b)
        log = os.path.join(OUT, f"chunk-{n}.log")
        with open(log, "w", encoding="utf-8", errors="replace") as lf:
            r = subprocess.run(RENDER.format(fps=FPS, out=out), cwd=ROOT, shell=True, stdout=lf, stderr=subprocess.STDOUT)
        if r.returncode or not os.path.exists(out):
            raise SystemExit(f"chunk {n} render failed; see {log}")
        got = frames(out)
        print(f"chunk {n}: rendered, {got} frames (expected {want})", flush=True)
        if got != want:
            raise SystemExit(f"chunk {n}: frame count mismatch")
    parts.append(out)
build()                                                   # leave the project in its full state for finish_film.py
lst = os.path.join(OUT, "chunks.txt")
open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
video = os.path.join(OUT, "native-video.mp4")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-an", "-c:v", "copy", video], check=True)
native = os.path.join(OUT, "native-full.mp4")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", video, "-i", os.path.join(ROOT, "media", "mix.wav"), "-map", "0:v", "-map", "1:a",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", native], check=True)
os.remove(video)
print("native-full:", frames(native), "frames, expected", tl["frames"])
