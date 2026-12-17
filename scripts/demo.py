"""The free demo film: proves the whole chain on your machine with no account, no key and no paid call.

  python scripts/demo.py                 build episodes/demo and write contact sheets of every shot (a few minutes)
  python scripts/demo.py --window 0 12   also render seconds 0 to 12 as a real video (a test render)
  python scripts/demo.py --render        also render the whole film, finish it and copy it to the delivery folder
  python scripts/demo.py --redraw        draw the stand-ins again (after a change to this script or to examples/demo/narration.txt)

What stands in for the paid parts:
  voice       your computer's built-in text to speech (Windows, macOS, or espeak on Linux); soft tone pips when there is none.
              Word timings are estimated from each sentence's audio, so cuts land near the words, not exactly on them.
  presenter   a drawn placeholder figure whose mouth follows the audio, written in the same three files a real take has
              (<take>.mp4, <take>-alpha.webm, <take>-alpha.json)
  screens     a drawn "notes app" still and a short typed clip, in the same shape scripts/screen_clips.py produces

Everything after those stand-ins is the real pipeline: scripts/voice.py join, scripts/takes.py plan, scripts/check_takes.py,
the engine (tools/desk_build.py), stills, the renderer and the finishing pass. The scene plan it builds is
examples/demo/src/plan.py: read that file as the worked example before writing your own plan.

Run it again at any time: finished parts are kept. --redraw draws the stand-in voice, presenter and screens again."""
import json, math, os, platform, re, shutil, subprocess, sys, tempfile, wave

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _common as C
import voice as V

import numpy as np
from PIL import Image, ImageDraw, ImageFont

SLUG = "demo"
REDRAW = "--redraw" in sys.argv
EX = os.path.join(C.ROOT, "examples", "demo")
SR = 44100
PFPS = 25                                   # presenter takes are 25 fps, like the real ones


def say(msg):
    print(msg, flush=True)


def py(*args, cwd=None):
    r = subprocess.run([sys.executable, *args], cwd=cwd or C.ROOT, env=dict(os.environ, LFVA_DEMO="1"))
    if r.returncode:
        raise SystemExit(f"demo: step failed: python {' '.join(args)}")


def font(size, bold=False):
    for name in (("arialbd.ttf", "Arial Bold.ttf", "DejaVuSans-Bold.ttf") if bold else ("arial.ttf", "Arial.ttf", "DejaVuSans.ttf")):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    try:
        return ImageFont.load_default(size=size)
    except TypeError:
        return ImageFont.load_default()


# ---------------------------------------------------------------- placeholder voice
def decode(path, sr=SR):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype="<i2").astype(np.float32) / 32768.0


def os_tts(items):
    """[(text, wav path)] through the operating system's own speech. Returns the engine's name, or None when there is none."""
    system = platform.system()
    try:
        if system == "Windows":
            lst = os.path.join(tempfile.gettempdir(), "lfva-demo-tts.json")
            json.dump([{"text": t, "out": o} for t, o in items], open(lst, "w", encoding="utf-8"))
            ps = ("$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Speech; "
                  "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.Rate = 1; "
                  "foreach ($i in (Get-Content -Raw -Encoding UTF8 -LiteralPath $env:LFVA_TTS_LIST | ConvertFrom-Json)) "
                  "{ $s.SetOutputToWaveFile($i.out); $s.Speak($i.text) }; $s.Dispose()")
            r = subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-Command", ps], env={**os.environ, "LFVA_TTS_LIST": lst},
                               capture_output=True, text=True, timeout=600)
            os.remove(lst)
            name = "Windows speech"
        elif system == "Darwin":
            for t, o in items:
                r = subprocess.run(["say", "-o", o, "--data-format=LEI16@22050", t], capture_output=True, text=True, timeout=120)
                if r.returncode:
                    break
            name = "macOS say"
        else:
            exe = shutil.which("espeak-ng") or shutil.which("espeak")
            if not exe:
                return None
            for t, o in items:
                r = subprocess.run([exe, "-s", "165", "-w", o, t], capture_output=True, text=True, timeout=120)
                if r.returncode:
                    break
            name = os.path.basename(exe)
        ok = r.returncode == 0 and all(os.path.exists(o) and os.path.getsize(o) > 1000 for _, o in items)
        return name if ok else None
    except Exception:
        return None


