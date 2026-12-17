# Production workflow

Read this before starting a new episode and again before any revision round. It is the order of work from the brief to the delivered files, with the rules that apply at each step. Look rules are in `standard.md`, the acceptance gate is `first-build.md`, checks are in `quality.md`, and the kit's pieces are in `components.md`.

## Ground rules

- **Spending.** Voice and avatar jobs cost money. Before any paid voice or avatar job, quote the cost and get the user's go. A go covers that scope once. A retry, a pickup, a re-render or a bigger scope needs a new go. Never resubmit a completed job. Record every job id in the episode's `STATUS.md` the moment it is returned. If a job is uncertain (a timeout, an unclear download), inspect the existing job before submitting another.
- **Publishing.** Nothing is uploaded, published, posted or sent without the user's explicit yes for that action. A local video review is not a release.
- **Engine.** HyperFrames (HTML plus GSAP rendered to video) is the video engine. Use two local render workers by default.
- **Do not restart the style.** The look is locked (`standard.md`). A new brief supplies the subject, the proof and the permissions; it does not reopen the colors, the avatar or the layout.
- **Facts.** Verify changing product features and prices from the company's own current pages. Do not quote prices you have not just read.
- **Truth.** Describe tested work truthfully. A request to sound experienced is not evidence of long-term use; show and describe what was actually done and keep the limits the test demonstrates.

## 1. Brief and outcome

Inventory: the audience, the promise, the existing voice and avatar look, the product account, the real proof available, and what the user has authorized. Then write, before any outline:

- **The viewer action:** "After watching, I want the viewer to ___." One primary action.
- **The outcome package** (`outcome-packaging.md`): the lane (fresh drop or packaging video), the outcome sentence, the thumbnail idea and the title pair. The script is written to pay off the package.

Create the episode: `python scripts/new_episode.py <slug> --title "..."`. Fill `episodes/<slug>/brief.md`.

## 2. Research the real product and capture a real example

- Teach what the tool does, why the viewer would use it and one concrete workflow.
- Record the start state, the target control, the action, the waiting and result, and a usable comparison. Capture enough lead-in and tail for edits. Keep raw recordings immutable.
- Use the screen recording method (`screen-recording.md`): scout off camera, one logged take, cropped clips and stills, highlight boxes snapped to the text. Crop or cover private account details (keys, emails, balances) without hiding the lesson.
- Let the recorded outcome improve the script. Capture new feature footage before finalizing claims.
- Ask which parts of a featured tool the presenter actually uses, and show those.
- Read the presenter's own link page for any offer before writing the line about it.

## 3. Script structure

1. **Proof-first cold open.** The first frame shows the result. The claim it opens on is the outcome from the package. The stake is the viewer's. Follow the opening rules in `standard.md` section 8.
2. **A short primer for a tool video**, right after the intro: "In case you're new to this tool, here's what it is." A few sentences over the real product, then on with the video.
3. **Sections.** Ordered tutorial with clear feature demonstrations, exact prompts shown on screen, distinct useful examples. Each section opens or closes on what that part does for the viewer, in non-technical words. Chapter and tracker titles name what the viewer gets. How the technology works comes after the viewer has seen the result, and only as much as they need to copy it.
4. **Verdict or close.** Say the outcome again, then the viewer action. Compare to the real competitor or older version when relevant, with a dated comparison. Check the verdict against the close: read the last minute for a clash (for example "this one is my default" followed by "I'm using the other one") before any take is rendered, because a new closing line is a paid pickup.
5. **Featured-tool link.** When the presenter has a link for the featured tool, the script says the link is down below at the end of the primer and again in the close. The on-screen card says only where the link is. The description, captions and pinned comment carry the link. Write this in from the first draft, before any voice or avatar job.
6. **Describe on screen what is drawn.** Next to every line of the script, note what is drawn for it, and mark the few lines that are printed as words (`standard.md` section 16.1). List the companies named and find each one's real mark.
7. **Runtime.** Add real demonstrated features and useful examples to reach a requested length. Never pad with repetition, history, empty hype, silent holds or slowed voice. A long-form that was asked for at about 10 to 15 minutes does not have to hit 12; do not pad to a number.
8. **Words that expire.** "Launches today" is true for one day. Use a line like that only when the release date is fixed, and note it in `STATUS.md`.

