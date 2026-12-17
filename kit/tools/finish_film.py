"""After the native render: clean the cut frames, then check the finished file. Local only.

  python tools/finish_film.py <native.mp4> <finished.mp4> <qa_dir>

Cleans every scene, shot and clip-run cut with tools/finish_cuts.py, then writes <qa_dir>/verification.json (frame count, decode,
loudness) and contact sheets: one frame from the middle of every shot and every full-presenter stretch, plus the first and last
frames of the film. Look at the sheets; a number passing is not a watch-through."""
import json, os, re, subprocess, sys
from desk_paths import ROOT, FPS

native, finished, qa = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(qa, exist_ok=True)
tlj = json.load(open(os.path.join(ROOT, "timeline.json")))
data = json.loads(open(os.path.join(ROOT, "data.js"), encoding="utf-8").read().split("=", 1)[1].rstrip(";\n"))
scenes = data["scenes"]

# scene and shot starts and the cuts inside a clip run; punch-ins are a size change on one take and need no cleanup
cuts = set()
for sc in scenes:
    cuts.add(round(sc["start"] * FPS))
    for sh in sc.get("shots", []):
        cuts.add(round((sc["start"] + sh["at"]) * FPS))
    for c in sc.get("cuts", [])[1:]:
        cuts.add(round((sc["start"] + c["at"]) * FPS))
cuts.discard(0)
cuts = sorted(cuts)

if not os.path.exists(finished):
    r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "finish_cuts.py"), native, finished,
                        "--frames", ",".join(map(str, cuts))], capture_output=True, text=True)
    open(os.path.join(qa, "finish_cuts.txt"), "w").write(r.stdout + "\n" + r.stderr)
    print(r.stdout.strip().splitlines()[-1] if r.stdout.strip() else r.stderr[-400:])
    cut_exit = r.returncode
else:
    cut_exit = None


def probe(path):
    j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries",
                                   "stream=width,height,r_frame_rate,nb_read_frames:format=duration,size", "-of", "json", path],
                                  capture_output=True, text=True).stdout)
    s = j["streams"][0]
    return {"w": s["width"], "h": s["height"], "fps": s["r_frame_rate"], "frames": int(s["nb_read_frames"]),
            "seconds": round(float(j["format"]["duration"]), 3), "bytes": int(j["format"]["size"])}


info = probe(finished)
dec = subprocess.run(["ffmpeg", "-v", "error", "-i", finished, "-f", "null", "-"], capture_output=True, text=True)
loud = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", finished, "-vn", "-af", "loudnorm=print_format=json", "-f", "null", "-"],
                      capture_output=True, text=True).stderr
m = re.search(r"\{[^{}]*input_i[^{}]*\}", loud, re.S)
lj = json.loads(m.group(0)) if m else {}

picks = []
for sc in scenes:
    if sc.get("shots"):
        for sh in sc["shots"]:
            picks.append((sc["start"] + (sh["at"] + sh["until"]) / 2, f"{sc['id']} {sh['label']}"))
    elif sc["kind"] == "wide":
        edges = [0.0] + [x for w in sc.get("windows", []) for x in w] + [sc["end"] - sc["start"]]
        for a, b in zip(edges, edges[1:]):
            if b - a > 0.4:
                picks.append((sc["start"] + (a + b) / 2, f"{sc['id']} wide"))
    else:
        picks.append(((sc["start"] + sc["end"]) / 2, f"{sc['id']} {sc['kind']}"))
picks.append((0.0, "first frame")); picks.append((info["frames"] / FPS - 1 / FPS, "last frame"))
picks.sort()
frames = [min(info["frames"] - 1, round(t * FPS)) for t, _ in picks]
PER = 30
sheets = []
for k in range(0, len(frames), PER):
    chunk = frames[k:k + PER]
    sel = "+".join(f"eq(n\\,{f})" for f in chunk)
    out = os.path.join(qa, f"sheet-{k // PER + 1}.jpg")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", finished, "-vf", f"select='{sel}',scale=384:216,tile=6x5", "-frames:v", "1",
                    "-q:v", "3", out], check=True)
    sheets.append(out)
json.dump({"file": finished, **info, "expected_frames": tlj["frames"], "decode_errors": dec.stderr.strip()[:500],
           "loudness": {k: lj.get(k) for k in ("input_i", "input_tp", "input_lra")}, "cuts_cleaned": len(cuts), "finish_cuts_exit": cut_exit,
           "sheet_frames": [{"frame": f, "what": w} for f, (_, w) in zip(frames, picks)]},
          open(os.path.join(qa, "verification.json"), "w"), indent=1)
print(info, "expected", tlj["frames"], "decode errors:", bool(dec.stderr.strip()), "loudness", lj.get("input_i"), "TP", lj.get("input_tp"))
print(len(picks), "sheet frames in", len(sheets), "sheets")
