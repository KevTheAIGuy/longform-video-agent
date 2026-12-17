"""Build an Operator Desk v6 episode from its scene plan. Local only: no paid call, no render.

Reads src/desk.json (paths and episode settings) and runs src/plan.py (the scene plan) between the two halves of this file.
Writes index.html, data.js, tracks.js, timeline.json, punch.json, the sound mix and the captions into the project folder.

  python tools/desk_build.py                 full build
  python tools/desk_build.py --no-media      skip staging media and the sound mix (fast re-check of timings)
  python tools/desk_build.py --window A B    a partial project for a test render of seconds A to B

The plan runs with this file's names in scope: A, C, find (phrase to time on the narration clock), snap, scene, shots, board,
clip3d, pops, img, asset, IMG, sfx, takes, COVER, seg_end, after_seg, DURATION, SPEECH_END, CH, CFG, PATH, J, SRC, M.
Every time in a plan comes from a spoken phrase, so a re-voiced line moves its pictures with it.

A plan may also set (v6):
  LOGOS  {"claude": asset(...), ...}   every company named. "{claude}Claude" in a line draws the mark beside the name; a card takes "logo".
  PIP    {"crop": [left, top, side], "size": 360}   the presenter's face on a take frame. The build cuts one small clip per unbroken stretch of
         full-frame graphics and the page shows it as a circle, bottom right. Required when the film has such stretches;
         PIP = False leaves the circle out on purpose.
  POSE   {"corner_x": n}   only to override where the corner presenter stands (the engine centers the presenter under the right-hand column).
Every full build runs tools/plan_checks.py: on-screen lines that repeat the narration (it stops above "echo_lines_per_minute" in
src/desk.json) and names shown without their mark (a list). Results are written to plan-checks.json.
"""
import json, math, os, shutil, subprocess, sys, wave
import numpy as np
from PIL import Image

BUILD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))          # the project folder
SRC = os.path.join(BUILD, "src")
CFG = json.load(open(os.path.join(SRC, "desk.json"), encoding="utf-8"))


def PATH(key, required=True):
    """a path from desk.json; relative paths are taken from the project folder"""
    v = (CFG.get("paths") or {}).get(key) or ""
    if not v:
        if required:
            raise SystemExit(f"src/desk.json: paths.{key} is not set")
        return ""
    return v if os.path.isabs(v) else os.path.join(BUILD, v)


REN = PATH("renders")                          # presenter takes: <take>.mp4, <take>-alpha.webm, <take>-alpha.json
CAP = PATH("captures", False)                  # real screen captures used by img()
M = os.path.join(BUILD, "media"); os.makedirs(M, exist_ok=True)
FPS = int(CFG.get("fps", 24))
NO_MEDIA = "--no-media" in sys.argv
WINDOW = None
if "--window" in sys.argv:
    i = sys.argv.index("--window"); WINDOW = (float(sys.argv[i + 1]), float(sys.argv[i + 2]))
J = lambda *p: json.load(open(os.path.join(*p), encoding="utf-8"))
snap = lambda t: round(t * FPS) / FPS

# ---------- narration clock ----------
MW = J(PATH("words"))["words"]               # [{"w": word, "s": start, "e": end, "seg": segment id}] on the approved narration's clock
NUM = {"zero": "0", "one": "1", "two": "2", "three": "3", "four": "4", "five": "5", "six": "6", "ten": "10", "twenty": "20", "forty": "40"}


def norm(s):
    t = "".join(c for c in s.lower() if c.isalnum())
    return NUM.get(t, t)          # the transcriber writes some numbers as digits; treat "ten" and "10" alike
TOK = [norm(w["w"]) for w in MW]
takes = J(PATH("takes"))                      # every take's place on the narration clock
check = J(PATH("takes_check")) if PATH("takes_check", False) and os.path.exists(PATH("takes_check")) else {}
PENDING = [t for t in takes if t not in check]          # takes not rendered yet: planned from their audio length
for t in PENDING:
    check[t] = {"video_s": takes[t]["seconds"]}
if PENDING:
    print("WARNING: presenter takes not rendered yet:", PENDING)
SEG = {sid: v for t in takes.values() for sid, v in t["segments"].items()}
seg_end = lambda sid: SEG[sid]["master_offset"] + SEG[sid]["duration"]
COVER = {t: (takes[t]["master_start"], takes[t]["master_start"] + check[t]["video_s"]) for t in takes}


def find(phrase, after=0.0):
    # compare joined text, so "follow up" matches "follow-up" and "sub accounts" matches "subaccounts"
    want = "".join(norm(x) for x in phrase.replace("-", " ").split())
    for i in range(len(TOK)):
        if MW[i]["s"] < after - 1e-6:
            continue
        got, j = "", i
        while j < len(TOK) and len(got) < len(want):
            got += TOK[j]; j += 1
        if got == want:
            return i, j - 1
    raise SystemExit(f"phrase not found after {after:.2f}s: {phrase!r}")


