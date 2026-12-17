"""One continuous, logged screen take in a dedicated kiosk browser: the recording half of the screen-recording
method in docs/method/screen-recording.md.

PLATFORM STATUS (read this): only the Windows path (ffmpeg gdigrab + user32 window handling) was ever run
before release, and it is the approach this module is ported from. The macOS (avfoundation) and Linux
(x11grab) branches were written from ffmpeg's documented options and have NOT been run on those systems. Treat
a first take on macOS or Linux as a test: run `Take.front_frame()` and a ten-second roll before a real one.

An episode writes a small record.py that imports Take and scripts its own steps (run from the repo root,
`python episodes/<slug>/record.py`):

    import asyncio, sys
    from pathlib import Path
    sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts"))
    from screen_take import Take, wait_idle
    from playwright.async_api import async_playwright

    async def main():
        async with async_playwright() as p:
            t = Take(Path(__file__).resolve().parent / "captures", "A-setup")
            page = await t.start(p, "https://example.com")
            await t.roll()
            err = None
            try:
                await t.click(page.get_by_role("link"), "the link")
                await t.type("typed like a person", "first field")
                t.mark("private_start", why="a list with real names"); ...; t.mark("private_end")
            except Exception as e:
                err = f"{type(e).__name__}: {str(e)[:300]}"; t.mark("ERROR", error=err)
            await t.stop(err)
    asyncio.run(main())

Rules the class holds to:
  - It never overwrites a take: a take folder that already holds a plate, log or meta file is refused.
  - It captures only the kiosk browser's own screen region with the system cursor left out of the capture
    (ffmpeg's cursor drawing is off on every OS); the page's pointer is drawn in the edit, not recorded.
  - Every click, typed string and mark is logged with wall-clock milliseconds in actions.jsonl, so the edit can
    find any moment. A solid-color sync flash right after recording starts ties the log's clock to the video.
  - Typing is real, per-character typing (22 ms a key by default). It refuses to type into a password field.
  - It never clicks a permission prompt and never signs in. Script a wait (wait_idle with waiting_js) and let the
    human do those; mark the stretch private if a sign-in page shows.

Settings (environment variables, all optional):
  SCREEN_PROFILE   folder for the browser's persistent profile (default <repo>/.screen-profile). Keep it out of git.
  SCREEN_CHANNEL   Playwright browser channel: unset uses the Chromium that `python -m playwright install
                   chromium` installed; "chrome" uses an installed Google Chrome.
  SCREEN_DEVICE    macOS only: avfoundation screen index (default: the first "Capture screen" ffmpeg lists).
  FFMPEG           ffmpeg executable (default "ffmpeg").

Recording takes over the physical screen: tell the person at the machine first, and do not touch the mouse or
keyboard while it rolls. Close or move anything private off the display before starting.
"""
import asyncio
import json
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
PROFILE = Path(os.environ.get("SCREEN_PROFILE") or (REPO / ".screen-profile"))
FFMPEG = os.environ.get("FFMPEG", "ffmpeg")
CHANNEL = os.environ.get("SCREEN_CHANNEL") or None
FPS = 30

IS_WIN = sys.platform == "win32"
IS_MAC = sys.platform == "darwin"

if IS_WIN:
    import ctypes
    from ctypes import wintypes

    U = ctypes.windll.user32
    try:
        ctypes.windll.shcore.SetProcessDpiAwareness(2)      # real pixels, so the capture region matches the screen
    except Exception:
        pass


def now_ms():
    return int(time.time() * 1000)


def ease(t):
    """Cubic in-out."""
    return 4 * t * t * t if t < 0.5 else 1 - ((-2 * t + 2) ** 3) / 2


# ---------------------------------------------------------------- logging and pointer

class Recorder:
    """Writes the action log and moves the page's pointer the way a hand would."""

    def __init__(self, page, log_path):
        self.page = page
        self.log_path = Path(log_path)
        self.mx, self.my = 100.0, 100.0          # current pointer position, CSS px

    def log(self, **kw):
        kw["t"] = now_ms()
        with self.log_path.open("a", encoding="utf-8") as f:
            f.write(json.dumps(kw) + "\n")
        return kw["t"]

    async def glide(self, x1, y1, dur=0.7):
        x0, y0 = self.mx, self.my
        self.log(action="move", x0=round(x0, 1), y0=round(y0, 1), x1=round(x1, 1), y1=round(y1, 1), dur_ms=int(dur * 1000))
        n = max(int(dur * 60), 8)
        for i in range(1, n + 1):
            e = ease(i / n)
            await self.page.mouse.move(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e)
            await asyncio.sleep(dur / n)
        self.mx, self.my = x1, y1