def pips(text):
    """no speech engine: one soft tone per word, so the film still has a clock. Returns (samples, [(word, start, end)])."""
    out, marks, pos = [], [], 0.0
    for k, w in enumerate(text.split()):
        d = 0.16 + 0.022 * len(w); n = int(d * SR); t = np.arange(n) / SR
        f = 196 * 2 ** ((k * 5 % 12) / 12)
        tone = 0.16 * np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.02) * np.exp(-3.5 * t / d)
        out += [tone, np.zeros(int(0.07 * SR))]; marks.append((w, pos, pos + d)); pos += d + 0.07
    return np.concatenate(out).astype(np.float32), marks


def demo_voice(ep):
    """voice/seg/<id>/{vo.mp3, script.txt, words.json} for every segment of narration.txt"""
    segs = V.parse(open(os.path.join(ep, "narration.txt"), encoding="utf-8").read())
    todo = []
    for s in segs:
        d = os.path.join(ep, "voice", "seg", s["id"])
        same = all(os.path.exists(os.path.join(d, f)) for f in ("vo.mp3", "script.txt", "words.json")) and \
            open(os.path.join(d, "script.txt"), encoding="utf-8").read() == s["text"]
        if REDRAW or not same:
            todo.append((s, d))
    if not todo:
        say("  placeholder voice: already there"); return
    tmp = tempfile.mkdtemp(prefix="lfva_demo_")
    try:
        jobs = []
        for s, d in todo:
            for k, sent in enumerate(x for x in re.split(r"(?<=[.?!])\s+", s["text"].replace("\n", " ")) if x.strip()):
                jobs.append((s["id"], sent.strip(), os.path.join(tmp, f"{s['id']}-{k:02d}.wav")))
        engine = os_tts([(t, o) for _, t, o in jobs])
        say(f"  placeholder voice: {engine or 'no speech engine found, using tone pips'}")
        for s, d in todo:
            os.makedirs(d, exist_ok=True)
            audio, words, pos = [], [], 0.0
            for sid, sent, wav in jobs:
                if sid != s["id"]:
                    continue
                if engine:
                    a = decode(wav)
                    loud = np.where(np.abs(a) > 0.02 * max(1e-6, np.abs(a).max()))[0]
                    lo, hi = (loud[0] / SR, loud[-1] / SR) if len(loud) else (0.0, len(a) / SR)
                    a = a[max(0, int((lo - 0.03) * SR)):int((hi + 0.06) * SR)]          # trim the engine's own silence
                    toks = sent.split(); wts = [len(re.sub(r"[^A-Za-z0-9]", "", w)) + 2 for w in toks]
                    span, t = len(a) / SR - 0.09, 0.03
                    marks = []
                    for w, wt in zip(toks, wts):
                        dur = span * wt / sum(wts); marks.append((w, t, t + dur * 0.92)); t += dur
                else:
                    a, marks = pips(sent)
                words += [{"text": w, "start": round(pos + a0, 3), "end": round(pos + b0, 3)} for w, a0, b0 in marks]
                gap = np.zeros(int(0.3 * SR), np.float32)
                audio += [a, gap]; pos += (len(a) + len(gap)) / SR
            audio = np.concatenate(audio[:-1]) if audio else np.zeros(SR, np.float32)
            peak = np.abs(audio).max() or 1.0
            wavp = os.path.join(tmp, s["id"] + ".wav")
            with wave.open(wavp, "wb") as w:
                w.setparams((1, 2, SR, 0, "NONE", "not compressed")); w.writeframes((audio / peak * 0.7 * 32767).astype("<i2").tobytes())
            C.run(["ffmpeg", "-y", "-v", "error", "-i", wavp, "-c:a", "libmp3lame", "-b:a", "192k", "-ar", str(SR), "-ac", "1", os.path.join(d, "vo.mp3")])
            open(os.path.join(d, "script.txt"), "w", encoding="utf-8").write(s["text"])
            C.write_json(os.path.join(d, "words.json"), {"text": s["text"], "words": words, "timings": "estimated by scripts/demo.py"})
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