def A(phrase, after=0.0):
    """start of the phrase's first word"""
    return MW[find(phrase, after)[0]]["s"]


def C(phrase, after=0.0):
    """a cut on a whole frame in the silence before the phrase"""
    i = find(phrase, after)[0]
    prev = MW[i - 1]["e"] if i else 0.0
    return snap((prev + MW[i]["s"]) / 2)


END_HOLD = float(CFG.get("end_hold", 6.0))    # seconds after the presenter's last word: the presenter blurs, the end-screen guides stay sharp
SPEECH_END = MW[-1]["e"]
DURATION = math.floor((SPEECH_END + 0.45 + END_HOLD) * FPS) / FPS

# ---------- staged images ----------
IMG = {}


def img(key, src, crop=None):
    out = os.path.join(M, key + ".png")
    im = Image.open(os.path.join(CAP, src)).convert("RGB")
    if crop:
        im = im.crop(crop)
    if not NO_MEDIA or not os.path.exists(out):
        im.save(out)
    IMG[key] = {"src": f"media/{key}.png", "native": list(im.size)}


def asset(path, name):
    """copy a file (a logo, a data image) into the project's media folder and return its page path"""
    shutil.copy2(path, os.path.join(M, name))
    return "media/" + name


# ---------- scenes ----------
scenes, sfx = [], []
CH = list(CFG["chapters"])                    # section titles, in order: the chapter board and the section tracker use them
B3D = PATH("clips3d", False)                  # Blender Kit clips: <name>.mp4 and <name>.track.json
TRACKS = {}


def scene(sid, kind, start, end, take=None, **kw):
    start, end = snap(start), snap(end)
    assert end > start, sid
    if take:
        lo, hi = COVER[take]
        if kw.get("blur"):
            hi = end                   # the blurred tail carries the picture past the end of the take
        assert start >= lo - 1e-6 and end <= hi + 1e-6, f"{sid}: {start:.3f}-{end:.3f} outside {take} {lo:.3f}-{hi:.3f}"
    sc = {"id": sid, "kind": kind, "start": start, "end": end, "take": take, **kw}
    scenes.append(sc); sfx.append((start + 0.02, "move", .08))
    return sc


def shots(sc, parts):
    """parts: [(cut_time, label, payload)], payload is an IMG key, (key, cues, extra) or a graphic dict; ends at the scene end."""
    out = []
    for n, (t, label, payload) in enumerate(parts):
        t = sc["start"] if n == 0 else snap(t)
        until = snap(parts[n + 1][0]) if n + 1 < len(parts) else sc["end"]
        assert until > t, (sc["id"], label)
        sh = {"at": round(t - sc["start"], 6), "until": round(until - sc["start"], 6), "label": label}
        base = t
        if isinstance(payload, dict):
            sh["card"] = localize(payload, base)
        else:
            p = payload if isinstance(payload, tuple) else (payload,)
            key, cues, extra = p[0], (p[1] if len(p) > 1 else []), (p[2] if len(p) > 2 else {})
            sh.update(IMG[key]); sh.update(extra)          # extra: kicker and caption for a thin strip
            sh["cues"] = [{"rect": r, "at": round(max(0.05, a - base), 3), "until": round(min(until - base - 0.05, b - base), 3), **({"side": s} if s else {})}
                          for r, a, b, s in cues]
            for c in sh["cues"]:
                assert c["until"] > c["at"], (sc["id"], label, c)
                sfx.append((base + c["at"], "marker", .09))
        if n:
            sfx.append((t + 0.02, "pop", .09))
        out.append(sh)
    sc["shots"] = out


def localize(card, base):
    """turn absolute narration times (keys named at or ending in At, numbers or lists of numbers) into shot-local seconds"""
    def fix(v):
        return round(max(0.0, v - base - 0.12), 3)

    def cue(v):
        if v - base > 0.3:
            sfx.append((v - 0.1, "tap", .06))

    def walk(o):
        if isinstance(o, dict):
            r = {}
            for k, v in o.items():
                timed = k == "at" or k.endswith("At")
                if timed and isinstance(v, (int, float)) and not isinstance(v, bool):
                    r[k] = fix(v); cue(v)
                elif timed and isinstance(v, list):
                    r[k] = [fix(x) for x in v]
                    for x in v:
                        cue(x)
                else:
                    r[k] = walk(v)
            return r
        if isinstance(o, list):
            return [walk(x) for x in o]
        return o
    return walk(card)


def board(n, start, end, **kw):
    sc = scene(f"C{n}", "board", start, end, index=n - 1, head=CFG.get("series_head", ""), **kw)
    sfx.append((sc["start"] + 0.62, "confirm", .09))