async def flash_anchor(page, color="black", dur_ms=900):
    """Sync anchor: the viewport goes solid black (light pages) or white (dark pages) for dur_ms. Pick the color
    OPPOSITE the page theme or the flash drowns in the content. Returns the wall-clock start in ms."""
    t0 = now_ms()
    await page.evaluate(
        """([ms, c]) => new Promise(res => {
            const d = document.createElement('div');
            d.style.cssText = 'position:fixed;inset:0;background:' + c + ';z-index:2147483647';
            document.body.appendChild(d);
            setTimeout(() => { d.remove(); res(); }, ms);
        })""", [dur_ms, "#000" if color == "black" else "#fff"])
    return {"t_start": t0, "t_end": now_ms(), "dur_ms": dur_ms, "color": color}


# ---------------------------------------------------------------- Windows window handling

def region(hwnd):
    """gdigrab arguments that capture only the kiosk browser's own screen (there may be other monitors)."""
    r = wintypes.RECT()
    U.GetWindowRect(hwnd, ctypes.byref(r))
    w, h = (r.right - r.left) // 2 * 2, (r.bottom - r.top) // 2 * 2
    return ["-offset_x", str(r.left), "-offset_y", str(r.top), "-video_size", f"{w}x{h}"]


def front_chrome():
    """Put the kiosk browser on top: minimize whatever is in front, then raise the browser.
    Returns (browser hwnd, minimized hwnds). Windows only."""
    found = []

    def cb(h, _):
        if U.IsWindowVisible(h):
            n = U.GetWindowTextLengthW(h)
            b = ctypes.create_unicode_buffer(n + 1)
            U.GetWindowTextW(h, b, n + 1)
            if b.value.endswith(("Google Chrome", "Chromium")):
                found.append(h)
        return True
    U.EnumWindows(ctypes.WINFUNCTYPE(ctypes.c_bool, wintypes.HWND, wintypes.LPARAM)(cb), 0)
    assert found, "kiosk browser window not found (a Chrome or Chromium window whose title ends in the browser name)"

    def area(h):
        r = wintypes.RECT()
        U.GetWindowRect(h, ctypes.byref(r))
        return (r.right - r.left) * (r.bottom - r.top)
    found.sort(key=area, reverse=True)                      # the kiosk window is the largest one
    chrome, hidden = found[0], []
    for _ in range(6):
        fg = U.GetForegroundWindow()
        if fg == chrome:
            break
        if fg and fg not in found:
            U.ShowWindow(fg, 6)                              # SW_MINIMIZE
            hidden.append(fg)
        U.keybd_event(0x12, 0, 0, 0)
        U.keybd_event(0x12, 0, 2, 0)                         # tap Alt so Windows allows the focus change
        U.ShowWindow(chrome, 5)
        U.SetForegroundWindow(chrome)
        time.sleep(0.8)
    assert U.GetForegroundWindow() == chrome, "could not bring the kiosk browser to the front"
    return chrome, hidden


def restore(hidden):
    if IS_WIN:
        for h in hidden:
            U.ShowWindow(h, 9)                               # SW_RESTORE


# ---------------------------------------------------------------- per-OS capture

def mac_screen_index():
    """avfoundation screen index: SCREEN_DEVICE, else the first 'Capture screen' ffmpeg lists. UNTESTED on macOS."""
    if os.environ.get("SCREEN_DEVICE"):
        return os.environ["SCREEN_DEVICE"]
    p = subprocess.run([FFMPEG, "-hide_banner", "-f", "avfoundation", "-list_devices", "true", "-i", ""],
                       capture_output=True, text=True)
    m = re.search(r"\[(\d+)\]\s+Capture screen", p.stderr)
    if not m:
        raise RuntimeError("no 'Capture screen' device in ffmpeg's avfoundation list (grant Screen Recording "
                           "permission to your terminal, or set SCREEN_DEVICE to the screen's index):\n" + p.stderr[-800:])
    return m.group(1)