# ---------------------------------------------------------------- placeholder presenter
SKIN, SKIN_D, HAIR, SHIRT, SHIRT_D, INK = "#f0b98d", "#dba37a", "#2a2a3a", "#2f8f96", "#236f75", "#10243b"


def figure():
    """the drawn presenter on a 1920 x 1080 transparent frame, returned at 960 x 540 with its mouth and eye sprites"""
    im = Image.new("RGBA", (1920, 1080), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse((400, 540, 1510, 1500), fill=SHIRT)                                  # shoulders and torso
    d.polygon([(860, 560), (1050, 560), (955, 700)], fill=SHIRT_D)                 # collar
    d.rounded_rectangle((888, 380, 1022, 590), 46, fill=SKIN_D)                    # neck
    d.ellipse((822, 232, 862, 312), fill=SKIN_D); d.ellipse((1048, 232, 1088, 312), fill=SKIN_D)   # ears
    d.ellipse((837, 125, 1073, 415), fill=SKIN)                                    # head
    d.chord((831, 110, 1079, 306), 180, 360, fill=HAIR)                            # hair
    d.rounded_rectangle((878, 226, 932, 236), 5, fill=HAIR); d.rounded_rectangle((978, 226, 1032, 236), 5, fill=HAIR)   # brows
    d.rounded_rectangle((760, 850, 1150, 946), 22, fill="#ffe14f")                 # the badge, below where the name title sits
    f = font(44, True); t = "PLACEHOLDER"; w = d.textlength(t, font=f); d.text((955 - w / 2, 874), t, fill=INK, font=f)
    f2 = font(30); t = "your avatar goes here"; w = d.textlength(t, font=f2); d.text((955 - w / 2, 966), t, fill="#d9f2f4", font=f2)
    base = im.resize((960, 540), Image.LANCZOS)

    def sprite(w, h, draw):
        s = Image.new("RGBA", (w * 4, h * 4), (0, 0, 0, 0)); draw(ImageDraw.Draw(s)); return s.resize((w, h), Image.LANCZOS)
    mouths = []
    for k in range(6):                                                             # 0 closed ... 5 wide
        def m(dr, k=k):
            if k == 0:
                dr.arc((40, 20, 200, 110), 20, 160, fill="#8a3b3b", width=14)
            else:
                hh = 8 + k * 8
                dr.ellipse((50, 80 - hh, 190, 80 + hh), fill="#6b2323"); dr.ellipse((84, 80 + hh * .2, 156, 80 + hh * .95), fill="#d0706c")
        mouths.append(sprite(60, 44, m))
    eye_open = sprite(60, 16, lambda dr: (dr.ellipse((14, 10, 58, 54), fill=INK), dr.ellipse((182, 10, 226, 54), fill=INK)))
    eye_shut = sprite(60, 16, lambda dr: (dr.rounded_rectangle((10, 26, 62, 38), 6, fill=INK), dr.rounded_rectangle((178, 26, 230, 38), 6, fill=INK)))
    return base, mouths, eye_open, eye_shut


def backdrop(path):
    yy, xx = np.mgrid[0:1080, 0:1920].astype(np.float32)
    g = yy / 1080
    r = np.clip(1 - np.hypot((xx - 960) / 1100, (yy - 420) / 760), 0, 1) ** 1.6
    rgb = np.stack([22 - 10 * g + 26 * r, 50 - 22 * g + 44 * r, 79 - 33 * g + 58 * r], -1)
    im = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    d.text((48, 1024), "PLACEHOLDER PRESENTER  ·  scripts/demo.py drew this stand-in; a real take from your avatar replaces it", fill="#6f8fb0", font=font(24))
    im.save(path)


def demo_presenter(ep):
    P = os.path.join(ep, "presenter"); REN = os.path.join(P, "renders"); os.makedirs(REN, exist_ok=True)
    takes = C.read_json(os.path.join(P, "takes.json"))
    todo = [t for t in takes if REDRAW or not all(os.path.exists(os.path.join(REN, t + x)) for x in (".mp4", "-alpha.webm", "-alpha.json"))]
    if not todo:
        say("  placeholder presenter: already there"); return
    base, mouths, eye_open, eye_shut = figure()
    bg = os.path.join(P, "placeholder-backdrop.png"); backdrop(bg)
    box = base.getbbox()                                                           # (left, top, right, bottom) at 960 x 540
    for t in sorted(todo):
        audio = os.path.join(P, "takes", t + ".mp3"); n = int(round(takes[t]["seconds"] * PFPS))
        a = decode(audio, 8000); hop = 8000 // PFPS
        env = np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop] ** 2)) if (i + 1) * hop <= len(a) else 0.0 for i in range(n)])
        env = env / (np.percentile(env, 95) or 1.0)
        cmd = ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pixel_format", "rgba", "-video_size", "960x540", "-framerate", str(PFPS), "-i", "-",
               "-loop", "1", "-framerate", str(PFPS), "-i", bg, "-i", audio,
               "-filter_complex", "[0:v]split=2[a][b];[b]scale=1920:1080:flags=lanczos[fg];[1:v][fg]overlay=shortest=1,format=yuv420p[full]",
               "-map", "[a]", "-an", "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-crf", "20", "-b:v", "0", "-g", "15", "-deadline", "realtime",
               "-cpu-used", "5", "-row-mt", "1", "-auto-alt-ref", "0", os.path.join(REN, t + "-alpha.building.webm"),
               "-map", "[full]", "-map", "2:a", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", str(PFPS),
               "-c:a", "aac", "-b:a", "160k", "-t", f"{n / PFPS:.3f}", os.path.join(REN, t + ".building.mp4")]
        enc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        xs = []
        for i in range(n):
            u = i / PFPS
            dx, dy = int(round(3 * math.sin(u * 0.9))), int(round(1.5 * math.sin(u * 1.7)))
            fr = Image.new("RGBA", (960, 540), (0, 0, 0, 0)); fr.paste(base, (dx, dy))
            lvl = int(round(min(1.0, max(0.0, env[i] - 0.12) * 1.25) * 5))
            fr.alpha_composite(mouths[lvl], (477 - 30 + dx, 168 - 22 + dy))
            blink = (u % 3.7) < 0.12
            fr.alpha_composite(eye_shut if blink else eye_open, (477 - 30 + dx, 131 - 8 + dy))
            enc.stdin.write(fr.tobytes()); xs.append(dx)
        enc.stdin.close()
        if enc.wait():
            raise SystemExit(f"demo: ffmpeg failed while drawing take {t}")
        os.replace(os.path.join(REN, t + "-alpha.building.webm"), os.path.join(REN, t + "-alpha.webm"))
        os.replace(os.path.join(REN, t + ".building.mp4"), os.path.join(REN, t + ".mp4"))
        b = [(box[0] + min(xs)) * 2, max(0, box[1] - 2) * 2, (box[2] + max(xs)) * 2, 1080]
        C.write_json(os.path.join(REN, t + "-alpha.json"), {"take": t, "frames": n, "fps": PFPS, "alpha_bounds_1920": b, "placeholder": True})
        say(f"  placeholder presenter: {t}  {n} frames")
    media = os.path.join(ep, "build", "media")                                    # the engine stages a take once: clear the old copies
    for f in [t + x for t in todo for x in (".mp4", "-alpha.webm")] + ["pip.json"]:
        if os.path.exists(os.path.join(media, f)):
            os.remove(os.path.join(media, f))


