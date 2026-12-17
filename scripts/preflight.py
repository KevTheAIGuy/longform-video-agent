"""Preflight: report what is in place and what is missing. Free. Changes nothing.

  python scripts/preflight.py             local checks (tools, packages, files, keys present, settings filled in)
  python scripts/preflight.py --online    also ask ElevenLabs and HeyGen whether your keys, voice and credits are live (free read calls)
  python scripts/preflight.py --json      the same report as JSON

Two groups. "Demo" is what the free demo video needs (no accounts). "Real videos" adds your keys, voice, avatar and the matte model.
Exit code 0 when the demo group passes, 1 otherwise; the last line says whether real videos are ready too."""
import glob, importlib, json, os, shutil, ssl, subprocess, sys, urllib.error, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _common as C

ROOT = C.ROOT
rows = []          # (group, state, name, detail)


def add(group, ok, name, detail="", warn=False):
    rows.append((group, "ok" if ok else ("warn" if warn else "MISSING"), name, detail))


def out(cmd):
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, shell=isinstance(cmd, str), timeout=60)
        return (r.stdout + r.stderr).strip()
    except Exception as e:
        return ""


def get(url, headers):
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, context=ssl.create_default_context(), timeout=30) as r:
            return r.status, json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e:
        return e.code, {}
    except Exception as e:
        return 0, {"error": f"{type(e).__name__}: {e}"}


