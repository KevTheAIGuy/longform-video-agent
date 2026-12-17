"""Shared paths for the Operator Desk tools. Local only. Works on Windows, macOS and Linux."""
import glob, json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))          # the project folder (episodes/<slug>/build)
SRC = os.path.join(ROOT, "src")
CFG = json.load(open(os.path.join(SRC, "desk.json"), encoding="utf-8"))
FPS = int(CFG.get("fps", 24))


def path(key, default=""):
    v = (CFG.get("paths") or {}).get(key) or default
    return v if (not v or os.path.isabs(v)) else os.path.join(ROOT, v)


OUT = path("out", "out")                       # stills, test renders, chunks and checks land here


def out_dir(*parts):
    p = os.path.join(OUT, *parts)
    os.makedirs(p, exist_ok=True)
    return p


def _up(start, *rel):
    """the first existing <ancestor>/<rel> walking up from start"""
    d = os.path.abspath(start)
    while True:
        p = os.path.join(d, *rel)
        if os.path.exists(p):
            return p
        nxt = os.path.dirname(d)
        if nxt == d:
            return ""
        d = nxt


def system_chrome():
    """an installed Chrome, Chromium or Edge, for machines where the renderer uses the system browser"""
    import shutil
    cands = []
    for var in ("PROGRAMFILES", "PROGRAMFILES(X86)", "LOCALAPPDATA"):
        root = os.environ.get(var)
        if root:
            cands += [os.path.join(root, "Google", "Chrome", "Application", "chrome.exe"), os.path.join(root, "Microsoft", "Edge", "Application", "msedge.exe")]
    cands += ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Chromium.app/Contents/MacOS/Chromium",
              "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"]
    cands += [shutil.which(n) or "" for n in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge")]
    return next((p.replace("\\", "/") for p in cands if p and os.path.isfile(p)), "")


def chrome(required=True):
    """the browser the still frames are taken with: the renderer's own headless shell, else an installed Chrome (set CHROME to choose)"""
    if os.environ.get("CHROME"):
        return os.environ["CHROME"]
    base = os.path.expanduser("~/.cache/hyperframes/chrome/chrome-headless-shell")
    hits = [p for p in glob.glob(os.path.join(base, "*", "*", "chrome-headless-shell*")) if os.path.isfile(p)]
    if hits:
        hits.sort(key=os.path.getmtime)
        return hits[-1].replace("\\", "/")          # the newest installed build
    found = system_chrome()
    if not found and required:
        raise SystemExit("No browser found for still frames. From the repo root run:  python scripts/setup.py\n"
                         "(it fetches the renderer's browser), or set CHROME to a Chrome or chrome-headless-shell executable.")
    return found


def puppeteer():
    """puppeteer-core from the repo's node_modules (set PPT to choose another)"""
    if os.environ.get("PPT"):
        return os.environ["PPT"]
    for rel in (("node_modules", "puppeteer-core"), ("node_modules", "hyperframes", "node_modules", "puppeteer-core")):
        p = _up(ROOT, *rel)
        if p:
            return p
    raise SystemExit("puppeteer-core not found. From the repo root run:  npm install   (it comes with hyperframes), or set PPT to its folder.")


# The render command. npx finds the repo's own hyperframes (npm install at the repo root pins the version).
RENDER = ("npx --no-install hyperframes render . --workers 2 --fps {fps} --quality looks --strict --no-best-effort "
          "--experimental-fast-capture=false --browser-timeout 300 -o \"{out}\"")