### Fact cards built from data

A fact that can change before release (prices, limits, dates, plan names) goes on a card built from data: one small JSON file that the plan reads, so the card can be confirmed and re-rendered on its own with no voice or avatar job. Keep a number that is still uncertain out of the narration. The voice gives the caveat (for example "this came from early access") and points to the card; the card and the description carry the number. On release day, before upload, confirm it from the company's own pages and show the older model's number beside it. YouTube cannot swap a video's file, so a correction after upload means a new upload. Never publish a card that still says "to confirm".

## 4. Shot and presenter-coverage inventory (before any avatar job)

Map the script into an inventory of every beat before paying for any avatar footage:

| Beat kind | Notes |
|---|---|
| Full address | Wide direct address; punch-in candidates |
| Shared proof with corner presenter | The box beside the presenter (`standard.md` section 5) |
| Dedicated UI close-up | May clear the presenter completely |
| Comparison | Which side each image sits on, tied to gestures |
| Diagram | Which graphic, how many steps |
| Pricing | The data card |
| Closing | Full avatar, guides, blur hold, 8 quiet seconds |

For each beat record: presenter coverage, desired size and pose, clear regions, real media, narration anchors and event sounds. Reserve enough moving-avatar coverage for quiet explanation sections and natural lead-in and post-roll, so an empty explanation or pricing section is not discovered after the expensive job. Reuse a matching approved take first. Quote and get a go for missing footage.

## 5. Narration is the master clock

- The approved narration is the single clock for avatar, silent UI actions, graphics, sound and captions. Map all source ranges, cues, avatar offsets, events and captions to it.
- **Speed-up:** one optional pitch-preserving tempo pass, default **1.12x** (`post_atempo` in `config/settings.json`), applied exactly once. Never apply it twice, and never slow or stretch the voice to reach a duration.
- Derive the speech clock and word alignment from the delivered audio (ElevenLabs Scribe via `python scripts/voice.py <slug> transcribe`). Derive the runtime from the audio.
- Store cue intervals once, in one ledger, and derive sound, graphics and review samples from that ledger. A short logo cue needs a midpoint inside its actual duration; a universal +0.5 s screenshot offset can miss it.
- Retiming silent UI footage to the narration is correct. Retiming the narration to the footage is not.

## 6. Voice, by named segments

- Split the script into **named segments**, named by hand (`intro`, `primer`, `test-1`, ...). A script that numbers segments in order renumbers everything after a longer section and voices unchanged text again.
- `python scripts/voice.py <slug> plan` lists the segments and the character count and writes the quote. The user's go comes before `voice`.
- `python scripts/voice.py <slug> voice` voices only segments that are new or changed. A segment marked to keep must match its saved text exactly, so unchanged segments are never re-voiced.
- A re-voiced segment is leveled to its neighbors (within about 1 LU) and word-checked against the script.
- `python scripts/voice.py <slug> transcribe` writes the word timings.
- Review: when the user asks to review the script or to hear the voice before the takes, wait for that. Preserve explicit holds. Reuse approved audio and avatar for picture-only edits.
- **Audio for each avatar take:** a half-second quiet lead, the segments with the narration's own gaps, a tail of about the same length, and about **8 quiet seconds** after the last word on the closing take.

## 7. Presenter takes