def clip3d(sid, name, start, labels):
    """a rendered 3D clip, full frame; labels are pinned to its tracked points and timed in clip seconds"""
    tr = J(B3D, name + ".track.json"); TRACKS[name] = tr
    start = snap(start); end = snap(start + (tr["frames"] - 1) / tr["fps"])
    for k, v in tr["events"].items():
        if isinstance(v, (int, float)) and 0.1 < v < end - start:
            sfx.append((start + v, "pop", .08))
    return scene(sid, "clip3d", start, end, clip=name, labels=labels, events=tr["events"])


POP = {"L": [40, 132, 590, 390], "R": [1290, 132, 590, 390]}   # drawn on a 500 x 330 canvas and scaled up


def pops(sc, items):
    """small graphics that fly out from behind the full-size presenter: [(start, end, side, spec)], times on the narration clock"""
    out = []
    for start, end, side, spec in items:
        spec = dict(spec); start = max(sc["start"] + 0.1, start); end = min(end, sc["end"])
        assert end - start > 1.0, (sc["id"], spec["type"], start, end)
        out.append({"at": round(start - sc["start"], 3), "until": round(end - sc["start"], 3), "side": side, "rect": spec.pop("rect", None) or POP[side],
                    "bare": bool(spec.pop("bare", False)), "hold": bool(spec.pop("hold", False)), "front": bool(spec.pop("front", False)), "card": localize(spec, start)})
        sfx.append((start, "move", .07)); sfx.append((start + 0.32, "pop", .08))
    sc["pops"] = out


after_seg = lambda sid: snap(seg_end(sid) + 0.2)

# ---------- the scene plan ----------
_lib = os.path.join(BUILD, "tools", "plan_lib.py")          # vid, still, fit, cine, snd: helpers every plan can use
exec(compile(open(_lib, encoding="utf-8").read(), _lib, "exec"), globals())
_plan = os.path.join(SRC, "plan.py")
exec(compile(open(_plan, encoding="utf-8").read(), _plan, "exec"), globals())
# a full-presenter scene may name its own punch-in lines: scene(..., punch=[{"from": "phrase", "to": "phrase"}], keep_full=["phrase"])
PUNCH_HINTS = {sc["id"]: {k: sc.pop(k) for k in ("punch", "keep_full") if k in sc} for sc in scenes}

# a graphic marked "full" leaves its proof scene and becomes a full-frame scene of its own, with no presenter
split = []
for sc in scenes:
    if sc["kind"] != "proof" or not any((sh.get("card") or {}).get("full") for sh in sc["shots"]):
        split.append(sc); continue
    groups = []
    for sh in sc["shots"]:
        full = bool((sh.get("card") or {}).get("full"))
        if full or not groups or groups[-1][0]:
            groups.append([full, [sh]])
        else:
            groups[-1][1].append(sh)
    for n, (full, shs) in enumerate(groups):
        a, b = sc["start"] + shs[0]["at"], sc["start"] + shs[-1]["until"]
        part = {"id": sc["id"] + "abcdefgh"[n], "start": snap(a), "end": snap(b)}
        if full:
            part.update(kind="fullvis", take=None, card=shs[0]["card"], label=shs[0]["label"])
        else:
            part.update(kind="proof", take=sc["take"], shots=[{**sh, "at": round(sc["start"] + sh["at"] - a, 6), "until": round(sc["start"] + sh["until"] - a, 6)} for sh in shs])
        split.append(part)
scenes[:] = split
MARKS = [str(i + 1) for i in range(len(CH))] + ["\u2605"]
TRACK = CH + ([CFG["tracker_last"]] if CFG.get("tracker_last") else [])   # the last row is the closing call to action
chap, seen = 0, set()
for sc in scenes:
    if sc["kind"] == "board":
        chap = sc["index"] + 1
    elif sc["kind"] == "proof" and chap:
        sc["track"] = {"n": chap, "enter": chap not in seen, "titles": TRACK, "marks": MARKS}
        seen.add(chap)
for a, b in zip(scenes, scenes[1:]):
    assert abs(a["end"] - b["start"]) < 1e-6, (a["id"], b["id"], a["end"], b["start"])
assert scenes[0]["start"] == 0 and abs(scenes[-1]["end"] - DURATION) < 1e-6

# ---------- v6 defaults and checks ----------
_graphic = [sc for sc in scenes if sc["kind"] in ("fullvis", "clip3d", "board")]
if "PIP" not in globals() and _graphic:
    raise SystemExit('src/plan.py: this film has full-frame graphic scenes, so it needs the talking-head circle. Set PIP = {"crop": [left, top, side], '
                     '"size": 360} (the face of the presenter, measured on a frame of the takes), or PIP = False to leave the circle out on purpose.')
