# Screen recording method

How to put a real screen in a long-form video without showing a raw screen recording. Use it for any screen
that goes into an episode: a product demo, a tool running, a result appearing.

A method is not an approval. Sign-ins, permission prompts, paid runs, posting, and changes to a real account
are the human's to do or to approve, every time.

## The idea

Do the real thing, on camera, once, in a clean full-screen browser that the tool drives itself, and write
down the exact millisecond of every click and keystroke. Then never show that recording whole. Cut it into
small cropped clips and stills that each show one thing, place each on the sentence that talks about it, and
point at the exact line with a box that sits on the text.

## Read this before you record

- **Recording takes over the physical screen.** The take drives a real browser window that fills the display and
  records that display. The mouse and keyboard belong to the take while it rolls. Tell the person at the machine
  before you start, ask them to close private windows and notifications, and do not touch anything until it
  stops. Never run a take on a machine someone else is using.
- **The human does the sign-ins and the permission prompts.** The take never types a password (it refuses to type
  into a password field) and never clicks a consent, permission or "Allow" prompt. It waits, logs the wait, and
  carries on when the human is done. If you are an agent: stop and ask, do not work around it.
- **Use the dedicated browser profile, not an everyday browser.** The take opens its own browser with its own
  profile folder (`.screen-profile/` in the repo root, or the folder named by `SCREEN_PROFILE`). Sign in there
  once, by hand, and the next takes reuse the session. Keep that folder out of git: it holds cookies.
- **Plates are heavy.** A take's `plate.mp4` is large and not for git. Keep `episodes/<slug>/captures/` out of the
  repo, or keep the plates somewhere that does not sync.

## Which operating systems were verified

| OS | Capture | Status |
|---|---|---|
| Windows 11 | ffmpeg `gdigrab`, window region from user32 | The only path that has been run. It is the approach the tools come from. |
| macOS | ffmpeg `avfoundation` | **Not run.** Written from ffmpeg's documented options. Needs Screen Recording permission for your terminal. |
| Linux | ffmpeg `x11grab` | **Not run.** Written from ffmpeg's documented options. X11 sessions only; a Wayland session may record black. |

The cutting tool (`screen_clips.py`) and `package_check.py` are plain Python plus ffmpeg and run the same on every
OS. The port of the take tool was checked for syntax and import on Windows, but a live take with the ported file
was not part of release prep. On macOS or Linux, treat your first take as a test: save a frame with
`Take.front_frame("check.png")` and roll ten seconds before a real take, and open both files.

Requirements: Python 3.10+, `pillow`, `numpy`, `playwright` (then `python -m playwright install chromium`), and
ffmpeg and ffprobe on PATH. Optional environment variables: `SCREEN_PROFILE` (profile folder), `SCREEN_CHANNEL`
(set to `chrome` to use an installed Google Chrome instead of Playwright's Chromium), `SCREEN_DEVICE` (macOS
screen index), `FFMPEG` and `FFPROBE` (executable names).

## 1. Scout off camera first

Before anything records, run every prompt and every click once in the same kind of browser and write down what
happened: the element to click, how long each result takes, what the result says, and anything on screen that must
not be shown. Write the script and the narration from what really happened, not from what should happen.

Then put the account back the way it was (remove what the scout created) so the take shows a true first run.
Changing or deleting things in a real account needs the account owner's yes. Use a test account wherever one
exists.

## 2. Record the take

- **One continuous plate per sequence** (for example one for the setup, one for the tests). A solid black (or white)
  flash a few seconds after recording starts ties the action log's clock to the video. Pick the flash color opposite
  the page theme: `anchor="black"` for light pages, `"white"` for dark ones.
- **Capture:** only the kiosk browser window's own screen, real pixels, 30 fps, the system cursor not drawn.
- **Typing is real typing.** Words go in key by key at 22 to 28 ms a key (about 70 ms for a short search word), so
  the viewer watches the sentence get written. Never paste a prompt in one frame.
- **Clicks glide.** The pointer travels to the control, pauses, then clicks, and the take waits for the page to
  settle. The pointer itself is not in the plate; add one in the edit from the log if you want it.
- **Everything is logged.** Each click, each typed string and each named moment lands in `actions.jsonl` with
  wall-clock milliseconds. Save long results as text beside the plate, with how many seconds they took.