def capture_input(take):
    """(input arguments, output filter arguments) for the ffmpeg command, per OS."""
    if IS_WIN:
        # proven approach: capture only the kiosk window's own region of the desktop, cursor not drawn
        return ["-f", "gdigrab", "-framerate", str(FPS), "-draw_mouse", "0", *region(take.chrome), "-i", "desktop"], []
    if IS_MAC:
        # avfoundation captures a whole display at native pixels. The kiosk fills its display, so no crop.
        # UNTESTED: written from ffmpeg's documented avfoundation options.
        return (["-f", "avfoundation", "-framerate", str(FPS), "-capture_cursor", "0", "-capture_mouse_clicks", "0",
                 "-i", f"{mac_screen_index()}:none"],
                ["-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2"])
    # Linux, X11 only. UNTESTED: written from ffmpeg's documented x11grab options.
    g = take.geo
    x, y = round(g.get("sx", 0) * g["dpr"]), round(g.get("sy", 0) * g["dpr"])
    w, h = round(g["iw"] * g["dpr"]) // 2 * 2, round(g["ih"] * g["dpr"]) // 2 * 2
    display = os.environ.get("DISPLAY", ":0")
    if os.environ.get("XDG_SESSION_TYPE") == "wayland":
        print("WARNING: a Wayland session: x11grab sees only XWayland windows and may record black. "
              "Log in to an X11 session for takes.", flush=True)
    return ["-f", "x11grab", "-framerate", str(FPS), "-draw_mouse", "0", "-video_size", f"{w}x{h}", "-i", f"{display}+{x},{y}"], []


# ---------------------------------------------------------------- the take

