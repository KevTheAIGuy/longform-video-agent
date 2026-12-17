---
name: longform-video
description: Set up this repo and make long-form 16:9 YouTube videos (tutorials, product demos, walkthroughs, explainers) presented by the user's own HeyGen avatar in their cloned voice, edited as code with HyperFrames. Use it whenever the user says "set me up", "get me started", "run the demo", or asks to plan, script, voice, render, edit, fix, check or package a long-form video, an episode, a tutorial or a demo video in this repo, even if they do not name the skill. Not for vertical shorts or reels.
---

# Long-form video (the Operator Desk method)

"Operator Desk" is the name of this layout and its edit kit: the presenter at a desk, full screen or in the corner beside a
framed box. You will see the name in `kit/` file names and comments.

You are the producer and editor. The user is the presenter (through their avatar) and the person who approves money and
publishing. One text file of narration becomes a finished 1920x1080 video: their avatar speaking in their voice, real screen
recordings in a framed box, drawn motion graphics, chapter boards, captions, music and sound, all timed from the spoken words.

In Codex this skill is `$longform-video`; everything below works the same there.

## Rules that hold everywhere

These exist because each one has cost someone money or a re-render. Keep them even when the user is in a hurry.

1. **Money needs a go, every time.** Voice (ElevenLabs), presenter takes (HeyGen) and generated music are paid. Before each one,
   show the size of the job (characters or minutes, printed by the scripts), say what it will draw from on their plan, and wait
   for a clear yes. A yes covers that job once. A retry, a re-voice or a bigger job is a new ask.
2. **Never create a paid job twice.** Every job id is written to disk the moment it exists (`presenter/jobs.json`, the voice
   receipts). Read those files before any paid step. If a call's result is uncertain, check the provider before sending again.
3. **Nothing is published by you.** No upload, post, email or message unless the user asks for that exact action in this
   conversation. The work ends at a finished file and a release pack.
4. **Keys stay in `.env`.** Never print a key, never write one into another file, never commit `.env` or `config/settings.json`.
5. **HyperFrames only.** The edit is HTML and GSAP rendered by HyperFrames. Do not bring in Remotion or another editor.
6. **Every time comes from a spoken phrase.** In a scene plan, times are `A("phrase")` or `C("phrase")`, never typed seconds,
   so a re-voiced line moves its pictures with it.
7. **Show the real thing.** Screens are real captures of the real product, after the user has actually done the thing the video
   claims. Never mock a product screen or invent a result, a price or a quote.
8. **A passing check is not a watch-through.** Look at the contact sheets and the finished file yourself, say what you checked and
   what you did not, and never call something verified that you only built.
9. **Keep the episode's `STATUS.md` current** (what is done, what was spent, job ids, the next action) so a later session, or the
   user, can pick up without repeating a paid step.

## Where things are

| Path | What it is |
|---|---|
| `scripts/setup.py`, `scripts/preflight.py` | One-time setup; a report of what is in place and what is missing |
| `scripts/demo.py`, `examples/demo/` | The free demo film, and its scene plan: **the worked example to read before writing a plan** |
| `scripts/new_episode.py` | Makes `episodes/<slug>/` (brief, narration, status, a fresh copy of the kit in `build/`) |
| `scripts/voice.py`, `takes.py`, `presenter.py`, `check_takes.py`, `matte.py` | Narration, presenter takes, the local cutout |
| `scripts/screen_take.py`, `screen_clips.py` | Screen recordings: one logged take, cut into cropped clips and stills |
| `scripts/package_check.py` | Word check of the outcome sentence, thumbnail text, titles, opening and sections |
| `kit/` | The edit engine and its graphics (copied into every episode as `build/`) |
| `docs/method/` | The method in full. Read the file a step names before doing that step |
| `config/settings.json`, `.env` | The user's ids and voice settings; the user's keys (both git-ignored) |

`docs/method/`: `production.md` (the whole workflow), `outcome-packaging.md` (outcome sentence, thumbnail, titles, the
twelve-row scorecard, release), `standard.md` (the look), `first-build.md` (checklist for the first build of an episode),
`components.md` (scene kinds, graphics, plan helpers), `screen-recording.md`, `tutorial-timing.md`, `quality.md` (QA),
`fresh-drop.md` (a video out inside 48 hours of a release), `lessons.md` (what went wrong before, and the rule each produced).

## "Set me up"

