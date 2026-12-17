# Setup

The easy way: open this folder in Claude Code and say **"set me up"**. Claude runs these steps with you. This page is the same
walkthrough for reading ahead or doing it by hand.

Everything up to step 3 is free and needs no accounts.

## 1. Install the basics

You need three things on your computer. Check each in a terminal:

| Tool | Check | If it is missing |
|---|---|---|
| Python 3.10 or newer | `python --version` | https://www.python.org/downloads/ (on Windows tick "Add to PATH"). On macOS and Linux the command may be `python3`. |
| Node.js 18 or newer | `node --version` | https://nodejs.org (the LTS installer) |
| ffmpeg (a full build) | `ffmpeg -version` | Windows: `winget install Gyan.FFmpeg`. macOS: `brew install ffmpeg`. Linux: `sudo apt install ffmpeg`. Reopen the terminal afterward. |

Then, in the repo folder:

```
python scripts/setup.py
```

It does six things and can be run again at any time:

1. installs the Python packages (`requirements.txt`)
2. installs HyperFrames and GSAP (`package.json`) and puts GSAP where the kit expects it
3. fetches the headless browser the renderer uses
4. downloads the cutout model (about 15 MB) into `models/` and verifies its checksum
5. generates the interface sounds and a placeholder music bed into `sound/`
6. creates your `.env` and `config/settings.json` from the examples (it never overwrites yours)

It ends with the preflight report. You can print that report at any time:

```
python scripts/preflight.py
```

`MISSING` lines say what to do. The first group ("For the free demo video") must all be `ok` before step 2.

## 2. Run the free demo

```
python scripts/demo.py --window 0 12
```

In a few minutes this builds a one-minute demo film and renders its first 12 seconds. The presenter is a drawn stand-in and
the voice is your computer's built-in speech, so no account is involved. It prints where it put:

- **contact sheets**: a grid of frames from every shot. Open them. You should see title scenes, the stand-in presenter full
  screen and in the corner beside a box, a chapter board, a highlighted screen and an end screen.
- **the 12-second video**.

`python scripts/demo.py --render` renders the whole film (a few more minutes) and copies it to `Final Videos/`.

The demo's scene plan is `examples/demo/src/plan.py`. It is short and commented: it is the best way to see how an edit is
written.

## 3. Connect your accounts

### ElevenLabs (your voice)

1. Create an account at https://elevenlabs.io and pick a plan that includes the voice you want. To narrate as yourself,
   create a clone of **your own** voice there (Voices, then Add a new voice).
2. Create an API key (your profile, then API Keys). Paste it into `.env`:
   `ELEVENLABS_API_KEY=...`
3. Copy your voice's ID (Voices, the voice's menu, Copy voice ID) into `config/settings.json` as `"voice_id"`.

### HeyGen (your avatar)

1. Create an account at https://www.heygen.com on a plan that lets you create your own avatar, and make your avatar
   (digital twin) by following their filming guide.
2. Give it a look suited to this layout: **16:9, facing the camera head-on, both arms in frame**, a little space above your
   head. The background does not matter much; you are cut out of it.
3. Copy that look's ID into `config/settings.json` as `"look_id"`. (With the HeyGen connector on, Claude can list your looks
   and help you choose.)
4. Create an API key (Settings, then API) and paste it into `.env`: `HEYGEN_API_KEY=...`. This key is used only for free
   calls: uploading audio, checking a job, downloading the result.
5. Add the HeyGen connector to Claude Code, so renders are billed to your plan's credits:
   ```
   claude mcp add --transport http heygen https://mcp.heygen.com/mcp/v1/
   ```
   Then in Claude Code run `/mcp` and sign in to HeyGen.

### Your name

Set `"presenter_name"` in `config/settings.json`. It is the name shown on screen when you introduce yourself.

### Check it all (free)

```
python scripts/preflight.py --online
```

This asks ElevenLabs and HeyGen whether your keys work, whether the voice exists and how much credit is left. It only reads.

## 4. A short real test (paid, small)

Ask Claude: **"make a 20 second test video with my avatar"**. It writes a few lines, tells you how many characters of voice
and how many seconds of avatar render that is, and waits for your yes. This proves your voice, your look, the cutout and the
edit on a small job before a real video.

## 5. Your first video

Say what the video is about: **"make a video showing how I ..."**. Claude starts with the brief (the outcome sentence, the
thumbnail idea and the titles), then the script, and asks for your go before each paid step.

## Where your things live

| What | Where | In git? |
|---|---|---|
| Keys | `.env` | No (ignored) |
| Voice ID, look ID, name, voice settings | `config/settings.json` | No (ignored) |
| Each video | `episodes/<slug>/` | No (ignored) |
| Finished videos | `Final Videos/` (or `DELIVERY_DIR` in `.env`) | No (ignored) |

## Troubleshooting

- **`npm install` fails with a platform or esbuild error** (common on Windows ARM, or when the folder is synced between
  machines): delete `node_modules` and run `python scripts/setup.py` again.
- **The folder is in OneDrive, Dropbox or iCloud**: renders write thousands of temporary files. Keep the repo in a folder
  that does not sync.
- **"No browser found for still frames"**: run `npx hyperframes browser ensure` in the repo folder, or set `CHROME` in `.env`
  to your Chrome's path.
- **The demo has tone pips instead of a voice**: your system has no built-in speech engine the demo can call (on Linux,
  install `espeak-ng`). The film still builds; it only affects the stand-in voice.
- **A render stops with a coverage or timeout message**: render a shorter window first (`python tools/preflight.py ...` in the
  episode's `build/` folder) and read the log it names.
- **Long renders need disk space**: a ten-minute video can need tens of gigabytes of temporary frames. `chunk_gap` in an
  episode's `build/src/desk.json` makes the chunks smaller.
- **Screen recording on macOS or Linux**: that path has not been run by the author. Follow the first-take test in
  `docs/method/screen-recording.md`.