if "POSE" not in globals():
    # the corner presenter stands under the middle of the right-hand column (x 1540 to 1920), at the same size, and never closer than
    # 14 px to the edge of the frame at the presenter's widest gesture in the takes used beside the box
    _rt = [J(REN, t + "-alpha.json")["alpha_bounds_1920"][2] for t in {sc["take"] for sc in scenes if sc["kind"] == "proof" and sc.get("take")}
           if os.path.exists(os.path.join(REN, t + "-alpha.json"))]
    POSE = {"corner_x": round(min(1730 - 960 * 0.4, 1920 - 14 - max(_rt) * 0.4), 1)} if _rt else {}
if not WINDOW:
    import plan_checks
    plan_checks.run(scenes, MW, DURATION, CFG, globals().get("LOGOS") or {}, os.path.join(BUILD, "plan-checks.json"))

# ---------- presenter media ----------
bounds, tops = [1920, 1080, 0, 0], []
for t in takes:
    p = os.path.join(REN, t + "-alpha.json")
    if os.path.exists(p):
        b = json.load(open(p))["alpha_bounds_1920"]; tops.append(b[1])
        bounds = [min(bounds[0], b[0]), min(bounds[1], b[1]), max(bounds[2], b[2]), max(bounds[3], b[3])]
MATTES_READY = len(tops) == len(takes)
if not MATTES_READY:
    print("WARNING: not every matte exists yet; bounds come from the", len(tops), "that do")
if not tops:
    bounds, tops = [344, 66, 1534, 902], [66]
head_top = min(tops)
punch_origin = {"x": 955, "y": round(max(0.0, (1.4 * head_top - 56) / 0.4), 1)}
if not NO_MEDIA:
    for t in takes:
        for suffix in (".mp4", "-alpha.webm"):
            src, dst = os.path.join(REN, t + suffix), os.path.join(M, t + suffix)
            if os.path.exists(src) and not os.path.exists(dst):
                try:
                    os.link(src, dst)
                except OSError:
                    shutil.copy2(src, dst)
CLIPS_READY = True
for name in TRACKS:
    src_, dst = os.path.join(B3D, name + ".mp4"), os.path.join(M, name + ".mp4")
    if not os.path.exists(src_):
        CLIPS_READY = False; print("WARNING: 3D clip not rendered yet:", name); continue
    if not os.path.exists(dst) or os.path.getsize(dst) != os.path.getsize(src_):
        shutil.copy2(src_, dst)
open(os.path.join(BUILD, "tracks.js"), "w", encoding="utf-8").write("window.BLENDER_TRACKS=" + json.dumps(TRACKS, separators=(",", ":")) + ";\n")
sources = []
for sc in scenes:
    if sc["kind"] == "clip3d":
        sid = f"src-{sc['id']}"; sc["sources"] = [sid]
        if os.path.exists(os.path.join(M, sc["clip"] + ".mp4")):
            sources.append({"id": sid, "src": f"media/{sc['clip']}.mp4", "start": sc["start"], "duration": sc["end"] - sc["start"], "offset": 0.0, "track": 3})
        continue
    if sc["kind"] == "teaser":
        sc["sources"] = []
        for n, c in enumerate(sc["cuts"]):
            sid = f"src-{sc['id']}-{n}"; sc["sources"].append(sid)
            sources.append({"id": sid, "src": f"media/{c['clip']}.mp4", "start": sc["start"] + c["at"], "duration": min(c["until"], sc["end"] - sc["start"]) - c["at"], "offset": c["offset"], "track": 3})
        continue
    for n_, sh in enumerate(sc.get("shots", [])):          # a screen recording playing inside the box (a shot with "video")
        if sh.get("video"):
            vid_ = f"vid-{sc['id']}-{n_}"; need = sh["until"] - sh["at"]
            assert sh["video_s"] >= need - 0.05, f"{sc['id']} {sh['label']}: clip {sh['video']} is {sh['video_s']}s, the shot needs {need:.2f}s"
            sources.append({"id": vid_, "src": f"media/{sh['video']}.mp4", "start": sc["start"] + sh["at"], "duration": need, "offset": 0.0, "track": 5})
            sh["node"] = vid_
    if not sc["take"]:
        sc["sources"] = []; continue
    wide = sc["kind"] == "wide"
    sid = f"src-{sc['id']}"
    have = (min(sc["end"], COVER[sc["take"]][1] - 0.02) if sc.get("blur") else sc["end"]) - sc["start"]   # a scene with a blurred tail runs past its take
    sources.append({"id": sid, "src": f"media/{sc['take']}" + (".mp4" if wide else "-alpha.webm"), "start": sc["start"],
                    "duration": have, "offset": sc["start"] - takes[sc["take"]]["master_start"], "track": 1 if wide else 7})
    sc["sources"] = [sid]
    if wide and sc.get("pops"):
        sources.append({"id": sid + "-a", "src": f"media/{sc['take']}-alpha.webm", "start": sc["start"], "duration": have,
                        "offset": sc["start"] - takes[sc["take"]]["master_start"], "track": 7})
        sc["sources"].append(sid + "-a")
    if sc.get("blur"):
        # A blurred copy of the take's last second, then its last half second played slowly back and forth to the end of the film.
        # STAND-IN for the hold after the presenter's last word: a new closing take with a quiet tail replaces the back-and-forth part.
        lead = 1.0; b0 = SPEECH_END - lead; tk = takes[sc["take"]]; a_in = b0 - tk["master_start"]; real = COVER[sc["take"]][1] - b0 - 0.04
        need = sc["end"] - b0; unit = 0.44; out = os.path.join(M, sc["id"] + "-blur.mp4")
        src_take = os.path.join(REN, sc["take"] + ".mp4")
        if (not NO_MEDIA or not os.path.exists(out)) and os.path.exists(src_take):
            look = "gblur=sigma=8,eq=brightness=-0.035:saturation=0.92"
            if real >= need:
                graph = f"[0:v]fps=25,trim=0:{need + 0.2:.3f},setpts=PTS-STARTPTS,{look}[v]"
            else:
                loops = int((need - real) / (unit * 4)) + 2
                graph = (f"[0:v]fps=25,split=2[x][y];[x]trim=0:{real:.3f},setpts=PTS-STARTPTS[a];"
                         f"[y]trim={real - unit:.3f}:{real:.3f},setpts=2*(PTS-STARTPTS),fps=25,split=2[f1][f2];[f2]reverse[r];[f1][r]concat=n=2,loop=loop={loops}:size={int(round(unit * 4 * 25))}:start=0,setpts=N/25/TB[lp];"
                         f"[a][lp]concat=n=2,{look},trim=0:{need + 0.2:.3f},setpts=PTS-STARTPTS[v]")
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{a_in:.3f}", "-i", src_take, "-filter_complex", graph, "-map", "[v]",
                            "-an", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", "-r", "25", out], check=True)
        st = math.ceil(b0 * FPS) / FPS
        sources.append({"id": sid + "-b", "src": f"media/{sc['id']}-blur.mp4", "start": st, "duration": sc["end"] - st, "offset": st - b0, "track": 2})
        sc["blur"]["source"] = sid + "-b"

