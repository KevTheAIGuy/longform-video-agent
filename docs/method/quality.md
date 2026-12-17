# Quality assurance standard

Read this before the first long render and again before every delivery. It says what to inspect, in what order, and how to report it honestly. Use these checks on the affected scope and through the whole finished file as appropriate. Fix a failed item, then repeat the smallest affected check plus any dependent full-file validation.

## Report coverage honestly

Do not claim a full subjective watch and listen review from a contact sheet, a decode test or the user's approval. Record three things separately: automated checks, agent spot-review of frames, and the user's own review. In every delivery message, say what nobody judged (usually motion and sound). A pass from a tool is not an acceptance. A passed episode's checks do not pass the next episode.

## Order of checks

1. **Stills** (`tools/stills.py`): a contact sheet of every shot, built from the project in seconds, with no render. Look at every shot's first second and at frame 0 as well as its middle and end. Stills taken only at 30% and 99% of a shot miss an empty opening.
2. **Preflight test renders** (`tools/preflight.py`): short real renders of what stills cannot prove (video layers, blur fades, clip runs, 3D text, the first and last frames of each new take, frame 0 of the film). Give each test window about 3 seconds of each video clip in it. A window the renderer stops with "captured N of expected M frames" is too short for one of its clips: lengthen the window; leave the strict coverage gate on.
3. **Chunked render** (`tools/render_chunks.py`): the film in chunks that start and end on chapter boards. Re-render only the chunk that changed.
4. **Finish** (`tools/finish_film.py`, with `tools/finish_cuts.py` for the cut frames): cut cleanup with frame, decode and loudness checks and contact sheets.
5. **Sync** (`tools/sync_check.py`): picture sync against the takes and voice sync against the narration.
6. **Fresh-eyes review** (below), then delivery.

## Before a long render

- Confirm the chosen stage and preset version is loaded, the voice has exactly the approved 1.12x processing, and the real assets are present. Use the real presenter and recording geometry.
- Inspect actual native frames for the first UI control, a control near a source edge, a bottom Generate or model control, a dropdown item, one comparison drag and the alpha resize. Include the widest gesture. Use the real source files and the final CSS.
- Check full target enclosure, label and cursor tips, and occlusion in the composed frame. A source crop alone cannot catch a different SVG viewport, a CSS specificity problem or a badge covering the control. End or track cues as the UI moves.
- Confirm real media, ripple and energy streams move in the native output.
- Look at the bottom-right corner of every full-frame scene near its start and near its end, because the graphics move.

## Every demonstrated action

Apply `tutorial-timing.md` to every instructed click, drag, scroll and edit. Inspect consecutive source frames and final encoded frames through the action against the spoken phrase, not only the editorial cursor. Check the first four frames of each new or changed recording, both sides of each edited range, the actual result and its hold. A frozen source or a wrong entry state fails this gate even if the cursor moves. Log unresolved failures and real coverage in `timing-checklist.json`.

## Picture and motion

| Item | Inspect | Pass condition |
|---|---|---|
| Direct address | First frame, emphasis crop peak, return, source end | Head and eye line clear; no title over the face; deliberate crop and a clean cut back |
| Inset | Before the move, several middle frames, settled pose, widest arm gesture, later return | Same take and source time; no reset or jerk; both arms and hands intact; small bottom-right silhouette |
| Screen priority | Read the target, control and output at about 640 px width | Active proof and words readable; nothing important hidden by the avatar, a source tag or graphics |
| Layout | Entrances and settled frame of each layout family | Equal margins and gutters for equivalent tiles, intentional centers, stable source geometry |
| Stage | Several encoded intervals and both sides of chapter cuts | Eggshell and blue original dots; the subtle outward crest visibly moves and stays in episode phase |
| Graphics | Before reveal, packet travel, arrival and reading hold | Parts appear on their steps; arrows follow the correct route; the receiver activates on arrival; streams continue |
| Depth | Rear and foreground overlap, moving and settled poses | Face clear; intentional arm-edge occlusion; border and shadow follow the object and the shared light |
| Titles | Opening and later chapters | Lower opening title clear of the head; chapter title clears after brief orientation; no persistent top-left title or AI presenter badge |
| Color | Early, middle and later scenes | Strong contrast throughout; yellow highlight readable; no blue-on-blue washout |
| Source state | First, middle and last selected frame and the held result | Actual action and result agree with the speech; no loading or wrong-page tail; no accidentally frozen JS-only video |

## Every instructional arrow, circle and click

Record the spoken phrase and time, the exact source frame or range, native dimensions and displayed crop, the target rectangle, the arrow or cursor point and the cue end. Inspect the **entire target**, not only its center: the full label and icon stay inside the outline, neighboring controls stay outside, the logo or wordmark remains visible and every edge stays inside the useful source region. Point at the actual model selector or Generate button, not nearby prompt text.

