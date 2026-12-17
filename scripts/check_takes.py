"""Check the downloaded presenter takes. Free and local.

  python scripts/check_takes.py <slug> [T01 ...]

For each take in presenter/renders/: size, frame rate, decoded frame count, length against the audio that was uploaded, lip-sync
offset between the take's own audio and the uploaded audio at three places, and a row of five frames (first, early, middle, late,
last) on a contact sheet. Writes presenter/takes-check.json (the engine reads each take's real video length from it) and
presenter/qa/sheet.png.

Read the sheet before building: the look is the one you chose, the presenter is head-on with both arms in frame, the first and last
frames are at rest, and the opening gesture is what the script needs. A lag beyond about 40 ms either way, or a take shorter than
its audio by more than a few frames, needs a look before anything is built on it."""
import json, os, subprocess, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _common as C
import numpy as np

SR = 8000


def pcm(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, dtype="<i2").astype(np.float32)


def lag_ms(ref, got, at, win=6.0, search=0.4):
    a = ref[int(at * SR):int((at + win) * SR)]
    lo = int((at - search) * SR)
    if lo < 0 or lo + len(a) + int(2 * search * SR) > len(got) or len(a) < SR or a.std() < 50:
        return None
    b = got[lo:lo + len(a) + int(2 * search * SR)]
    a = a - a.mean()
    best, bi = -1e18, 0
    for i in range(0, len(b) - len(a) + 1, 2):
        seg = b[i:i + len(a)]
        v = float(np.dot(a, seg - seg.mean()))
        if v > best:
            best, bi = v, i
    return round((bi / SR - search) * 1000, 1)          # positive: the take's audio is late


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    ep = C.episode(sys.argv[1]); P = os.path.join(ep, "presenter"); REN = os.path.join(P, "renders"); QA = os.path.join(P, "qa")
    os.makedirs(QA, exist_ok=True)
    takes = C.read_json(os.path.join(P, "takes.json")) or sys.exit("presenter/takes.json is missing")
    names = sys.argv[2:] or [k for k in sorted(takes) if os.path.exists(os.path.join(REN, k + ".mp4"))]
    if not names:
        raise SystemExit("No rendered takes in presenter/renders/ yet.")
    report, rows, notes = {}, [], []
    for name in names:
        mp4 = os.path.join(REN, name + ".mp4")
        pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_frames", "-show_entries",
                                        "stream=width,height,r_frame_rate,nb_read_frames:format=duration", "-of", "json", mp4],
                                       capture_output=True, text=True).stdout)
        st = pr["streams"][0]; n = int(st["nb_read_frames"]); vs = float(pr["format"]["duration"])
        dur = takes[name]["seconds"]; tail = takes[name].get("tail", 0.5)
        ref_p = os.path.join(P, "takes", name + ".mp3")
        lags = []
        if os.path.exists(ref_p):
            ref, got = pcm(ref_p), pcm(mp4)
            if len(got):
                lags = [lag_ms(ref, got, t) for t in (1.0, max(1.0, dur / 2 - 3), max(1.0, dur - tail - 7.5))]
        report[name] = {"w": st["width"], "h": st["height"], "fps": st["r_frame_rate"], "frames_decoded": n, "video_s": round(vs, 3),
                        "audio_take_s": dur, "short_by_s": round(dur - vs, 3), "lag_ms": lags}
        if (st["width"], st["height"]) != (1920, 1080):
            notes.append(f"{name}: {st['width']}x{st['height']}, expected 1920x1080 (check aspectRatio, resolution and fit in the create arguments)")
        if dur - vs > 0.25:
            notes.append(f"{name}: the video is {dur - vs:.2f}s shorter than its audio")
        if any(l is not None and abs(l) > 40 for l in lags):
            notes.append(f"{name}: lip-sync offset {lags} ms")
        picks = sorted({0, min(6, n - 1), n // 2, max(0, n - 7), n - 1})
        sel = "+".join(f"eq(n\\,{p})" for p in picks)
        row = os.path.join(QA, f"row-{name}.png")
        C.run(["ffmpeg", "-y", "-v", "error", "-i", mp4, "-vf", f"select='{sel}',scale=384:216,tile={len(picks)}x1", "-frames:v", "1", row])
        rows.append(row)
        print(name, report[name], flush=True)
    sheet = os.path.join(QA, "sheet.png")
    if len(rows) > 1:
        cmd = ["ffmpeg", "-y", "-v", "error"]
        for r in rows:
            cmd += ["-i", r]
        C.run(cmd + ["-filter_complex", "".join(f"[{i}:v]scale=1920:216:force_original_aspect_ratio=decrease,pad=1920:216[v{i}];" for i in range(len(rows)))
                     + "".join(f"[v{i}]" for i in range(len(rows))) + f"vstack=inputs={len(rows)}", sheet])
    else:
        C.run(["ffmpeg", "-y", "-v", "error", "-i", rows[0], sheet])
    full = C.read_json(os.path.join(P, "takes-check.json"), {}); full.update(report)
    C.write_json(os.path.join(P, "takes-check.json"), full)
    print("sheet:", sheet)
    print("\n".join("LOOK AT: " + x for x in notes) if notes else "No size, length or sync problem found. Now look at the sheet.")


if __name__ == "__main__":
    main()