# ---------- the talking-head circle (a plan that sets PIP) ----------
# On every unbroken stretch of full-frame graphics (cine scenes, 3D clips, chapter boards) the page shows a small circle of the presenter's
# face, bottom right. Each stretch gets one small square clip cut from the takes on the narration clock, so the presenter's mouth matches
# the voice. A stretch that crosses from one take to the next switches on the first whole frame of the next take; a gap between
# two takes (a few hundredths of a second) holds the last frame.
pips = []
if globals().get("PIP"):
    import hashlib
    _crop, _size = PIP["crop"], int(PIP.get("size", 360))
    _order = sorted(takes, key=lambda t: takes[t]["master_start"])
    _runs = []
    for sc in scenes:
        if sc["kind"] in ("fullvis", "clip3d", "board"):
            if _runs and abs(_runs[-1][1] - sc["start"]) < 1e-6:
                _runs[-1][1] = sc["end"]
            else:
                _runs.append([sc["start"], sc["end"]])
    _sig_path = os.path.join(M, "pip.json")
    _old = json.load(open(_sig_path)) if os.path.exists(_sig_path) else {}
    _new = {}
    for n, (a, b) in enumerate(_runs):
        pieces, t = [], a
        while t < b - 1e-6:
            tk = [k for k in _order if COVER[k][0] <= t + 1e-6][-1]
            i = _order.index(tk)
            sw = b if i + 1 >= len(_order) else min(b, math.ceil(COVER[_order[i + 1]][0] * FPS - 1e-6) / FPS)
            assert sw > t + 1e-6, (n, tk, t, sw)
            pieces.append((tk, round(t, 6), round(sw, 6))); t = sw
        name = f"pip-{n:02d}"; out = os.path.join(M, name + ".mp4")
        sig = hashlib.md5(json.dumps([pieces, _crop, _size, FPS, "clock-v2"]).encode()).hexdigest()
        _new[name] = sig
        if not os.path.exists(out) or _old.get(name) != sig:
            cmd, graph = ["ffmpeg", "-y", "-v", "error"], ""
            for k, (tk, p0, p1) in enumerate(pieces):
                off = p0 - takes[tk]["master_start"]; nf = int(round((p1 - p0) * FPS))
                assert off >= -1e-6 and nf > 0, (name, tk, off, nf)
                cmd += ["-ss", f"{max(0.0, off):.4f}", "-t", f"{p1 - p0 + 1.0:.4f}", "-i", os.path.join(REN, tk + ".mp4")]
                # start_time=0 pins frame k to k/FPS on the narration clock (without it the first frame could land one frame late)
                graph += (f"[{k}:v]fps={FPS}:start_time=0,tpad=stop_mode=clone:stop_duration=2,trim=end_frame={nf},setpts=PTS-STARTPTS,"
                          f"crop={_crop[2]}:{_crop[2]}:{_crop[0]}:{_crop[1]},scale={_size}:{_size}:flags=lanczos,setsar=1[v{k}];")
            graph += "".join(f"[v{k}]" for k in range(len(pieces))) + f"concat=n={len(pieces)}:v=1:a=0[v]"
            subprocess.run(cmd + ["-filter_complex", graph, "-map", "[v]", "-an", "-c:v", "libx264", "-crf", "15", "-preset", "medium", "-g", "12",
                                  "-pix_fmt", "yuv420p", "-r", str(FPS), out], check=True)
            got = int(subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries", "stream=nb_read_frames",
                                      "-of", "default=nw=1:nk=1", out], capture_output=True, text=True).stdout.strip())
            assert got == int(round((b - a) * FPS)), (name, got, (b - a) * FPS)
            print(f"  {name}: {a:.3f}-{b:.3f}s, {got} frames, takes " + ", ".join(f"{tk} to {p1:.3f}" for tk, p0, p1 in pieces))
        sources.append({"id": name, "src": f"media/{name}.mp4", "start": a, "duration": b - a, "offset": 0.0, "track": 9})
        pips.append({"id": name, "start": a, "end": b, "pieces": [[tk, p0, p1] for tk, p0, p1 in pieces]})
    json.dump(_new, open(_sig_path, "w"), indent=1)
    print(f"talking-head circle: {len(pips)} stretches, {sum(p['end'] - p['start'] for p in pips):.1f}s")