def main():
    # ---------- demo group: tools ----------
    v = sys.version_info
    add("demo", v >= (3, 10), "Python 3.10+", f"{v.major}.{v.minor}.{v.micro}" + ("" if v >= (3, 10) else "  -> install from python.org"))
    for mod, pip in (("numpy", "numpy"), ("PIL", "pillow")):
        try:
            m = importlib.import_module(mod); add("demo", True, f"Python package {pip}", getattr(m, "__version__", ""))
        except Exception:
            add("demo", False, f"Python package {pip}", "python -m pip install -r requirements.txt")
    node = out(["node", "--version"]) if shutil.which("node") else ""
    major = int(node.lstrip("v").split(".")[0]) if node.startswith("v") else 0
    add("demo", major >= 18, "Node.js 18+", node or "not found  -> https://nodejs.org (LTS)")
    add("demo", bool(shutil.which("npm")), "npm", "" if shutil.which("npm") else "comes with Node.js")
    ff = out(["ffmpeg", "-hide_banner", "-version"]) if shutil.which("ffmpeg") else ""
    add("demo", bool(ff), "ffmpeg", ff.splitlines()[0][:60] if ff else "not found  -> winget install Gyan.FFmpeg | brew install ffmpeg | apt install ffmpeg")
    add("demo", bool(shutil.which("ffprobe")), "ffprobe", "" if shutil.which("ffprobe") else "ships with ffmpeg")
    if ff:
        enc = out(["ffmpeg", "-hide_banner", "-encoders"])
        for codec, why in (("libx264", "MP4 video"), ("libvpx-vp9", "the transparent presenter cutout"), ("libmp3lame", "MP3 audio"), ("aac", "the final sound track")):
            add("demo", f" {codec} " in enc, f"ffmpeg encoder {codec}", why if f" {codec} " in enc else f"missing: install a full ffmpeg build ({why})")
    # ---------- demo group: fetched and generated files ----------
    hf = os.path.join(ROOT, "node_modules", "hyperframes", "package.json")
    add("demo", os.path.exists(hf), "HyperFrames (node_modules)", json.load(open(hf, encoding="utf-8"))["version"] if os.path.exists(hf) else "python scripts/setup.py")
    add("demo", os.path.exists(os.path.join(ROOT, "kit", "assets", "gsap.min.js")), "GSAP in kit/assets", "" if os.path.exists(os.path.join(ROOT, "kit", "assets", "gsap.min.js")) else "python scripts/setup.py")
    sys.path.insert(0, os.path.join(ROOT, "kit", "tools"))
    try:
        import desk_paths
        chrome = desk_paths.chrome(required=False)
    except Exception:
        chrome = os.environ.get("CHROME", "")
    add("demo", bool(chrome), "Browser for rendering and stills", (os.path.basename(os.path.dirname(os.path.dirname(chrome))) if "headless-shell" in chrome else chrome) if chrome
        else "npx hyperframes browser ensure  (setup does this)")
    sounds = glob.glob(os.path.join(ROOT, "sound", "sfx", "*.wav"))
    add("demo", len(sounds) >= 10 and os.path.exists(os.path.join(ROOT, "sound", "music.wav")), "Interface sounds and music bed", f"{len(sounds)} sounds" if sounds else "python scripts/make_sounds.py")

    # ---------- real videos ----------
    try:
        importlib.import_module("onnxruntime"); add("real", True, "Python package onnxruntime (cutout)")
    except Exception:
        add("real", False, "Python package onnxruntime (cutout)", "python -m pip install -r requirements.txt")
    model = os.environ.get("RVM_MODEL") or os.path.join(ROOT, "models", "rvm_mobilenetv3_fp32.onnx")
    add("real", os.path.exists(model), "Matte model (Robust Video Matting)", "" if os.path.exists(model) else "python scripts/setup.py  (downloads it into models/)")
    C.load_env()
    add("real", os.path.exists(os.path.join(ROOT, ".env")) or bool(os.environ.get("ELEVENLABS_API_KEY")), ".env file", "" if os.path.exists(os.path.join(ROOT, ".env")) else "python scripts/setup.py creates it; then add your keys")
    for k, what in (("ELEVENLABS_API_KEY", "voice and word timings"), ("HEYGEN_API_KEY", "take upload, status, download")):
        add("real", bool(os.environ.get(k)), f"{k}", "set" if os.environ.get(k) else f"not set in .env ({what})")
    cfg_p = os.path.join(ROOT, "config", "settings.json")
    cfg = C.read_json(cfg_p, {})
    add("real", bool(cfg), "config/settings.json", "" if cfg else "python scripts/setup.py creates it")
    for k, what in (("voice_id", "your ElevenLabs voice"), ("look_id", "your HeyGen avatar look"), ("presenter_name", "your on-screen name")):
        val = str(cfg.get(k, ""))
        filled = bool(val) and not val.startswith(C.PLACEHOLDER) and val != "Your Name"
        add("real", filled, f"settings: {k}", "filled in" if filled else f"still the placeholder ({what})")
    try:
        importlib.import_module("playwright"); add("real", True, "Python package playwright (screen recording)")
    except Exception:
        add("real", False, "Python package playwright (screen recording)", "optional: pip install playwright, then python -m playwright install chromium", warn=True)

    # ---------- online (free read calls) ----------
    if "--online" in sys.argv:
        el, hg = os.environ.get("ELEVENLABS_API_KEY"), os.environ.get("HEYGEN_API_KEY")
        if el:
            code, j = get("https://api.elevenlabs.io/v1/user/subscription", {"xi-api-key": el})
            left = (j.get("character_limit", 0) - j.get("character_count", 0)) if code == 200 else None
            add("online", code == 200, "ElevenLabs key works", f"{left:,} characters left this period" if left is not None else f"HTTP {code}: check the key (it needs the user_read and text_to_speech permissions)", warn=False)
            vid = str(cfg.get("voice_id", ""))
            if vid and not vid.startswith(C.PLACEHOLDER):
                code, j = get(f"https://api.elevenlabs.io/v1/voices/{vid}", {"xi-api-key": el})
                add("online", code == 200, "ElevenLabs voice found", j.get("name", "") if code == 200 else f"HTTP {code}: this key cannot see voice {vid[:6]}... (a voice lives on the account that made it)")
        if hg:
            code, j = get("https://api.heygen.com/v3/users/me", {"X-Api-Key": hg})
            add("online", code == 200, "HeyGen key works", "the paid render goes through the HeyGen MCP, which bills your plan credits" if code == 200 else f"HTTP {code}: check the key")
        if not el and not hg:
            add("online", False, "Online checks", "no keys set yet", warn=True)

    if "--json" in sys.argv:
        print(json.dumps([{"group": g, "state": s, "check": n, "detail": d} for g, s, n, d in rows], indent=1)); return finish(quiet=True)
    titles = {"demo": "For the free demo video", "real": "For your own videos", "online": "Live account checks"}
    for g in ("demo", "real", "online"):
        part = [r for r in rows if r[0] == g]
        if not part:
            continue
        print(f"\n{titles[g]}")
        for _, s, n, d in part:
            mark = {"ok": "  ok     ", "warn": "  note   ", "MISSING": "  MISSING"}[s]
            print(f"{mark}  {n:<42} {d}")
    finish()


def finish(quiet=False):
    demo_bad = [r for r in rows if r[0] == "demo" and r[1] == "MISSING"]
    real_bad = [r for r in rows if r[0] in ("real", "online") and r[1] == "MISSING"]
    if not quiet:
        print()
        print("Demo: READY. Run  python scripts/demo.py" if not demo_bad else f"Demo: {len(demo_bad)} thing(s) missing. Run  python scripts/setup.py  and fix what it reports.")
        print("Your own videos: READY." if not (demo_bad or real_bad) else f"Your own videos: {len(demo_bad) + len(real_bad)} thing(s) still to do (SETUP.md walks through each).")
    sys.exit(1 if demo_bad else 0)


if __name__ == "__main__":
    main()
