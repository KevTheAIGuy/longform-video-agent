"""Presenter takes: group the voiced segments into takes, build each take's audio, and place every take on the narration clock.

  python scripts/takes.py <slug> plan       FREE, local. Writes presenter/takes/<T>.mp3 and presenter/takes.json; prints the minutes to render.
  python scripts/takes.py <slug> upload     FREE. Uploads each new take's audio to HeyGen and records its asset id (only after the user's
                                            go for the takes: an upload is the first step of a paid job).

One take per section, split at segment breaks when a section runs past "max_take_seconds" (config/settings.json). Each take's audio is
a short quiet lead, its segments with exactly the narration's spacing, and a quiet tail. The LAST take gets a long tail (8 seconds) so
the blurred hold behind the end-screen guides is real footage.

A take that is already rendered is never made again unless its own audio changed: an edit elsewhere only moves it on the clock.
A take whose audio changed gets a new name (T04 becomes T04b), so the old render is kept and the new one is a new, visible job."""
import hashlib, json, os, ssl, subprocess, sys, urllib.error, urllib.request, wave

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _common as C
import numpy as np

SR = 44100
# Quiet lead and tail. With the narration's 0.7 second gap between sections, two neighboring takes overlap by about 0.4 seconds,
# so a cut placed in the silence between two sections (C("first words of the next section")) is covered by both takes.
LEAD, TAIL, LAST_TAIL = 0.5, 0.6, 8.0


def pcm(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype="<i2")


def groups(segs, offsets, limit):
    """[[segment ids]]: one take per section, split at segment breaks past the limit"""
    out = []
    for s in segs:
        sid = s["id"]
        if out and out[-1]["section"] == s["section"]:
            first = out[-1]["ids"][0]
            span = offsets[sid]["offset"] + offsets[sid]["duration"] - offsets[first]["offset"]
            if span <= limit:
                out[-1]["ids"].append(sid); continue
        out.append({"section": s["section"], "ids": [sid]})
    return [g["ids"] for g in out]


def upload_audio(path, key, name):
    """Upload one take's audio to HeyGen (free) and return its asset id. Tries the upload host first and
    HeyGen's newer asset route second, so a retired route does not stop the job."""
    data = open(path, "rb").read(); ctx = ssl.create_default_context(); err = ""
    boundary = "----lfva" + os.urandom(8).hex()
    multipart = (f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="{os.path.basename(path)}"\r\n'
                 f"Content-Type: audio/mpeg\r\n\r\n").encode() + data + f"\r\n--{boundary}--\r\n".encode()
    for url, body, ctype in (("https://upload.heygen.com/v1/asset", data, "audio/mpeg"),
                             ("https://api.heygen.com/v3/assets", multipart, f"multipart/form-data; boundary={boundary}")):
        req = urllib.request.Request(url, data=body, method="POST", headers={"X-Api-Key": key, "Content-Type": ctype, "Accept": "application/json"})
        try:
            with urllib.request.urlopen(req, context=ctx, timeout=300) as r:
                d = (json.loads(r.read().decode()) or {}).get("data") or {}
                aid = d.get("id") or d.get("asset_id")
                if aid:
                    return aid
                err = f"{url}: no asset id in the reply"
        except urllib.error.HTTPError as e:
            err = f"{url}: HTTP {e.code} {e.read().decode(errors='replace')[:200]}"
            if e.code in (401, 403):
                break
    raise SystemExit(f"{name}: upload failed. {err}")