Inspect the cue's beginning, middle and end, plus any scroll, crop or dialog change. The cursor reaches the named control and the matching action and result follow at an understandable pace. If footage is retimed, preserve the real action order. A label that clears the first state may cover the prompt after a modal opens: check both. Remove unnecessary source badges. Inspect the final encoded crop at its actual speech cue after assembly, not only a browser screenshot.

For the opening, listen to each introduction while checking picture placement and hand direction. Check an empty initial picture slot and matching entrances.

## First and last four frames; both sides of every join

- Inspect the **first AND last four frames** of each affected take or source, and both sides of every splice. This catches a presenter that ends a frame early, a stale source state, a reset pose or a wide-before-small flash.
- Check full-to-small cuts for a preceding wide frame. For an uninterrupted inset, check pose and source continuity across the scene cut.
- **Cut frames.** Check the cut frame at every shot boundary on the encode. A frame that matches neither the old shot nor the new one (an empty box, a stale frame, the old take behind the new layout) fails. Fix it with `tools/finish_cuts.py`, which takes the frame after the cut with the audio packets copied unchanged, and check again. With the settle motion on, an automatic old/new classifier will flag many cuts that are fine; look at the frames.
- A large low logo at peak punch and later arm gestures: the entire logo and link in frame, the face clear, foreground stacking correct. Use the source's real aspect ratio.
- For a doubled inset, measure the alpha silhouette across every source gesture and the important target regions; reposition to keep the bottom and right bounds.
- After the last reveal of a diagram, check the full state: meaningful use of the lower frame, equal node sizes and gutters, readable text, no disconnected arrows. Inspect departure, mid-travel, arrival, activation and a continuing packet cycle in encoded frames.
- Audit meaningful visual activity against the speech. A quiet ripple, a repeated global text strip or random bobbing cannot substitute for a real reference, action, diagram or presenter beat.
- Review a target near its cue's beginning, its actual midpoint and its end. Derive samples from the finalized interval, especially adjacent logo phrases shorter than half a second, and check that each matching effect shares the same onset.
- At the last encoded frame and the stopped endpoint, the closing graphics remain visible. Baked placeholders do not prove native YouTube click targets were attached.

## Punch-in checks

- Run `python tools/punch_windows.py <words.json> punch-plan.json --check punch.json` on the final narration clock. It must pass: no cut inside a word, every cut on a whole frame, every full-avatar scene opening full size, 25% to 35% of full-avatar time cropped in. Record the share.
- At every punch-in, pull **five encoded frames**: two before the cut in, the cut frame, and the same at the cut back. The presenter is full size, then 40% tighter on the very next frame, with no zoom frame between. The change is on the planned frame itself, not one frame after it; compare against the frame numbers in `punch.json`. The presenter's whole head is in frame at the tighter size and no gesture is cut off. The presenter is full size on every line where the presenter points.
- Listen to, or check against the word timings, the word on each side of every punch cut. The cut falls in the pause, not on a syllable.

## The box beside the corner presenter

- In every scene beside the corner presenter, measure the box on an encoded frame: 1500 x 860 at x40 / y92. Check what the presenter's corner covers in each shot. A control, a value or a highlighted line under the presenter fails.
- Confirm the box motion on the encode: a screen is smaller and lower on its first frames than half a second later, larger at the end of a long shot than at its start, the label changes with the shot, and the rail has advanced. Watching for smoothness is a separate check; say whether it was done.
- No thin strip floats alone on the stage, and no card shows only a title for more than about two seconds.
- Beside a recording the presenter is centered under the right-hand column, at the same size as before, with no hand or elbow cut by the right or bottom edge of the frame, and the presenter covers nothing that matters.

## The opening, tracker, ending and logos

- Frame 0 of the finished file shows content. So does the first second of every shot.
- The first twenty seconds: the key number on screen on the first word, the presenter's face within two seconds, the goal within ten, about seven picture changes.
- The name title is readable against the presenter's clothing, sits above the desk and is gone before the next card needs the space. No punch-in overlaps it.
- In every corner-presenter scene after the first chapter board, the tracker shows exactly the sections reached so far, with the current one highlighted. Nothing of the tracker sits over the presenter or the box.
- Every company named has its official logo on screen as it is said, unaltered, with its source recorded. No logo is the largest thing on screen. No shot shows an empty real screen for more than about a second.
- At the end: nothing of the presenter passes over the Subscribe guide, the next-video guide or the link card on any frame; the presenter is sharp until the presenter's last word and blurred after it; the guides are up at least 5 seconds; the last frame still shows them.
- Each fly-out card comes from behind the presenter and leaves before any punch-in; the presenter's hand passes in front of it where they meet.