- Plan with `python scripts/takes.py <slug> plan` and quote the cost. Upload and render only after the go (`takes.py <slug> upload`, then `python scripts/presenter.py <slug> --plan|--fetch`).
- Default route: the HeyGen MCP tool `create_video_from_avatar` with the uploaded audio, 16:9, 1080p, fit cover, engine and look from `config/settings.json`. Use the matching head-on look. Prefer Avatar 6 Pro; plan and quote Pro from the start so you do not pay for a cheaper engine first and then again for Pro. Check current pricing and credits; do not state them as facts.
- One job per take. Record the job id, engine, look, cost or debit and state in `STATUS.md`. Download once. Verify the terminal status and the downloaded file. Compare lip-sync against the audio at separated early, middle and late windows. Do not substitute an older avatar engine for convenience.
- Re-make a whole take, not a slice, so the presenter does not jump mid-scene. An unavoidable change of take hides behind a full-frame graphic.
- Stage any missing slate from approved audio with natural lead-in and post-roll. Compare provider duration and offsets before matting.
- Make the cutouts locally: `python scripts/matte.py <slug>`. Then `python scripts/check_takes.py <slug>` for each take's first and last frames, sync and duration. Never reset a completed job receipt or mistake an uncertain download for a failed submission.
- A punch-in uses the same wide take, so it adds no job and no cost.

## 8. Build the project

