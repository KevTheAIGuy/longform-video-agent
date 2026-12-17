"""Shared helpers for the pipeline scripts: repo paths, the .env loader, settings and small ffmpeg wrappers. No provider calls."""
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))          # the repo root
EPISODES = os.path.join(ROOT, "episodes")
PLACEHOLDER = "YOUR_"


def load_env(path=None):
    """Load KEY=VALUE lines from the repo-root .env into os.environ. Real environment variables always win."""
    path = path or os.path.join(ROOT, ".env")
    if not os.path.exists(path):
        return
    for raw in open(path, encoding="utf-8"):
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        k, v = k.strip(), v.strip().strip('"').strip("'")
        if k and v and k not in os.environ:
            os.environ[k] = v


def settings(required=()):
    """config/settings.json (your ids and voice settings). `required` keys must be filled in, not placeholders."""
    p = os.path.join(ROOT, "config", "settings.json")
    if not os.path.exists(p):
        raise SystemExit("config/settings.json is missing. Run:  python scripts/setup.py   (it copies config/settings.example.json)")
    cfg = json.load(open(p, encoding="utf-8"))
    for k in required:
        v = cfg.get(k)
        if v in (None, "") or (isinstance(v, str) and v.startswith(PLACEHOLDER)):
            raise SystemExit(f"config/settings.json: \"{k}\" is not filled in yet (see its _help entry, or SETUP.md)")
    return cfg


def episode(slug):
    """the episode folder for a slug (episodes/<slug>) or a path"""
    p = slug if os.path.isdir(slug) else os.path.join(EPISODES, slug)
    if not os.path.isdir(p):
        raise SystemExit(f"No episode at {p}. Create it with:  python scripts/new_episode.py {slug} --title \"...\"")
    return os.path.abspath(p)


def key(name):
    load_env()
    v = os.environ.get(name)
    if not v:
        raise SystemExit(f"{name} is not set. Put it in .env at the repo root (see .env.example).")
    return v


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, **kw)


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", path],
                         capture_output=True, text=True).stdout.strip()
    return float(out)


def read_json(path, default=None):
    if not os.path.exists(path):
        return default
    return json.load(open(path, encoding="utf-8"))


def write_json(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    json.dump(obj, open(tmp, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    os.replace(tmp, path)


def python():
    return sys.executable