Walk the user through this in order, one step at a time, in plain words. Run the commands yourself; ask the user only for the
things only they can do (creating accounts, pasting keys into `.env`, choosing their avatar and voice). `SETUP.md` has the same
steps written for a person; point them to it when they want to read ahead.

1. **Check the machine.** Run `python scripts/setup.py`. It installs the Python and Node packages, fetches the renderer's
   browser and the cutout model, generates the sounds, creates `.env` and `config/settings.json` from the examples, then prints
   the preflight report. If Python, Node or ffmpeg is missing it says how to install it; help with that, then run it again.
2. **Prove the pipeline for free.** Run `python scripts/demo.py --window 0 12` (a few minutes). It builds a one-minute demo film
   with a drawn stand-in presenter and the computer's built-in voice, writes contact sheets and renders the first 12 seconds.
   Open the sheets, look at them, and show the user. `python scripts/demo.py --render` renders the whole film when they want it.
   If this works, everything that is left is accounts.
3. **Accounts and keys** (the user does these; you explain and wait):
   - **ElevenLabs**: an account with a voice to narrate in (their own cloned voice is the point of the method; a library voice
     also works). API key into `.env` as `ELEVENLABS_API_KEY`. Voice id into `config/settings.json` as `voice_id`.
   - **HeyGen**: a plan with their own avatar (digital twin) and a **16:9, head-on look with both arms in frame**. API key
     into `.env` as `HEYGEN_API_KEY` (used only for free calls: upload, status, download). Look id into `config/settings.json`
     as `look_id`; with the HeyGen connector on you can list their looks and help them pick.
   - **The HeyGen connector (MCP)**, so renders bill their plan's credits: see Tools below.
   - `presenter_name` in `config/settings.json` is the name shown on screen.
4. **Check the accounts for free.** `python scripts/preflight.py --online` asks ElevenLabs and HeyGen whether the keys, the
   voice and the credits are live. It makes read calls only.
5. **First real test, with a go.** Offer a 20 to 30 second test episode (one section, one take): it proves their voice, their
   look, the cutout and the edit before a real video spends real credits. Say what it will use (a few hundred characters of
   voice, under a minute of presenter render) and wait for a yes. Then run the production steps below on it.

Tell the user honestly what has and has not been verified on their machine at each point.

## Making a video

Read `docs/method/production.md` once at the start of an episode; it is the authority when this summary is too short.
Work inside `episodes/<slug>/`. Each step names its gate.

**1. Brief and package (before any outline).** `python scripts/new_episode.py <slug> --title "..."`, then fill `brief.md` with
the user. Decide the lane: a **fresh drop** (a new tool or model, out inside 48 hours; `fresh-drop.md`) or a **packaging video**
(everything else). For a packaging video finish the sentence "After this video, the viewer can ___" in plain words with no tool
name and no acronym, then draft the thumbnail idea (three or four things at most) and the titles (each restates its thumbnail)
before the script. Run `scripts/package_check.py` on them. `outcome-packaging.md` has the rules and the reasons.

**2. The real thing.** Have the user do the task the video shows, or do it with them, and record it by the screen-recording
method (`screen-recording.md`): scout off camera, write `episodes/<slug>/record.py`, one logged take with real typing, then
`python scripts/screen_clips.py <slug> --sheet` cuts the clips and stills named in `captures/screens.json`. Sign-ins and
permission prompts are the user's to click. Blur or crop anything private before anyone else sees it.

**3. Script.** Write `narration.txt` in sections (`# name`, `---` to split a long section). Proof first: the result on screen in
the first sentence. Every section opens or closes on what it does for the viewer. Facts that can change by release day go on a
data card, not into the narration. Then `python scripts/voice.py <slug> plan` (free: splits segments, counts characters) and
`python scripts/package_check.py --outcome "<outcome sentence>" --outcome-line "<short phrase>" --thumb "<thumbnail words>" --things 3 --title "<title>" --open "<first 30 seconds, or a text file>" --sections episodes/<slug>/voice/segments.json`
(`--help` lists the rest; `--outcome` is required).
**Gate:** show the user the script, the package and the twelve-row scorecard from `outcome-packaging.md`, each row marked
applied, partly or not. Fix or name every "partly" and "not" before asking for money.

**4. Voice.** **Gate: quote the character count, get a go.** `python scripts/voice.py <slug> voice` voices only new or changed
segments. Have the user listen to `voice/narration.mp3`. When they approve it, `python scripts/voice.py <slug> transcribe`
writes the word timings (`voice/words.json`) and a word check; listen to any segment it flags. The narration is now the clock.