## Graphic-scene checks

- Words on screen: `plan-checks.json` from the last full build is under the limit, and each line that does repeat the narration is the big idea of its section. Read them as a list.
- Every company name on screen has its real mark with it. The build's list of names without a mark is empty, or each entry is a deliberate choice written in `STATUS.md`. No stand-in icon sits beside a product name. Each mark is in its own color, whole, and readable against what is behind it.
- The talking-head circle is on every full-frame graphic scene and on no other scene. The presenter's face is whole in it. Its picture is within one frame of the voice: check a few frames of each clip against its take, including a stretch that crosses from one take to the next.
- Nothing is under or touching the circle on any frame (nothing below y 810 right of x 1630).
- No text sits in a dark gradient. Big numerals are solid.
- Every highlight box sits on its target in the still and in the encoded file, most of all a box on a picture that was replaced during the edit.
- Anything that must stay centered through a slow push-in is still centered at the end of its scene.
- Confirm the initialized project actually loads the current preset and kit assets. A promise in a guide does not establish that a render inherited the style.

## Sound, timing and captions

- Preserve the approved voice cadence, pitch and natural pauses. No runtime padding by slowed voice. Verify avatar and source offsets at separated early, middle and late windows, and around an inserted narration or retimed join.
- Listen to the first and last spoken words, source joins, important clicks and reveals, a later chapter and the ending. Music continues underneath and through the intended closing hold. Related effects are audible without obscuring consonants or stacking harshly; decorative movement is not constantly noisy.
- **Encoded audio loudness.** Measure the encoded mix and true peak (the AAC in the MP4), not just the WAV, and record the actual listening coverage. Working reference: near -16 LUFS integrated and true peak below -1.5 dBTP (a stricter bar of under -1 dBTP is also fine). These are working targets, not platform requirements, and source-dependent gain is not a reusable multiplier.
- The sidecar SRT matches the final audio clock, has positive cue durations, no overlaps and no cue beyond the media end. Exact prompts are complete and readable in the picture.
- For unchanged audio, compare the AAC packet hash when feasible. For remixed audio, compare decoded alignment at separated windows. An inserted section updates every downstream timing dependency once.
- After a change of words: the new narration's word check is clean, re-voiced segments sit within about 1 LU of their neighbors, each new take reads 0 ms against its audio, and every time in the plan still resolves from its phrase.

## Delivery gate

- The final full-length MP4 exists and has the expected dimensions, fps, duration, video-frame count and audio streams. Decode the whole file with errors visible.
- On the finished file: frame count as planned, full decode, every cut frame clean, voice 0 ms against the narration at several points, picture 0 or +1 take frame against the takes (a 25-to-24 fps sampling pattern can cause the +1), loudness near -16 LUFS with true peak under -1 dBTP.
- Inspect the encoded opening, all affected UI targets, transitions and joins, the inset silhouette, ripple and diagram motion, and the last frame. Confirm privacy covers (cropped keys, emails, balances) persist.
- Run the supported HyperFrames source and runtime checks and record the actual results. If a diagnostic fails or times out, do not label unexecuted layout, motion or contrast checks as passed. Use a working native-render path and concrete encoded evidence, and document the limitation.
- Deliver the complete review MP4, the current SRT and the editable source and cue records. Save the SHA256, the exact checks and coverage, and the next action. Keep the previous export.
- A copy meant for messaging may need to be compressed to fit the sending limit; keep the full-quality file.
- Check release, account and permission state independently before any separately authorized publication.

## The fresh-eyes review

Before the user sees an export, a reviewer that did **not** build it checks it. A different agent or a fresh session reads the contact sheets and stills against the shot plan, and returns a pass or fail with evidence on each item.

- Give the reviewer the shot plan, the stills and contact sheets, and the **user's notes word for word** (not a paraphrase). Ask for a pass or fail on each note.
- Ask it to look, at minimum, at: the bottom-right corner of every full-frame scene early and late; every highlight box; every place a company name is written; the first second of each shot and frame 0; each cut frame; the ending.
- A reviewer working only from stills cannot judge motion or sound. If that is all it had, say so.
- Fix what it finds, or name it to the user as their call. Do not report a clean delivery on a reviewer pass you did not read.

## What to say in the delivery

State, in the delivery message: the file and hash; the frame count and duration; the automated checks and their results; what the fresh-eyes reviewer saw (stills only, or also motion); what an agent watched or listened to and what nobody did (for example "nobody watched or listened to it start to finish, so motion and sound were not judged"); anything unresolved; and the next action. Lead with the outcome sentence and the package (see `outcome-packaging.md`) so the user can judge the match at a glance.