# ---------- punch-ins ----------
wide_scenes = [sc for sc in scenes if sc["kind"] == "wide"]
json.dump([{"text": w["w"], "start": w["s"], "end": w["e"]} for w in MW], open(os.path.join(BUILD, "words.json"), "w", encoding="utf-8"))
json.dump({"schema": 1, "fps": FPS, "offset": 0, "scenes": [{"id": sc["id"], "start": sc["start"], "end": sc["end"], **PUNCH_HINTS.get(sc["id"], {})} for sc in wide_scenes if not sc.get("nopunch")]},
          open(os.path.join(BUILD, "punch-plan.json"), "w"), indent=1)
r = subprocess.run([sys.executable, os.path.join(BUILD, "tools", "punch_windows.py"), os.path.join(BUILD, "words.json"),
                    os.path.join(BUILD, "punch-plan.json"), "-o", os.path.join(BUILD, "punch.json")], capture_output=True, text=True)
print(r.stdout.strip()[-1500:]); print(r.stderr.strip()[-600:])
punch = J(BUILD, "punch.json") if os.path.exists(os.path.join(BUILD, "punch.json")) else {"scenes": {}}
cut_frames = set()
for sc in wide_scenes:
    info = punch.get("scenes", {}).get(sc["id"], {})
    # a punch-in and a fly-out graphic never share the frame: the presenter fills it when cropped in, so the graphic wins
    busy = sc.get("pops", []) + ([sc["title3d"]] if sc.get("title3d") else [])          # a fly-out card or the name title holds the full frame
    sc["windows"] = [w for w in info.get("windows", []) if not any(w[0] < p["until"] + 0.05 and w[1] > p["at"] - 0.05 for p in busy)]
    for a, b in sc["windows"]:
        cut_frames.update([round((sc["start"] + a) * FPS), round((sc["start"] + b) * FPS)])
for sc in scenes:
    cut_frames.add(round(sc["start"] * FPS))
    for c in sc.get("cuts", [])[1:]:
        cut_frames.add(round((sc["start"] + c["at"]) * FPS))
    for sh in sc.get("shots", []):
        cut_frames.add(round((sc["start"] + sh["at"]) * FPS))
cut_frames.discard(0)

# ---------- sound ----------
SR = 48000
N = int(round(DURATION * SR))


def read(path):
    return np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"]), dtype="<f4")


def write(path, samples):
    with wave.open(path, "wb") as o:
        o.setparams((1, 2, SR, 0, "NONE", "not compressed"))
        o.writeframes((np.clip(samples, -1, 1) * 32767).astype("<i2").tobytes())


sfx.sort(); kept = []
for when, name, gain in sfx:                      # thin crowded cues: one sound per quarter second
    if 0.02 < when < DURATION - 0.5 and (not kept or when - kept[-1][0] >= 0.25):
        kept.append((when, name, gain))