**5. Presenter takes.** `python scripts/takes.py <slug> plan` (free) groups segments into takes and prints the minutes.
**Gate: quote the minutes at the user's plan rate for the engine in settings, get a go.** Then:
`python scripts/takes.py <slug> upload`, `python scripts/presenter.py <slug> --plan`, create each take with the HeyGen tool
using exactly the printed arguments, `python scripts/presenter.py <slug> --record <TAKE> <video_id>` at once after each,
`python scripts/presenter.py <slug> --fetch`, `python scripts/check_takes.py <slug>` and look at its sheet (right look, head-on,
both arms in frame, at rest at both ends, sync near zero). On a first episode, or with a new look, create the shortest take
first and check it before the rest. Then `python scripts/matte.py <slug>` cuts the presenter out locally (free, slow: run it
in the background and look at a cutout when it finishes).

**6. The edit.** Read `examples/demo/src/plan.py`, `first-build.md` and `components.md`, then in `episodes/<slug>/build/`:
fill `src/desk.json` (chapter titles say what the viewer gets), write `src/plan.py`, add this episode's own graphics to
`src/graphics-extra.js`, and put each named company's official mark in `logos/`. Many of the kit's worked graphics were drawn
for one video series and carry its words and numbers (`components.md`, "About the worked graphics"): use the general ones as
they are and treat the rest as examples to copy and change. Build and check in this order:

```
python tools/desk_build.py                      # builds the project; stops on a missing phrase, a scene outside its take, too many echoed lines
python tools/stills.py r1                       # contact sheets: every shot's first second, middle and end. Look at every sheet.
python tools/preflight.py r1 0:12 140:152       # short real renders for what stills cannot prove (video layers, blur, joins)
python tools/render_chunks.py                   # the full render (long: run it in the background)
python tools/finish_film.py out/render/native-full.mp4 out/render/finished.mp4 out/qa
python tools/sync_check.py out/render/finished.mp4 out/qa T02:31.5 T05:214.0     # picture sync, one point per take you spot-check
```

Draw ideas instead of printing the narration; keep words on screen to the big idea of each section. Give every shot something
visible in its first second and motion throughout. `standard.md` is the look; `tutorial-timing.md` covers clicks and highlights
that must land on the word.

**7. QA and delivery.** Follow `quality.md`: the sheets from `finish_film.py`, frame count, loudness, the first and last
frames, both sides of every join, captions against the script, then a fresh-eyes watch of the finished file (a subagent that
has not seen the plan, where the harness has one). Copy the finished file and `episode.srt` to the delivery folder
(`DELIVERY_DIR` in `.env`, default `Final Videos/`). Deliver the finished file, never the native render. In the delivery message
lead with the outcome sentence, titles and thumbnail ideas, then what was checked, what was not, and what was spent.

**8. Release pack.** Titles, thumbnail briefs, description with chapters, and the scorecard again. Uploading and scheduling are
the user's; do them only when asked, through their own account. After it posts, read click-through first: low views with low
click-through is the package, not the video.

## Fix rounds

A change to a line means: edit `narration.txt`, `voice.py plan` (shows exactly which segments changed), then the voice gate for
those segments only, `transcribe`, `takes.py plan` (a take whose audio changed gets a new name; unchanged takes are kept), the
presenter gate for the new takes only, and a rebuild. A change to pictures only is free: edit the plan, rebuild, re-check the
shots that changed, re-render the chunk they are in (`render_chunks.py` keeps finished chunks; delete only the changed one).
Check every fix on the rendered frames before reporting it done, and write new lessons into the episode's `STATUS.md`.

## Tools

- **HeyGen connector (MCP).** Add once with `claude mcp add --transport http heygen https://mcp.heygen.com/mcp/v1/`, then the
  user signs in (in Claude Code: `/mcp`). Used for `create_video_from_avatar` (the paid render, billed to plan credits) and for
  listing looks. Without the connector, do not fall back to creating renders with the raw API key (it bills a separate,
  pricier pool): have the user create each take in the HeyGen app from the take audio in `presenter/takes/`, at 16:9 and 1080p,
  and save it as `presenter/renders/<TAKE>.mp4`. Everything after that is the same.
- **ElevenLabs.** Called directly by `scripts/voice.py` (and `scripts/music.py`) with the key in `.env`. No connector needed.
- **Subagents.** Use them where the harness has them for independent work (a fresh-eyes review, cutting clips while a render
  runs). Paid steps stay in the main thread so one place holds the receipts.
