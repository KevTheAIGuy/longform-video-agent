# Long-form Video Agent

Make long-form YouTube videos **presented by your own AI avatar, in your own voice, without a camera or an editing app**.
You write (or co-write) a script. Claude does the rest: voices it, renders your HeyGen avatar speaking it, records the real
screens, builds the edit as code, checks every shot, and hands you a finished 1920x1080 video with captions.

This is the method I use for my own tutorials and product demos, packaged so that Claude can run it for you.
It runs inside **[Claude Code](https://www.claude.com/product/claude-code)** (it also works in Codex).

> **Start here:** open this folder in Claude Code and say **"set me up"**. Claude walks you through every step.
> Prefer to read first? **[SETUP.md](SETUP.md)** is the same walkthrough written for a person.

## What a video made this way looks like

- **You, full screen**, for the hook, the introduction and the close, with punch-ins on the lines that matter and small cards
  that fly out from behind you.
- **You in the corner beside a big framed box** for the teaching: real screen recordings, highlights that land on the word,
  and drawn motion graphics instead of bullet points.
- **Chapter boards** between sections, a tracker that shows where the viewer is, and full-frame animated scenes for the big ideas,
  with a small circle of your face so the video never loses you.
- **An ending built for YouTube**: your question to the viewer, then guides where the Subscribe button and the next video go.
- Captions, a ducked music bed and interface sounds, mixed to streaming loudness.

Every picture is tied to a spoken phrase, not a timestamp. Change a line and its pictures move with it.

The layout has a name, **Operator Desk**: you will see it in the kit's file names and comments.

## How it works

```
brief.md          the outcome sentence, thumbnail idea and titles come first
   │
narration.txt ──▶ ElevenLabs voice (by section) ──▶ word timings: the film's clock
   │                         │
   │              HeyGen avatar takes, lip-synced to that audio (your plan's credits)
   │                         │
   │              local cutout (Robust Video Matting, on your CPU) ──▶ transparent presenter
   │
screen takes ───▶ cropped clips and stills of the real product
   │
src/plan.py ────▶ the edit engine ──▶ HyperFrames render ──▶ finishing pass ──▶ Final Videos/<title>.mp4
                  (scenes, graphics, captions, sound mix)        + checks at every step
```

## What you need

| | What | Notes |
|---|---|---|
| **Claude Code** | A paid Claude plan with Claude Code | Claude is the producer and editor. Long videos use a lot of it. |
| **HeyGen** | A plan with your own avatar (digital twin) and a 16:9 look | Renders are billed from your plan's credits, by the length of video. A ten-minute video is about ten minutes of avatar render. |
| **ElevenLabs** | A plan with your cloned voice (or a library voice) | Billed by characters of script, plus a small charge for word timings. |
| **A computer** | Windows, macOS or Linux with Python 3.10+, Node.js 18+ and ffmpeg | Built and tested on Windows 11 (ARM64). See "What was tested" below. |

**What it costs to try: nothing.** The demo film runs with no accounts and no keys. After that, each video costs what your
HeyGen and ElevenLabs plans charge for its length; prices change, so check their pricing pages. Before any paid step Claude
shows you the size of the job (characters or minutes) and waits for your yes.

## Quick start

```
git clone https://github.com/KevTheAIGuy/longform-video-agent.git
cd longform-video-agent
python scripts/setup.py                 # installs, fetches and checks everything (free)
python scripts/demo.py --window 0 12    # builds the demo film and renders its first 12 seconds (free)
```

Then open the folder in Claude Code and say **"set me up"** to connect your avatar and voice, or
**"make a video about ..."** when you are ready.

## How the walkthrough goes

1. **Machine check.** `scripts/setup.py` installs what is needed and prints a report: what is in place, what is missing, and how
   to fix each missing thing.
2. **The free demo.** A one-minute film with a drawn stand-in presenter and your computer's built-in voice. If it renders, your
   machine can make videos.
3. **Your accounts.** Claude tells you where to get your ElevenLabs key and voice id and your HeyGen key and avatar look, and
   where each one goes (`.env` and `config/settings.json`, both kept out of git). `python scripts/preflight.py --online`
   confirms they work, using free read-only calls.
4. **A short real test.** About 20 to 30 seconds of you, to prove your voice, your avatar and the cutout before a real video
   spends real credits. Claude quotes it first.
5. **Your first video.** Brief, script, voice, avatar takes, screen recordings, edit, checks, delivery.

## What is in the repo

| Path | What it is |
|---|---|
| `.claude/skills/longform-video/` | The skill Claude follows: setup walkthrough, the production steps, the spending rules |
| `scripts/` | Setup and preflight, the demo, and one script per pipeline step (voice, takes, presenter, cutout, screen recording, package check) |
| `kit/` | The edit engine and its graphics library: the starter copied into every episode |
| `examples/demo/` | The demo film's narration and scene plan: the worked example |
| `docs/method/` | The method itself: the look, the workflow, quality checks, outcome-first packaging, screen recording, lessons learned |
| `config/`, `.env.example` | Templates for your settings and keys |
| `episodes/` | Your videos (created as you work; git-ignored) |

## The method in one page

- **Outcome first.** Before the outline, finish the sentence "After this video, the viewer can ___" in plain words. The
  thumbnail shows that outcome in three or four things, the title says it again, the first 30 seconds prove it, and every
  section ties back to it.
- **Proof first.** Open on the result, on screen, in the first sentence.
- **The narration is the clock.** Voice is approved before any avatar render; every cut, graphic and highlight is looked up
  from a spoken phrase.
- **Real screens.** Do the thing, record it once with real typing, crop to what matters.
- **Draw, do not print.** Only the big idea of a section goes on screen as words.
- **Check before you render, and after.** Contact sheets of every shot, short test renders, then the full render, a finishing
  pass and a fresh-eyes watch.
- **Money and publishing need your yes.** Claude quotes every paid step and never uploads or posts for you unless you ask.

## What was tested, and what was not

Run on Windows 11 (ARM64) from a fresh clone, December 2026:

- `scripts/setup.py` and `scripts/preflight.py`, including `--online` (the free account checks)
- the demo film end to end: build, contact sheets, a test render, the full render, the finishing pass and its checks
  (frame count, decode, loudness), and the picture sync check
- the cutout (`scripts/matte.py`) on a stand-in take, the take checker, the script parser and voice plan, the presenter
  plan and status commands, the package check, and the screen-clip cutter on a synthetic take

Not run as part of packaging this repo:

- **the paid steps**: ElevenLabs voice and word timings, the HeyGen audio upload and the avatar render itself, and generated
  music. These scripts are ports of the ones behind real published videos, but they were not re-run after being generalized.
  Treat your first short test (step 4 of the walkthrough) as the real proof, and expect to fix something small.
- **a live screen take** through `scripts/screen_take.py` (it takes over the screen it records).
- **macOS and Linux.** The paths were written with care and have not been run.

If something breaks, open an issue with the command and its output.

## Third-party pieces and license

HyperFrames (Apache-2.0) renders the scenes. GSAP, the cutout model (Robust Video Matting, GPL-3.0) and a headless Chrome are
fetched by `scripts/setup.py` under their own licenses and are not redistributed here. The Outfit typeface ships under the SIL
Open Font License. The interface sounds are synthesized on your machine. No music, logos or stock footage are included.
Details: [THIRD-PARTY.md](THIRD-PARTY.md).

The code and documents in this repo are under the [MIT License](LICENSE).

Made by Kevin Smith, [Kev the AI Guy](https://github.com/KevTheAIGuy).