# ---------------------------------------------------------------- placeholder screens
W, H = 1474, 834                                                                   # the clip shape the box shows


def app_frame(title, rows=(), typed=None, answer=0.0):
    im = Image.new("RGB", (W, H), "#fbfcfa"); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 64), fill="#e9edf1")
    for k, c in enumerate(("#ff5f57", "#febc2e", "#28c840")):
        d.ellipse((24 + k * 30, 22, 44 + k * 30, 42), fill=c)
    d.text((140, 18), title, fill="#39424e", font=font(26, True))
    d.rectangle((0, 64, 300, H), fill="#f1f3f5")
    for k, name in enumerate(("Inbox", "Scripts", "Checklist", "Renders")):
        if k == 2 and typed is None:
            d.rounded_rectangle((20, 112 + k * 62, 280, 162 + k * 62), 10, fill="#dfe6ee")
        d.text((44, 122 + k * 62), name, fill="#39424e", font=font(26))
    if typed is None:
        d.text((400, 150), "Episode checklist", fill="#111827", font=font(46, True))
        d.text((400, 220), "Demo data, drawn by scripts/demo.py", fill="#6b7280", font=font(24))
        for k, row in enumerate(rows):
            y = 300 + k * 56
            d.rounded_rectangle((400, y + 2, 428, y + 30), 6, outline="#9aa5b1", width=3)
            d.text((446, y), row, fill="#1f2937", font=font(30))
    else:
        d.text((400, 130), "Ask the assistant", fill="#111827", font=font(42, True))
        d.rounded_rectangle((400, 210, 1380, 300), 16, fill="#ffffff", outline="#2866bb", width=4)
        d.text((426, 236), typed + ("|" if answer <= 0 else ""), fill="#111827", font=font(30))
        if answer > 0:
            c = int(255 - 255 * min(1.0, answer))
            ink = (17 + c, 24 + c, 39 + c) if c < 200 else (236, 238, 240)
            d.rounded_rectangle((400, 350, 1380, 640), 16, fill="#f4f7fb", outline="#d5dde6", width=3)
            for k, line in enumerate(("Here is a first draft:", "", "\"Most people film for hours to post one video.", "I wrote one page, and the video built itself.\"")):
                d.text((430, 380 + k * 52), line, fill=tuple(min(255, v) for v in ink), font=font(30, k == 0))
    return im


