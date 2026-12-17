# Instructional action timing

Read this for any tutorial or software demonstration, before you retime a recording and again when you check the encoded file. The rule: every instruction the presenter speaks (click, select, type, paste, drag, scroll, edit) is matched to real footage of that action on the spoken phrase, and the finished result is held long enough to inspect. Screen recordings themselves are made with the method in `screen-recording.md`.

## Map the words to the real action

Use the approved narration and its word alignment as the master clock. For every instructed action, record in `cue-ledger.json`:

- the spoken phrase and its time window,
- the exact real source path and frame range,
- the displayed source geometry (native size, crop),
- the action's start and end,
- the target,
- the resulting state and its reading hold.

Keep **source-frame time** separate from **episode-frame time**. Use the episode's own fps. Resolve timings from this episode's audio; never reuse another episode's timestamps.

Rules for the action itself:

- Show the named control before it is activated.
- Land the pointer on the whole intended target and perform the real activation as the instruction is spoken.
- Show actual content changing while a drag, brush stroke or other edit is described.
- Keep continuous motion through the action and preserve its real order.
- Fit silent footage to the phrase at a clear, natural speed. Keep the single 1.12x voice pass; retime the footage, never the voice.
- Trim idle lead-in, waiting and irrelevant tails instead of stretching narration.
- **Hold the completed result** after the action so the viewer can inspect it.
- A finished-result line needs the complete generated output, not an accidental half-original comparison or a loading state.

## Review the source before editing

Inspect consecutive source frames throughout each action. A recording file can contain a long freeze and only one or two changing frames. Animated editorial cursors, highlights, ripple dots and sound effects cannot prove that the product interface moved. Inspect the actual divider, changed object, brush mask, preview or UI state.

If source movement is missing or already stepped, **recapture the real action**. Retiming a freeze cannot repair it. Reuse existing results where possible. A recapture is not authorization to generate new paid assets.

Keep raw recordings immutable and record the source ranges and the retime. Honest real screenshot holds are fine for reading a prompt, inspecting a finished result or a static check; do not call them live clicking or dragging. Do not invent a click result or simulate a product feature that was not demonstrated. Where the product uses discrete increments, preserve and explain that behavior rather than implying a continuous movement.

Reject: stalled captures, a late tiny burst of drag motion, half-original images when describing a finished output, cursor-only proof and single-frame fallback flashes.

## Check native and final encoded motion

- Preflight the affected action with the production CSS, the real media declarations, the guides and the presenter geometry.
- Then inspect consecutive frames from the final encoded action against the phrase clock. The named operation must occur during the instruction, at a followable speed, with the correct result afterward.
- Inspect the entire target and label at its start, middle and end. End or move annotations when the page scrolls, a modal opens or the target changes. Yellow cues stay readable without covering important controls or the detail being taught.
- Inspect the **first four encoded frames** of every new or changed recording, plus both sides of every edited range. The initial fallback must show the source's opening state, not its later finished hold or stale pricing. Check state changes within a recording as well as joins. Remove single-frame wrong states and flashes without shifting the narration or losing the action. Use a separately timed final hold when needed; never use a final-state image as the opening fallback.
- If automated image or motion checks help, restrict them to the real changed region, excluding editorial pointer, graphics and background motion. Record ambiguous regions honestly: unchanged before-and-after pixels cannot identify a divider. Inspect another changed region or the actual handle and confirm visually. Automated differences alone do not establish correct narration sync.

## Exit and short-cue coverage

- Inspect the **last four frames** of takes and recordings as well as the first four. The presenter or result must persist until the intended cut. Plan enough source post-roll before generation or capture.
- Keep final cue intervals in one ledger so visual, sound and QA samples agree. For a target shorter than half a second, sample its real midpoint.
- Preserve elapsed source, reveal, pose and packet and ripple phase in partial-render tests.
- Never import an older episode's repair frames or time-shift map into a new one.

## Save evidence

Use `cue-ledger.json` for per-action timing and `timing-checklist.json` for QA coverage. Log the source, native and encoded frame windows, what visibly changed, the hold state, target correctness, entry and join findings, repairs and unresolved work. Mark only the checks actually performed, and distinguish source inspection, consecutive-frame review, automated decode and continuous viewing. Recheck changed actions and entries, and the dependent file duration, captions and audio, after repairs. Preserve approved audio packets when no sound changed.

Deliver the checked full-length review MP4 for the requested edit batch. Accepting a timing fix does not finish the episode, authorize release or authorize a new paid job.