class Take:
    def __init__(self, out_dir, name):
        self.dir = Path(out_dir) / name
        self.dir.mkdir(parents=True, exist_ok=True)
        self.plate = self.dir / "plate.mp4"
        self.log_path = self.dir / "actions.jsonl"
        for f in (self.plate, self.log_path, self.dir / "meta.json"):
            if f.exists():
                raise FileExistsError(f"{f} exists: move it aside or use a new take name, never overwrite a take")
        self.chrome, self.hidden = None, []

    async def start(self, p, url, anchor="black"):
        """Open the kiosk browser on url with the persistent profile and bring it to the front.
        anchor: 'black' on light pages, 'white' on dark ones."""
        self.anchor_color = anchor
        PROFILE.mkdir(parents=True, exist_ok=True)
        # persistent context: the FIRST window gets --kiosk (a second window from browser.new_page() would not).
        # Waits for the document only: chat-style apps never go network-idle.
        kw = {"channel": CHANNEL} if CHANNEL else {}
        self.ctx = await p.chromium.launch_persistent_context(
            str(PROFILE), headless=False, no_viewport=True,
            ignore_default_args=["--enable-automation"],
            args=["--kiosk", "--no-first-run", "--no-default-browser-check", "--disable-session-crashed-bubble", "--hide-crash-restore-bubble"],
            **kw)
        self.page = self.ctx.pages[0] if self.ctx.pages else await self.ctx.new_page()
        await self.page.goto(url, wait_until="domcontentloaded")
        await asyncio.sleep(5)
        self.geo = await self.page.evaluate(
            "() => ({dpr: devicePixelRatio, iw: innerWidth, ih: innerHeight, sw: screen.width, sh: screen.height, sx: screenX, sy: screenY})")
        assert self.geo["iw"] >= self.geo["sw"] - 4, f"kiosk did not fill the screen: {self.geo}"
        if IS_WIN:
            self.chrome, self.hidden = front_chrome()
        else:
            await self.page.bring_to_front()                 # no window juggling off Windows: close other windows yourself
        await asyncio.sleep(1.5)
        self.rec = Recorder(self.page, self.log_path)
        return self.page

    def _need_ffmpeg(self):
        if not shutil.which(FFMPEG):
            raise RuntimeError(f"ffmpeg not found ('{FFMPEG}'): install it and put it on PATH, or set FFMPEG")

    def front_frame(self, path):
        """Free check before rolling: save one frame of exactly what the recorder would capture."""
        self._need_ffmpeg()
        inp, vf = capture_input(self)
        subprocess.run([FFMPEG, "-y", "-v", "error", *inp, "-frames:v", "1", "-vf", "scale=1600:-1", str(path)])

    async def roll(self):
        self._need_ffmpeg()
        inp, vf = capture_input(self)
        cmd = [FFMPEG, "-y", *inp, *vf,
               "-c:v", "libx264", "-preset", "ultrafast", "-crf", "18", "-g", "30", "-keyint_min", "30", "-pix_fmt", "yuv420p", str(self.plate)]
        self.t_spawn = now_ms()
        self.ff = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        await asyncio.sleep(2.5)                              # the grabber's cold start can miss early frames
        self.anchor = await flash_anchor(self.page, self.anchor_color)   # the sync flash: ties the log's clock to the plate
        await asyncio.sleep(0.5)
        self.mark("roll")

    def mark(self, name, **kw):
        """A named moment in the log. Use private_start / private_end around anything that must not reach the edit."""
        self.rec.log(action="mark", name=name, **kw)
        print(f"[{time.strftime('%H:%M:%S')}] {name} {kw or ''}", flush=True)

    def use(self, page):
        """Carry on in another tab of the same kiosk (a sign-in or consent page that opened)."""
        self.page = page
        self.rec.page = page

    async def click(self, loc, label, settle=1.2):
        loc = loc.first
        await loc.wait_for(state="visible", timeout=20000)
        await loc.scroll_into_view_if_needed()
        box = await loc.bounding_box()
        x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
        await self.rec.glide(x, y)
        await asyncio.sleep(0.2)
        self.rec.log(action="click", x=round(x), y=round(y), label=label)
        await self.page.mouse.down()
        await asyncio.sleep(0.08)
        await self.page.mouse.up()
        print(f"[{time.strftime('%H:%M:%S')}] click {label}", flush=True)
        await asyncio.sleep(settle)

    async def type(self, text, label, delay=22):
        """Real keystrokes into whatever has focus. 22 to 28 ms a key reads as fast human typing; about 70 for a short
        search word. Refuses to type into a password field: the human signs in."""
        kind = await self.page.evaluate("() => { const e = document.activeElement; return e && e.tagName === 'INPUT' ? (e.type || '') : ''; }")
        if kind == "password":
            raise RuntimeError("focus is in a password field: the take never types a password; wait for the human instead")
        self.rec.log(action="type_start", label=label, text=text)
        await self.page.keyboard.type(text, delay=delay)
        self.rec.log(action="type_end", label=label)

    async def scroll(self, steps, dy=90, pause=0.11, at=(900, 600)):
        """A slow, readable wheel scroll (negative dy scrolls back up)."""
        await self.page.mouse.move(*at)
        for _ in range(steps):
            await self.page.mouse.wheel(0, dy)
            await asyncio.sleep(pause)

    async def stop(self, error=None):
        await asyncio.sleep(0.5)
        self.ff.stdin.write(b"q")
        self.ff.stdin.flush()
        try:
            self.ff.wait(timeout=20)
        except subprocess.TimeoutExpired:
            self.ff.kill()
        meta = {"geo": self.geo, "fps": FPS, "t_ffmpeg_spawn": self.t_spawn, "anchor_start": self.anchor, "error": error,
                "platform": sys.platform}
        (self.dir / "meta.json").write_text(json.dumps(meta, indent=1), encoding="utf-8")
        await self.ctx.close()
        restore(self.hidden)
        print("plate", self.plate, "| error:", error, flush=True)


async def body_text(page):
    return await page.evaluate("document.body.innerText")


async def wait_idle(take, page, busy_selector, limit=420, waiting_js=None):
    """Wait for a long-running result (an AI answer, an import) to finish: busy_selector gone and the page text
    unchanged for three checks. waiting_js, when given, is a page function that returns truthy while a prompt only
    the human may answer (a sign-in, a permission request) is on screen; that time is logged as
    waiting_for_user / user_done marks and does not count against the limit. Returns the page text."""
    t0, last, same, waiting = time.time(), "", 0, False
    while time.time() - t0 < limit:
        await asyncio.sleep(3)
        if waiting_js and await page.evaluate(waiting_js):
            if not waiting:
                take.mark("waiting_for_user")
                waiting = True
            t0 += 3
            continue
        if waiting:
            take.mark("user_done")
            waiting = False
        body = await body_text(page)
        busy = await page.locator(busy_selector).count()
        same = same + 1 if body == last else 0
        if not busy and same >= 2:
            return body
        last = body
    raise TimeoutError("no finished result")


if __name__ == "__main__":
    print(__doc__)