def demo_screens(ep):
    cap = os.path.join(ep, "captures"); clips = os.path.join(cap, "clips"); os.makedirs(clips, exist_ok=True)
    still = os.path.join(cap, "01-notes-app.png")
    if REDRAW or not os.path.exists(still):
        app_frame("Video notes", ("Write the script in sections", "Approve the voice before any presenter take",
                                  "Every picture is tied to a spoken phrase", "Check every frame before the render")).save(still)
    mp4 = os.path.join(clips, "a-typing.mp4")
    if not REDRAW and os.path.exists(mp4) and os.path.exists(os.path.join(clips, "index.json")):
        say("  placeholder screens: already there"); return
    fps, seconds, text = 24, 16.0, "Draft a short intro for my video about saving time"
    enc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pixel_format", "rgb24", "-video_size", f"{W}x{H}", "-framerate", str(fps),
                            "-i", "-", "-an", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-g", "1", "-pix_fmt", "yuv420p", mp4], stdin=subprocess.PIPE)
    last_key, buf = None, None
    for i in range(int(seconds * fps)):
        u = i / fps
        shown = int(max(0, min(len(text), (u - 0.6) * 14)))
        ans = round(min(1.0, max(0.0, (u - 5.2) / 0.5)), 2)
        key = (shown, ans)
        if key != last_key:
            fr = app_frame("Assistant", typed=text[:shown], answer=ans); buf = fr.tobytes(); last_key = key
            if i == 0:
                fr.save(os.path.join(clips, "a-typing.png"))
        enc.stdin.write(buf)
    enc.stdin.close()
    if enc.wait():
        raise SystemExit("demo: ffmpeg failed while drawing the screen clip")
    C.write_json(os.path.join(clips, "index.json"), {"a-typing": {"file": "clips/a-typing.mp4", "seconds": seconds, "moving": 5.7, "plate": "drawn by scripts/demo.py"}})
    say("  placeholder screens: 1 still, 1 clip")