- **Mark what must not be used.** Wrap sign-in pages, unfiltered lists with real names and anything similar in
  `private_start` / `private_end` marks. If a billing or payment notice is on screen, that stretch is unusable:
  mark it and move on, and never mention it.
- **Never overwrite a take.** A take folder that already holds a plate, log or meta file is refused. A second
  attempt gets a new folder name.

### The tool: `scripts/screen_take.py`

`Take(out_dir, name)`; then `await take.start(p, url, anchor="black")`, `await take.roll()`, steps, `await take.stop(err)`.

| Call | What it does |
|---|---|
| `start(p, url, anchor)` | Launches the kiosk browser on the persistent profile, checks it filled the screen, brings it to the front (Windows also minimizes whatever was in front and restores it at the end). |
| `front_frame(path)` | Free check: saves one frame of exactly what the recorder would capture. Run it before rolling. |
| `roll()` | Starts ffmpeg, waits, fires the sync flash, logs a `roll` mark. |
| `click(locator, label, settle=1.2)` | Glides to the element's center, pauses, clicks, waits for the page. Takes a Playwright locator. |
| `type(text, label, delay=22)` | Real keystrokes into whatever has focus. Refuses password fields. |
| `scroll(steps, dy=90)` | A slow, readable wheel scroll. |
| `mark(name, **kw)` | A named moment in the log: `private_start`, `private_end`, or your own. |
| `use(page)` | Carry on in another tab of the same kiosk (for example a sign-in popup). |
| `stop(error)` | Stops ffmpeg, writes `meta.json`, closes the browser. Always call it, also after an error. |
| `wait_idle(take, page, busy_selector, limit=420, waiting_js=None)` | Waits for a long result (an AI answer, an import): the busy element gone and the page text steady for three checks. While `waiting_js` returns truthy a human-only prompt is on screen; that time is logged as `waiting_for_user` / `user_done` marks and does not count against `limit`. Returns the page text. |

A take folder ends up as `plate.mp4`, `actions.jsonl` and `meta.json` (the sync flash's wall-clock start, the screen
geometry, any error).

### A short example `record.py`

An episode writes its own, at `episodes/<slug>/record.py`, and runs it from the repo root with
`python episodes/<slug>/record.py`. This one records a small local page (swap in your real target; the page here
only exists so the example runs anywhere):

```python
import asyncio, sys
from pathlib import Path
from playwright.async_api import async_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts"))
from screen_take import Take, wait_idle

URL = ("data:text/html,<body style='font:28px sans-serif;padding:80px'><h1>Demo page</h1>"
       "<input id=q placeholder='Ask something' style='font-size:28px;width:480px'> "
       "<button onclick=\"document.getElementById('a').textContent='Done: '+q.value\">Go</button>"
       "<p id=a></p></body>")

async def main():
    async with async_playwright() as p:
        t = Take(Path(__file__).resolve().parent / "captures", "A-demo")   # a new name for every attempt
        page = await t.start(p, URL)
        await t.roll()
        err = None
        try:
            await t.click(page.locator("#q"), "the question box")
            await t.type("how do I record a screen the right way", "the question", delay=25)
            await t.click(page.get_by_role("button", name="Go"), "Go")
            await wait_idle(t, page, ".never-present", limit=30)          # the result has settled
            t.mark("result_on_screen")
            # t.mark("private_start", why="sign-in page"); ...; t.mark("private_end")
        except Exception as e:
            err = f"{type(e).__name__}: {str(e)[:300]}"
            t.mark("ERROR", error=err)
        await t.stop(err)

asyncio.run(main())
```

For a page that needs a sign-in or a permission, `await wait_idle(t, page, ".spinner", waiting_js="() => !!document.querySelector('#consent')")`
holds until the human has dealt with it and logs how long they took.

## 3. Cut it into clips and stills

Write `episodes/<slug>/captures/screens.json`, then run the cutter from the repo root.

Times come from the action log: plate second = (action's `t` minus the flash's `t_start`, in seconds) plus the second
where the flash starts in the plate. You do not have to do the sum yourself:

```
python scripts/screen_clips.py --timeline episodes/<slug>/captures/A-demo
```

prints every click, typed string and mark in plate seconds (`--flash plate.mp4 [black|white]` prints just the
flash second).

