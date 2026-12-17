"""One-time setup. Installs what the repo needs, fetches what it does not ship, then runs the preflight report.
Free and local: nothing here calls a paid service. Safe to run again at any time; finished steps are skipped.

  python scripts/setup.py                 do everything
  python scripts/setup.py --no-install    skip pip and npm (only fetch, generate and check)
  python scripts/setup.py --no-model      skip the matte model download (about 15 MB; needed only for real presenter takes)

Steps:
  1. Python packages from requirements.txt
  2. Node packages from package.json (HyperFrames and GSAP, pinned), then GSAP copied into kit/assets/
  3. The renderer's headless browser (npx hyperframes browser ensure)
  4. The matte model, Robust Video Matting (downloaded from its authors' GitHub release; GPL-3.0, see THIRD-PARTY.md)
  5. The kit's interface sounds and placeholder music bed (synthesized locally by scripts/make_sounds.py)
  6. Your .env and config/settings.json, copied from the examples if they do not exist yet
"""
import hashlib, os, shutil, subprocess, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RVM_URL = "https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx"
RVM_SHA256 = "88d4531297118f595bf2fd60f6f566aec2e559393802d1f436c380f0cbbd2828"
SHELL = os.name == "nt"          # npm and npx are .cmd shims on Windows


def step(n, text):
    print(f"\n[{n}/6] {text}", flush=True)


def sh(cmd, **kw):
    return subprocess.run(cmd, cwd=ROOT, shell=SHELL, **kw)


def main():
    try:
        sys.stdout.reconfigure(line_buffering=True)
    except Exception:
        pass
    install = "--no-install" not in sys.argv
    problems = []

    step(1, "Python packages")
    if install:
        r = subprocess.run([sys.executable, "-m", "pip", "install", "-q", "-r", os.path.join(ROOT, "requirements.txt")])
        if r.returncode:
            problems.append("pip install failed: run  python -m pip install -r requirements.txt  and read the error")
    else:
        print("  skipped (--no-install)")

    step(2, "Node packages (HyperFrames, GSAP)")
    if not shutil.which("npm"):
        problems.append("npm not found: install Node.js 18 or newer from https://nodejs.org, reopen the terminal, run setup again")
    else:
        if install:
            r = sh("npm install --no-audit --no-fund")
            if r.returncode:
                problems.append("npm install failed. On Windows on ARM, delete node_modules and run it again so it fetches arm64 binaries.")
        src = os.path.join(ROOT, "node_modules", "gsap", "dist", "gsap.min.js")
        dst = os.path.join(ROOT, "kit", "assets", "gsap.min.js")
        if os.path.exists(src):
            shutil.copy2(src, dst); print("  kit/assets/gsap.min.js in place")
        else:
            problems.append("node_modules/gsap is missing: npm install did not finish")

    step(3, "The renderer's headless browser")
    if os.path.isdir(os.path.join(ROOT, "node_modules", "hyperframes")):
        r = sh("npx --no-install hyperframes browser ensure")
        if r.returncode:
            problems.append("could not fetch the renderer's browser: run  npx hyperframes browser ensure  from the repo root and read the error")
    else:
        problems.append("hyperframes is not installed (step 2), so the browser was not fetched")

    step(4, "The matte model (Robust Video Matting)")
    model = os.environ.get("RVM_MODEL") or os.path.join(ROOT, "models", "rvm_mobilenetv3_fp32.onnx")
    if os.path.exists(model):
        print("  already there:", model)
    elif "--no-model" in sys.argv:
        print("  skipped (--no-model). Real presenter takes need it; the free demo does not.")
    else:
        try:
            os.makedirs(os.path.dirname(model), exist_ok=True)
            print("  downloading", RVM_URL)
            req = urllib.request.Request(RVM_URL, headers={"User-Agent": "longform-video-agent-setup"})
            with urllib.request.urlopen(req, timeout=300) as r:
                data = r.read()
            got = hashlib.sha256(data).hexdigest()
            if got != RVM_SHA256:
                problems.append(f"the downloaded matte model has an unexpected checksum ({got[:12]}...). It was NOT saved. "
                                "Download rvm_mobilenetv3_fp32.onnx yourself from the Robust Video Matting v1.0.0 release into models/.")
            else:
                open(model, "wb").write(data); print(f"  saved {len(data) / 1e6:.1f} MB to models/")
        except Exception as e:
            problems.append(f"matte model download failed ({type(e).__name__}: {e}). Download it by hand into models/ (URL in scripts/setup.py).")

    step(5, "Interface sounds and placeholder music bed")
    r = subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "make_sounds.py")])
    if r.returncode:
        problems.append("scripts/make_sounds.py failed (it needs numpy: step 1)")

    step(6, "Your .env and config/settings.json")
    for src, dst in ((".env.example", ".env"), (os.path.join("config", "settings.example.json"), os.path.join("config", "settings.json"))):
        if os.path.exists(os.path.join(ROOT, dst)):
            print(f"  {dst}: already there (left as it is)")
        else:
            shutil.copy2(os.path.join(ROOT, src), os.path.join(ROOT, dst)); print(f"  {dst}: created from {src}. Fill it in (SETUP.md).")

    print("\n" + "=" * 78)
    if problems:
        print("Setup finished with problems:")
        for p in problems:
            print("  -", p)
    else:
        print("Setup steps finished.")
    print("=" * 78 + "\n")
    r = subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "preflight.py")])
    sys.exit(1 if problems else r.returncode)


if __name__ == "__main__":
    main()