- The episode's `build/` folder is a copy of `kit/`. Replace setup material with approved assets and declare video and audio sources in HTML (a static declaration is required for reliable extracted media). Do not run another episode's builder as a generic initializer.
- Fill `src/desk.json` (paths, section titles, the tracker's last row, `chapter_art`, `chunk_gap`, `echo_lines_per_minute`) and write `src/plan.py`. The worked example is `examples/demo/src/plan.py`. Every time in the plan is a phrase lookup, never a fixed number, so a change in narration moves the pictures with it.
- Supply the new face geometry (`PIP`), actual native screenshot dimensions, measured targets and phrase cues. Measure the presenter's face on a frame of this episode's takes.
- Build with `python tools/desk_build.py` (`--no-media` for a quick re-check, `--window A B` for a test render). It prints the words-on-screen count and the names without a mark, and stops when too many lines repeat the narration.
- Keep large files (takes, renders, checks) outside any cloud-synced folder when you can. The synced part of an episode keeps the script, the voice and presenter records, the captures and logos with their sources, and `STATUS.md`.
- Do not run a HyperFrames render while a 3D renderer is running. If the drive is short of space, lower `chunk_gap` in `src/desk.json`.

### The build order of defaults

1. **Script:** mark for every line what is drawn and which few lines are printed. List the companies and find each real mark. Decide the first twenty seconds. Ask which parts of the featured tool the presenter uses. Read the link's page for the offer.
2. **Voice** (on the go): named segments, one speed-up pass, word check.
3. **Presenter** (on the go): one job per take, download once, check sync, make cutouts. Measure the face and set `PIP`.
4. **Punch plan:** after the narration is transcribed and the scene cuts are set, run the build: it writes `punch-plan.json` from the full-avatar scenes (with any `punch=` or `keep_full=` lines the plan names) and runs `tools/punch_windows.py`. This needs no presenter footage. When the takes arrive, look at each planned window, measure the head box for the scale point, and move any window that cuts off a gesture. Re-run `--check` whenever the narration clock or a scene cut changes, because windows are in episode time.
5. **Plan:** full-frame cutaways as cine scenes with the bottom-right corner empty; `LOGOS` and the mark tokens; highlight boxes measured on the pictures in use; scenes beside the corner presenter built with `proofShots` from the start.
6. **Checks:** in this order, `tools/stills.py`, `tools/preflight.py`, `tools/render_chunks.py`, `tools/finish_film.py`, `tools/sync_check.py` (`quality.md`).
7. **Review round:** the user's notes word for word into `STATUS.md`. Picture-only changes are built and shown in stills at once. Changes to words are shown with their cost first.

## 9. Instructional timing

Required for any software demonstration. Read `tutorial-timing.md`. Populate the action ledger in `cue-ledger.json` from the real voice alignment and the source frames before retiming. Audit the raw motion first; recapture missing or stepped actions.

## 10. Revision rounds

- Read the latest accepted picture and the approved audio, then change only the requested portion. Keep scene data, layout and style, cue configuration, narration, sound and source mapping modular. Preserve the previous verified MP4 and its evidence, and write a new revision filename.
- Each round delivers a full-length rendered MP4. If a short section changed, render only that section and assemble a complete MP4 with unchanged passed material. Frame-exact donor ranges, matching dimensions and fps, and a continuous episode clock prevent seams. Keep approved AAC packets identical when sound is unchanged. A new spoken insert needs updated timing, avatar scope, mix and captions.
- Do not regenerate voice or avatar to fix a local graphic. New off-screen narration can be an audio-only insert over real UI; recompute downstream source ranges, captions and the clock once from the approved insert.
- **After a review that changes words:** show old and new wording side by side with the cost, then wait. Voice only the changed segments, named by hand. The user hears them. Then re-make whole takes. Each paid step has its own go.
- Before a long capture, inspect representative real native frames with the actual current CSS, media and inset, so a generic SVG sizing rule is not discovered after a full pass.
- If a diagnostic tool hangs but the native renderer works, record the limitation and use native and encoded evidence. Do not claim the diagnostic passed.

## 11. Music and sound effects

- One coherent music bed from the opening through the last frame, including the closing hold. Extend or crossfade it cleanly across chapter joins. Keep its speech ducking and recalculate it when the voice or ending changes. A short final fade is fine; an accidental silent chapter is not.
- Effects are clearly audible at a normal level but never mask consonants. Pair each meaningful entrance, graphic reveal, highlighted selection, click and important screen switch with a cue, and move the cue when its visual moves. Combine closely spaced events; do not stack harsh effects. Decorative bobbing gets no repeating whoosh and not every word gets a click.
- Measure the encoded deliverable (AAC), not only the WAV: peaks can rise on encoding. When sound is unchanged, copy the AAC packets rather than re-encoding. Gain values from one project are not presets for the next.
- The close: a concise spoken close tied to the lesson (like, a specific comment question, subscribe), then a clear next-video destination. No unrelated sales pitch and no silence added to meet a runtime.

## 12. Delivery

Deliver, per authorized batch:

- the checked full-length MP4 (finished with `tools/finish_cuts.py`, not the native render),
- the SRT (sidecar captions matching the final audio clock; burned-in captions only on request),
- the editable sources (`episodes/<slug>/build/` with `src/plan.py`, `src/desk.json`, the cue ledgers),
- the file's SHA256, the checks run and their coverage, what nobody judged (`quality.md`), and the exact next action.

Keep the previous export. A workflow lock, a technical pass, the user's acceptance of an edit and a release are four different states; record which one applies.

## 13. Records and status

`episodes/<slug>/STATUS.md` keeps, current at every milestone and before ending a work turn:

- the latest review file and its hash,
- the approved media and every paid job id with its state (submitted, complete, failed, uncertain),
- completed checks and their evidence, and unverified work,
- the user's notes word for word,
- decisions accepted and rejected,
- the exact next action.

Mark an interrupted or uncertain action explicitly so the next session checks its result instead of repeating a possible write or spend. A saved status is never a new approval.

## 14. Release

Follow `outcome-packaging.md` for the package, the A/B pair and the release steps. Prepare, upload, schedule and publish are separate states and each needs the user's explicit yes.

## Technical lessons

- A static HTML video or audio declaration is required for native media extraction. JS-only video creation can freeze even when the preview moves. A good preview is not proof of moving encoded media.
- Native seeks can suppress `onUpdate` callbacks. Drive ripple and continuous diagram drawing from a GSAP-tweened property setter so seeking still evaluates the drawing. Keep finite, seekable timelines and explicit initial states.
- Source and guide layers use one native viewport with matching object-fit, inset and transforms. Re-measure after changing any crop or aspect.
- Detached SVG geometry methods can fail during render initialization. Measure connected nodes or use stable analytic geometry.
- Use exact frame ranges for local assembly and preserve the master audio clock. Check every donor join, total frame count and a full decode. Global ripple phase and wash must map back to episode time in partial renders.
- Large media stays in one canonical location, with recorded hashes and provenance. Low-resolution preview copies must never replace production assets.
- Record the CLI version, capture mode and any actual failures honestly.