An example `screens.json` (plate pixels for crops and blurs, plate seconds for times):

```json
{
  "out": "clips",
  "size": [1474, 834], "fps": 24,
  "pad_color": "0xFFFFFF",
  "plates": {"A": "A-demo/plate.mp4"},
  "crops": {"FORM": [200, 160, 1500]},
  "blurs": {"ADDRESS": [846, 658, 250, 38], "LATER": [1098, 1189, 182, 38, 3.65, 99]},
  "clips": {
    "a-type":   {"plate": "A", "from": 14.1, "to": 22.6, "crop": "FORM", "speed": 1.9, "hold": 4, "blur": ["ADDRESS"]},
    "a-result": {"plate": "A", "from": 26.2, "to": 27.9, "crop": "FORM", "speed": 1.0, "hold": 4}
  },
  "stills": {
    "s-answer": {"plate": "A", "at": 56.0, "crop": "FORM", "blur": []}
  }
}
```

- **Crop to one subject.** `crops` are `[x, y, width]` and the height follows the clip shape (add a fourth number to
  force it). The default clip shape is 1474 x 834, the box the kit shows a screen in; set `size` for another layout.
  Each clip shows one dialog, one answer or one row. Text must be readable at phone size.
- **Leave private areas out of the crop.** Sidebars with chat history, account chips, other tabs. A crop that never
  includes them is safer than a blur.
- **Blur what the crop cannot avoid.** A street address, a personal web address, a real name. When the page scrolls,
  give the blur a time window (`from`, `to`, in seconds after the clip's `from`, at real speed) so it follows the
  words and does not sit on innocent text. A still ignores time windows, so give it a crop that avoids the problem or
  pick a frame where the text is in the blur.
- **Keep the pace honest.** `speed` 1.0 is real time for a click. Speed typing up only until it is brisk (about 1x to
  2x). Turn a long wait into a few seconds and label it truthfully in the edit ("About a minute later").
- **Hold the result.** `hold` repeats the last frame so the finished state can sit under the narration. For a long
  answer, cut stills of its top and bottom halves instead of scrolling video.
- **Keep the presenter off the subject.** If a button or message sits where the corner presenter stands (bottom
  right), move the crop so it lands clear of them. A crop may run past the plate's right edge; it is padded with
  `pad_color`.

Build, then look:

```
python scripts/screen_clips.py <slug> --sheet     # clips, stills, index.json, and sheet-N.jpg contact sheets
python scripts/screen_clips.py <slug> --force     # rebuild everything
python scripts/screen_clips.py <slug> --only=a-type,s-answer   # re-cut only these
```

Clips are written 24 fps with every frame a keyframe (editors seek by frame). `index.json` in `out` lists each
file (path relative to `captures/`), its length, and what it was cut from. Open the contact sheet and look at the first and
last frame of every clip before you build the edit.

## 4. Use them in the edit

Clips and stills sit in `episodes/<slug>/captures/clips/`; the episode's plan references them (the plan API is in
`docs/method/components.md`).

- Each clip starts on the phrase that describes it, with a short label chip ("One sentence, typed into the chat").
- A highlight box and arrow point at the exact line being read. Snap every box to whole lines so its border never cuts
  through a neighboring line: `python scripts/screen_clips.py --fit clips/s-answer.png x y w h` prints the snapped
  `[x, y, w, h]` for a rough rectangle you give it (it moves the edges to the nearest gaps between lines and words).
- Show proof in the real product after a claim (the booked appointment inside the app, not just the chat saying it
  booked).
- Show failures as they happened. A real error on screen is better proof than a clean demo.

## 5. Privacy check before anyone sees it

Keep out of every frame: email addresses, phone numbers, street addresses, API keys and tokens, personal web
addresses, real names of people who did not agree to appear, payment or billing notices, chat or search history,
account chips, other tabs and notifications.

1. Privacy pass on every clip and still: look at each one (the `--sheet` makes this quick).
2. Every highlight box drawn on its screenshot and looked at.
3. Fresh-eyes check on the exported video: watch it once as a stranger would, with the sound off.

## What stays the project's own call

Whether a terminal appears, which account is used, the box size for a different layout, and the wording of labels.
This method fixes how screens are captured and shown, not what the video says.