def main():
    if len(sys.argv) < 3 or sys.argv[2] not in ("plan", "upload"):
        raise SystemExit(__doc__)
    ep, mode = C.episode(sys.argv[1]), sys.argv[2]
    cfg = C.settings()
    V, P = os.path.join(ep, "voice"), os.path.join(ep, "presenter")
    master = C.read_json(os.path.join(V, "words.json")) or sys.exit("voice/words.json is missing: run scripts/voice.py <slug> transcribe first")
    segs = C.read_json(os.path.join(V, "segments.json"))["segments"]
    offsets = master["offsets"]
    OUT = os.path.join(P, "takes"); os.makedirs(OUT, exist_ok=True)
    STATE = os.path.join(P, "takes.json")
    old = C.read_json(STATE, {})
    plan = groups(segs, offsets, float(cfg.get("max_take_seconds", 150)))
    audio_sha = {s["id"]: hashlib.sha256(open(os.path.join(V, "seg", s["id"], "vo.mp3"), "rb").read()).hexdigest()[:16] for s in segs}
    state, new, used = {}, [], set()

    for n, ids in enumerate(plan, 1):
        tail = LAST_TAIL if n == len(plan) else TAIL
        sig = [[sid, audio_sha[sid]] for sid in ids]
        keep = next((k for k, v in old.items() if v.get("sig") == sig and abs(v.get("tail", TAIL) - tail) < 1e-6 and k not in used), None)
        if keep and os.path.exists(os.path.join(OUT, keep + ".mp3")):
            o = old[keep]; first = ids[0]; used.add(keep)
            state[keep] = {**o, "segments": {sid: {**o["segments"][sid], "master_offset": offsets[sid]["offset"]} for sid in ids},
                           "master_start": round(offsets[first]["offset"] - o["segments"][first]["take_offset"], 4)}
            continue
        base = f"T{n:02d}"; name = base; k = 0
        while name in old or name in state or name in used:
            k += 1; name = base + "bcdefghijk"[k - 1]
        parts, seg_off, pos = [np.zeros(int(LEAD * SR), dtype="<i2")], {}, int(LEAD * SR)
        for i, sid in enumerate(ids):
            if i:
                gap = int(round((offsets[sid]["offset"] - offsets[ids[i - 1]]["offset"] - offsets[ids[i - 1]]["duration"]) * SR))
                parts.append(np.zeros(max(0, gap), dtype="<i2")); pos += max(0, gap)
            a = pcm(os.path.join(V, "seg", sid, "vo.mp3"))
            seg_off[sid] = {"take_offset": round(pos / SR, 4), "duration": round(len(a) / SR, 4), "master_offset": offsets[sid]["offset"]}
            drift = pos / SR - LEAD - (offsets[sid]["offset"] - offsets[ids[0]]["offset"])
            assert abs(drift) < 0.003, (name, sid, drift)          # the take keeps the narration's own spacing
            parts.append(a); pos += len(a)
        parts.append(np.zeros(int(tail * SR), dtype="<i2"))
        audio = np.concatenate(parts); wav = os.path.join(OUT, name + ".wav")
        with wave.open(wav, "wb") as w:
            w.setparams((1, 2, SR, 0, "NONE", "not compressed")); w.writeframes(audio.tobytes())
        # an mp3 made from the WAV: measured 0 ms lip-sync lag, where a spliced mp3 measured about +23 ms
        C.run(["ffmpeg", "-y", "-v", "error", "-i", wav, "-c:a", "libmp3lame", "-b:a", "192k", os.path.join(OUT, name + ".mp3")])
        os.remove(wav)
        state[name] = {"seconds": round(len(audio) / SR, 3), "segments": seg_off, "master_start": round(offsets[ids[0]]["offset"] - LEAD, 4),
                       "tail": tail, "sig": sig}
        new.append(name); used.add(name)
    retired = {k: v for k, v in old.items() if k not in state}
    C.write_json(STATE, state)
    if retired:
        hist = C.read_json(os.path.join(P, "takes-retired.json"), {}); hist.update(retired)
        C.write_json(os.path.join(P, "takes-retired.json"), hist)
    renders = os.path.join(P, "renders")
    todo = [k for k in state if not os.path.exists(os.path.join(renders, k + ".mp4"))]
    for k in sorted(state, key=lambda k: state[k]["master_start"]):
        v = state[k]
        flag = "rendered" if k not in todo else ("NEW" if k in new else "to render")
        print(f"  {k:<5} {v['seconds']:7.2f}s  starts {v['master_start']:8.2f}s  {flag:<10} {', '.join(v['segments'])}")
    secs = sum(state[k]["seconds"] for k in todo)
    print(f"{len(state)} takes, {sum(v['seconds'] for v in state.values()) / 60:.2f} min in all; still to render: {len(todo)} takes, {secs / 60:.2f} min.")
    if not os.environ.get("LFVA_DEMO"):
        print("Quote the presenter cost from those minutes at your HeyGen plan's current rate for the engine in config/settings.json, and get a go.")
    if retired:
        print("Retired (their audio changed or they are no longer needed; files kept):", ", ".join(retired))

    if mode == "upload":
        key = C.key("HEYGEN_API_KEY")
        for k in todo:
            if state[k].get("asset_id"):
                print(k, "already uploaded"); continue
            state[k]["asset_id"] = upload_audio(os.path.join(OUT, k + ".mp3"), key, k)
            C.write_json(STATE, state)
            print(k, "uploaded")
        print("Next:  python scripts/presenter.py <slug> --plan")


if __name__ == "__main__":
    main()
