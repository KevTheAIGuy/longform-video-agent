"""Check that the finished film shows each presenter take at the right moment (picture against the take's own frames).
For a time inside a full-presenter scene and outside a punch-in, the finished frame should match the take's frame at
(time - the take's start on the narration clock) better than the take's frames a few steps earlier or later.
  python tools/sync_check.py <finished.mp4> <qa_dir> take:seconds [take:seconds ...]
A reading of 0 or +1 take frame is the normal 25-to-24 fps sampling pattern; anything else needs a look."""
import json, os, subprocess, sys
import numpy as np
from desk_paths import path

takes = json.load(open(path("takes")))
ren = path("renders")
fin, qa = sys.argv[1], sys.argv[2]
os.makedirs(qa, exist_ok=True)
W, H = 320, 180


def frame(p, t):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0, t):.4f}", "-i", p, "-frames:v", "1", "-vf", f"scale={W}:{H},format=gray",
                          "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).astype(np.float32)


out = []
for spec in sys.argv[3:]:
    take, t = spec.split(":"); t = float(t)
    f = frame(fin, round(t * 24) / 24 + 0.004)
    local = round(t * 24) / 24 - takes[take]["master_start"]
    diffs = {k: float(np.abs(f - frame(os.path.join(ren, take + ".mp4"), local + k * 0.04 + 0.004)).mean()) for k in range(-4, 5)}
    best = min(diffs, key=diffs.get)
    out.append({"take": take, "seconds": t, "best_offset_frames": best, "best_offset_ms": best * 40, "diff_at_best": round(diffs[best], 2), "diff_at_0": round(diffs[0], 2)})
    print(out[-1], flush=True)
json.dump(out, open(os.path.join(qa, "picture-sync.json"), "w"), indent=1)