sfx = kept
if not NO_MEDIA:
    voice = np.zeros(N, np.float32)
    a = read(PATH("voice")); n = min(len(a), N); voice[:n] = a[:n]
    write(os.path.join(M, ".voice.wav"), voice)
    bed = read(PATH("music"))
    music = np.zeros(N, np.float32); xf = 96000; pos = 0; first = True
    while pos < N:
        chunk = bed if first else bed[xf:]
        if not first:
            ph = np.linspace(0, 1, xf, dtype=np.float32); n = min(xf, N - (pos - xf))
            music[pos - xf:pos - xf + n] = music[pos - xf:pos - xf + n] * np.cos(ph[:n] * np.pi / 2) + bed[:n] * np.sin(ph[:n] * np.pi / 2)
        n = min(len(chunk), N - pos); music[pos:pos + n] = chunk[:n]; pos += n; first = False
    music[:16000] *= np.linspace(0, 1, 16000, dtype=np.float32)
    fade = int(2.2 * SR); music[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
    write(os.path.join(M, ".bed.wav"), music)
    fx = np.zeros(N, np.float32); bank = PATH("sfx"); cache = {}
    for when, name, gain in sfx:
        s_ = cache.setdefault(name, read(os.path.join(bank, name + ".wav")))
        o = int(round(when * SR)); n = min(len(s_), N - o)
        if n > 0:
            fx[o:o + n] += s_[:n] * gain / (np.abs(s_).max() or 1)
    write(os.path.join(M, ".fx.wav"), fx)
    graph = ("[0:a]aformat=channel_layouts=stereo,asplit=2[voice][key];"
             "[1:a]aformat=channel_layouts=stereo,volume=0.145[music];"
             "[music][key]sidechaincompress=threshold=0.025:ratio=2.3:attack=30:release=400[bed];"
             "[2:a]aformat=channel_layouts=stereo[fx];"
             "[voice][bed][fx]amix=inputs=3:normalize=0,loudnorm=I=-16:TP=-2.0:LRA=9,volume=0.9dB,"   # measured -17.1 LUFS without this trim; it lifts the mix to about -16.2
             f"aresample=48000,apad=whole_len={N},atrim=end_sample={N},asetpts=N/SR/TB")
    subprocess.run(["ffmpeg", "-y", "-v", "warning", "-i", os.path.join(M, ".voice.wav"), "-i", os.path.join(M, ".bed.wav"),
                    "-i", os.path.join(M, ".fx.wav"), "-filter_complex", graph, "-c:a", "pcm_s16le", os.path.join(M, "mix.wav")], check=True)
    for f in (".voice.wav", ".bed.wav", ".fx.wav"):
        os.remove(os.path.join(M, f))

# ---------- captions ----------
FIX = {"sync": None}


def stamp(t):
    ms = int(round(t * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


cues, cur = [], []
for k, w in enumerate(MW):
    cur.append(w)
    text = " ".join(x["w"] for x in cur)
    last = k == len(MW) - 1 or MW[k + 1]["seg"] != w["seg"]
    if len(text) >= 38 or w["w"][-1:] in ".?!" or last:
        for wrong, right in (CFG.get("caption_fixes") or {}).items():
            text = text.replace(wrong, right)
        cues.append([cur[0]["s"], cur[-1]["e"], text]); cur = []
for i in range(len(cues) - 1):
    if cues[i][1] > cues[i + 1][0]:
        cues[i][1] = cues[i + 1][0] - 0.001
open(os.path.join(BUILD, "episode.srt"), "w", encoding="utf-8").write(
    "".join(f"{i + 1}\n{stamp(a)} --> {stamp(b)}\n{t}\n\n" for i, (a, b, t) in enumerate(cues)))

# ---------- project files ----------
w0, w1 = WINDOW if WINDOW else (0.0, DURATION)
w0, w1 = snap(w0), min(snap(w1), DURATION)
out_dur = w1 - w0
data = {"duration": DURATION, "fps": FPS, "scenes": scenes, "bounds": bounds, "punchOrigin": punch_origin, "chapters": CH, "window": [w0, w1] if WINDOW else None,
        "pips": [{k: p[k] for k in ("id", "start", "end")} for p in pips], "logos": globals().get("LOGOS", {}), "pose": globals().get("POSE", {})}
if CFG.get("chapter_art"):
    data["chapterArt"] = list(CFG["chapter_art"])          # the icon on each chapter card
open(os.path.join(BUILD, "data.js"), "w", encoding="utf-8").write("window.EP=" + json.dumps(data, ensure_ascii=False) + ";\n")
tags = []
for s_ in sources:
    a, b = max(s_["start"], w0), min(s_["start"] + s_["duration"], w1)
    if b - a <= 0.001:
        continue
    tags.append(f'<video id="{s_["id"]}" class="clip" src="{s_["src"]}" data-start="{a - w0:.6f}" data-duration="{b - a:.6f}" '
                f'data-track-index="{s_["track"]}" data-media-start="{s_["offset"] + (a - s_["start"]):.6f}" data-volume="0" muted playsinline preload="metadata"></video>')
sections = []
for sc in scenes:
    if sc["kind"] == "wide" and not sc.get("pops") and not sc.get("title3d"):
        continue
    a, b = max(sc["start"], w0), min(sc["end"], w1)
    if b - a <= 0.001:
        continue
    sections.append(f'<section id="scene-{sc["id"]}" class="clip" data-start="{a - w0:.6f}" data-duration="{b - a:.6f}" data-track-index="2" data-layout-allow-overflow></section>')
audio = f'<audio id="sound" class="clip" src="media/mix.wav" data-start="0" data-duration="{out_dur:.6f}" data-media-start="{w0:.6f}" data-track-index="0"></audio>'
import html as _html
TITLE = _html.escape(CFG.get("title", "Operator Desk episode"))
html = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{TITLE}</title>
<link rel="stylesheet" href="assets/locked-stage.css"><link rel="stylesheet" href="assets/proof.css"><link rel="stylesheet" href="assets/operator-desk-elements.css"><link rel="stylesheet" href="assets/desk-scenes.css"><link rel="stylesheet" href="assets/desk-cine.css"><link rel="stylesheet" href="src/extra.css"></head><body>
<main data-composition-id="operator-desk" data-width="1920" data-height="1080" data-duration="{out_dur:.6f}" data-fps="{FPS}" style="width:1920px;height:1080px">
<div id="stage" class="operator-desk-stage" aria-hidden="true" data-layout-allow-overflow><div class="stage-grain"><div class="stage-grain-field" data-layout-allow-overflow></div><div class="stage-grain-wash" data-layout-allow-overflow></div></div></div>
<div id="media-bin">{''.join(tags)}</div>
{audio}
<div id="studio" data-layout-allow-overflow></div>
<div id="scenes" data-layout-allow-overflow>{''.join(sections)}</div>
<div id="over" data-layout-allow-overflow></div>
<div id="presenter" class="operator-desk-presenter" data-layout-allow-overflow></div>
<div id="front-layer" data-layout-allow-overflow></div>
</main><script src="assets/gsap.min.js"></script><script src="assets/stage-ripple.js"></script><script src="assets/locked-stage.js"></script><script src="assets/tutorial-guides.js"></script><script src="assets/operator-desk-elements.js"></script>
<script src="data.js"></script><script src="tracks.js"></script><script src="assets/desk-draw.js"></script><script src="assets/desk-graphics-a.js"></script><script src="assets/desk-graphics-b.js"></script><script src="assets/desk-flyouts.js"></script><script src="assets/desk-graphics-o.js"></script><script src="assets/desk-logo-cards.js"></script><script src="assets/desk-cine-kit.js"></script><script src="assets/desk-cine-a.js"></script><script src="assets/desk-cine-b.js"></script><script src="src/graphics-extra.js"></script><script src="assets/desk-scenes.js"></script>
<script>window.__timelines=window.__timelines||{{}};window.__timelines["operator-desk"]=window.__episodeTimeline;</script></body></html>"""
open(os.path.join(BUILD, "index.html"), "w", encoding="utf-8").write(html)
if WINDOW is None:
    json.dump({"duration": DURATION, "frames": int(round(DURATION * FPS)), "cut_frames": sorted(cut_frames),
               "scenes": [{k: sc[k] for k in ("id", "kind", "start", "end", "take")} for sc in scenes],
               "sfx": [[round(a, 3), b, c] for a, b, c in sfx], "caption_cues": len(cues), "punch_origin": punch_origin, "bounds": bounds,
               "mattes_ready": MATTES_READY, "clips_ready": CLIPS_READY, "pips": pips,
               "shots": [{"scene": sc["id"], "label": sh["label"], "type": (sh.get("card") or {}).get("type", "screen"),
                          "start": round(sc["start"] + sh["at"], 4), "end": round(sc["start"] + sh["until"], 4)} for sc in scenes for sh in sc.get("shots", [])] +
                        [{"scene": sc["id"], "label": sc["label"], "type": sc["card"]["type"], "start": sc["start"], "end": sc["end"]} for sc in scenes if sc["kind"] == "fullvis"]}, open(os.path.join(BUILD, "timeline.json"), "w"), indent=1)
wide_s = sum(sc["end"] - sc["start"] for sc in wide_scenes)
tight_s = sum(b - a for sc in wide_scenes for a, b in sc["windows"])
print(f"duration {DURATION:.3f}s = {int(round(DURATION * FPS))} frames, {len(scenes)} scenes, {len(sources)} sources, {len(cues)} caption cues, "
      f"{len(sfx)} sounds, {len(cut_frames)} cuts, bounds {bounds}, punch origin {punch_origin}")
print(f"full-avatar time {wide_s:.1f}s, cropped in {tight_s:.1f}s ({100 * tight_s / max(wide_s, 1e-6):.0f}%)")
for sc in scenes:
    print(f'  {sc["start"]:7.2f}  {sc["end"] - sc["start"]:6.2f}  f{int(round(sc["start"] * FPS)):5d}  {sc["id"]:4} {sc["kind"]:5} {sc["take"] or "-":4} {len(sc.get("shots", []))} shots')