# ---------------------------------------------------------------- the run
def main():
    if "-h" in sys.argv or "--help" in sys.argv:
        raise SystemExit(__doc__)
    ep = os.path.join(C.EPISODES, SLUG); build = os.path.join(ep, "build")
    say("[1/7] episode folder")
    if not os.path.isdir(ep):
        py(os.path.join("scripts", "new_episode.py"), SLUG, "--title", "Long-form Video Agent: demo film")
    for d in ("tools", "assets"):                                                 # the demo always runs the current kit
        shutil.copytree(os.path.join(C.ROOT, "kit", d), os.path.join(build, d), dirs_exist_ok=True)
    for f in ("narration.txt", "brief.md"):
        if os.path.exists(os.path.join(EX, f)):
            shutil.copy2(os.path.join(EX, f), os.path.join(ep, f))
    for f in ("plan.py", "graphics-extra.js"):
        shutil.copy2(os.path.join(EX, "src", f), os.path.join(build, "src", f))
    desk_p = os.path.join(build, "src", "desk.json"); desk = json.load(open(desk_p, encoding="utf-8"))
    desk.update(json.load(open(os.path.join(EX, "src", "desk.json"), encoding="utf-8")))
    json.dump(desk, open(desk_p, "w", encoding="utf-8"), indent=1, ensure_ascii=False)

    say("[2/7] narration (placeholder voice, then the real join)")
    demo_voice(ep)
    py(os.path.join("scripts", "voice.py"), SLUG, "join")

    say("[3/7] presenter takes (the real take planner, then a drawn stand-in for each take)")
    py(os.path.join("scripts", "takes.py"), SLUG, "plan")
    demo_presenter(ep)
    py(os.path.join("scripts", "check_takes.py"), SLUG)

    say("[4/7] screens")
    demo_screens(ep)

    say("[5/7] build (tools/desk_build.py)")
    py(os.path.join("tools", "desk_build.py"), cwd=build)

    say("[6/7] contact sheets of every shot (tools/stills.py)")
    py(os.path.join("tools", "stills.py"), "demo", cwd=build)
    sheets = os.path.join(build, "out", "stills", "demo")

    say("[7/7] render")
    final = None
    if "--window" in sys.argv:
        i = sys.argv.index("--window"); a, b = sys.argv[i + 1], sys.argv[i + 2]
        py(os.path.join("tools", "preflight.py"), "demo", f"{a}:{b}", cwd=build)
        final = os.path.join(build, "out", "preflight", "demo-1.mp4")
    elif "--render" in sys.argv:
        py(os.path.join("tools", "render_chunks.py"), cwd=build)
        native = os.path.join(build, "out", "render", "native-full.mp4"); fin = os.path.join(build, "out", "render", "finished.mp4")
        if os.path.exists(fin):
            os.remove(fin)
        py(os.path.join("tools", "finish_film.py"), native, fin, os.path.join(build, "out", "qa"), cwd=build)
        C.load_env()
        dest = os.environ.get("DELIVERY_DIR") or os.path.join(C.ROOT, "Final Videos"); os.makedirs(dest, exist_ok=True)
        final = os.path.join(dest, "demo-film.mp4"); shutil.copy2(fin, final)
    else:
        say("  skipped. Add --window 0 12 for a short test render, or --render for the whole film.")
    say("\nDemo built.")
    say(f"  contact sheets: {sheets}")
    if final:
        say(f"  video:          {final}")
    say("  scene plan:     examples/demo/src/plan.py  (the worked example)")
    say("Look at the sheets: every shot should show its picture, and the presenter stand-in should be in frame.")


if __name__ == "__main__":
    main()
