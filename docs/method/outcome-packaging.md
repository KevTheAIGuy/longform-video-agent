# Outcome packaging and release

Read this before the outline of every long-form video, and keep it open through the script, the edit and the release pack. It decides what a video promises, when it ships and how its thumbnail, title and opening are built. It does not change the look (`standard.md`) or any approval rule: paid steps, uploads and changes to a published video need the user's explicit yes.

## The rule in one paragraph

A long-form gets views one of two ways. Either it is first to something new (out inside 48 hours of the drop, a week at the outside), or it is packaged around an outcome. Everything that is not a fresh drop is a packaging video: the thumbnail shows what the viewer gets, in three or four things at most; the title says the same thing the thumbnail showed; the first 30 seconds delivers on it; and the video keeps tying back to what it does for the viewer's business, in plain words. The tool, the feature name and the fact that you tested it are proof inside the video, not the promise.

## Why

- A good opening does not rescue a weak package. If views are low and click-through is low, the package is off, not the video.
- A title written for search only helps in the first days after a drop, while people are typing the product's name. After that, a viewer clicks for the result, not the tool.
- Viewers outside the tool's community may not know its name or what its acronyms mean. They want to know what it will do for them and their business, not that you tested it.
- Study the package of the presenter's own earlier video that did work, and learn why, before designing a new one.
- A presenter who uses an avatar can be early: no shoot is needed, so a fresh drop can be out in hours rather than days.

## The two lanes

Sort every long-form into one lane at the idea stage and say which, out loud.

| | Fresh drop | Packaging video |
|---|---|---|
| What it is | A new model, tool or feature that just came out | Anything already part of the presenter's business, or any topic others have already covered |
| Window | Out inside 48 hours of the drop. After the first week it is no longer a fresh drop | No clock |
| What carries the click | Being first. The name people are typing leads the title and the thumbnail | The outcome. The name is support and goes in the description and the primer |
| Shape | It dropped; what people are saying; let me try; what I created; how I did it | The outcome up front, then the proof, each section tied back to the outcome |
| Edge | The avatar: no shoot, so it can be faster than creators who film | Real builds and real results |
| Before starting | Is the 48-hour window still reachable with the approvals a video needs? If not, it is a packaging video | Who already covered this, and what have they not said? Find the uncovered thing or a different angle |

For a fresh drop, follow `fresh-drop.md`.

## The packaging rules

1. **Outcome first.** One sentence at the brief: **"After this video, the viewer can ___."** Plain words, no tool name, no acronym. Three kinds of outcome: money made, time saved, a thing created. Use a real number from the presenter's own use when there is one.
2. **The thumbnail shows that outcome, in three or four things at most.** Count everything the eye lands on: the face, each block of words, each picture, each logo, badge, tag and icon group. Look at it at phone size, at TV size and at desktop size before anyone else sees it.
3. **The title restates the thumbnail.** One promise, said twice. It verifies what the viewer just saw. It does not add a second idea.
4. **The first 30 seconds addresses it.** Keep the proof-first cold open; the job is making the thumbnail and title promise what that open delivers. The stake stated in the open is the viewer's ("you stop doing this by hand"), not the presenter's.
5. **Result, not tool, test or feature.** Acronyms and feature names stay off the thumbnail and out of a packaging video's title. A tool name people are still getting used to cannot carry the click. "I tested it" is not a reason to click.
6. **Every section ties back to it.** Each section opens or closes on what that part does for the viewer's business, in non-technical words. Chapter titles and tracker titles name what the viewer gets ("Book an appointment from one sentence"), not the mechanism ("Test 2"). The verdict and the close say the outcome again, then the viewer action.
7. **The tool and the test are proof, not the promise.**
8. **Borrow from your own winners.** Before designing a thumbnail, pull up the last one that worked and name why. One A/B variant may reuse that layout.
9. **How the technology works comes after the viewer has seen the result,** and only as much as they need to copy it.
10. **Under the print-less rule** (`standard.md` section 16.1), the outcome is a big idea that earns printed words: the opening card, the tracker wording, the closing card. It is not a new caption strip.

## The brief block

Fill this in before the outline. It sits beside the viewer action, and the two must agree.

```
OUTCOME PACKAGE
  Lane              fresh drop (dropped: <date/time>, ship by: <+48h>) | packaging video
  Already covered   who has made this video, and what they left out  (packaging video)
  Viewer            who this is for, in one plain phrase (for example "a business owner who books appointments")
  Outcome           After this video, the viewer can ___ .   (no tool name, no acronym)
  Kind of outcome   money made | time saved | thing created   + the real number, if there is one
  Thumbnail         the 3 or 4 things on it, and how they show the outcome
  Modeled on        which earlier thumbnail this borrows from, and why that one worked
  Title A / Title B each one restates the thumbnail's promise
  First 30 seconds  the exact lines and the picture that deliver the same promise
  Outcome line      the short phrase said again at each section turn
  Proof             what in the video proves it (the tests, the demo, the numbers)
  Viewer action     from the viewer-action brief
```

## From the first idea to the numbers

1. **Picking the topic.** Look for fresh drops first (new AI models and tools, anything in the presenter's lane). A drop inside its 48-hour window outranks the planned slate. For everything else, check who already covered it; a topic the bigger channels finished a month ago needs an uncovered angle or it waits.
2. **The brief.** Lane, outcome sentence, kind of outcome, viewer action. If the only honest outcome is "the viewer learns that X has feature Y", it is a feature tour: find the job it does for a business or drop it.
3. **The package, before the script.** Thumbnail idea (three or four things) and the title pair. The script is written to pay off the package.
4. **The script.** Keep the proof-first cold open. Each section opens or closes on the outcome line. A fresh-drop script follows the five beats and is short enough to ship in the window.
5. **The edit.** As above, under the print-less rule.
6. **The release pack.** Read the thumbnail, both titles and the first 30 seconds of the transcript side by side; they must make the same promise. Count the things on each thumbnail. Check each at phone size. Run `package_check.py` (below). Searchable names go in the description, tags and chapters, where they can still be found.
7. **The delivery message.** Lead with the lane and the outcome sentence, then the thumbnails, titles and opening lines, so the user can judge the match at a glance. The delivery also leads with the title or titles, the thumbnails and the release time.
8. **Posting.** A fresh drop goes out inside its window: say the deadline in every status line while it is in production. Posting itself needs the user's yes.
9. **After it posts: read click-through first**, on the Reach tab in Studio. Low views with low click-through is the package, not the video: propose a new thumbnail and title, modeled on what has worked, and change nothing public without the user's yes. Never open a running A/B test just to look; use "View test report".

### Illustration

A video about using an AI assistant to control a CRM could be packaged as a feature test ("a feature, tested") or as an outcome. The outcome version:

- Outcome: "You type one sentence and the appointment is booked in your CRM." Kind: time saved, a thing created.
- Thumbnail, three things: the presenter's face, the typed sentence, the booked calendar slot. Words: "BOOKED. ONE SENTENCE."
- Title: "I Typed One Sentence. The AI Booked the Appointment in My CRM."
- Chapters: "Book an appointment from one sentence", "Change your calendar hours by asking", "The one job it still can't do".

## The twelve-row scorecard

Every long-form carries this scorecard, with evidence, at two points:

1. **Before any paid voice or presenter job.** The narration can still change for free here and cannot after.
2. **In the review-cut delivery message and again in the release ask.** The user sees it before they say yes.

Mark each row **applied**, **partly** or **not**, with what proves it. A "partly" or "not" row is fixed before going on, or named to the user in that same message as their call. Never ask for a release go with an unexplained "not".

| # | Point | What counts as applied |
|---|---|---|
| 1 | Lane and clock | Fresh drop or packaging video said out loud; a fresh drop shows its ship-by time and whether it is inside 48 hours or the first week |
| 2 | Who covered it | Named videos already out, and the thing they left out that this one shows |
| 3 | Outcome sentence | "After this video, the viewer can ___", plain words, no tool name or acronym |
| 4 | Thumbnail shows the outcome in three or four things | Count strictly: the face, each block of words, each picture, each badge, each tag, each logo. Looked at on phone, TV and desktop size, all three |
| 5 | Borrowed from one that worked | The earlier thumbnail it is modeled on, with that video's click-through or views, and why it worked. A draft that has no numbers yet does not count |
| 6 | Title restates its own thumbnail | Title A against thumbnail A, title B against thumbnail B, in words a viewer would connect, not only the product name |
| 7 | First 30 seconds | The open says or shows the same promise, and the stake is the viewer's |
| 8 | Every section ties back | Each section's first or last two sentences say the outcome line or what that part does for the viewer. Run on the script before voicing |
| 9 | Chapters name what the viewer gets | No "Test 2", no mechanism names |
| 10 | Tool and test are proof | No acronym or "I tested" as the promise on the thumbnail or in a packaging title |
| 11 | Fresh drop shape | Five beats, with two or three real public posts shown for "what people are saying" (X first); six minutes at most unless the user asked for longer |
| 12 | After posting | Click-through read first, from "View test report" or the Reach tab, a few days in |

## The A/B pair

Every episode ships with an A/B pair: two titles and two thumbnails for YouTube's own "Test and compare" using "Title and thumbnail". Both pairs make the outcome promise. Each title restates **its own** thumbnail.

- Show the user a short list of title options with the thumbnails, and get their pick before saving the test. A saved test cannot be edited: "A/B Testing" and "Edit title" both warn that continuing deletes the experiment. To change one, run through A/B Testing again and retype both titles and re-upload the thumbnail.
- A test saved on a scheduled video reads "Ineligible: video is not public" until release, then starts by itself. Never start another test on a video that has one running without the user's word, because that deletes the running one.
- For a fresh drop the title may lead with the product name people are typing, in plain words, with one big claim or a straight matchup. Keep the user's own wording and punctuation when they write a title; correct only a brand's spelling, and tell them.
- Thumbnail text names the outcome (or, for a fresh drop, the product and the question or matchup) in a few big words. Faces are real frames from the video. Look at each one at phone size before showing it.
- Each must still be true of the video.

## Running `package_check.py`

`python scripts/package_check.py` is a word and count check on the package. A clean run is not approval; it cannot tell whether the package is good, true or clickable. Exit code 1 when anything FAILs, 0 otherwise.

```
python scripts/package_check.py --lane packaging \
  --outcome "You type one sentence and the appointment is booked in your CRM" \
  --outcome-line "one sentence, booked" \
  --thumb "BOOKED. ONE SENTENCE." --things 3 \
  --title "I Typed One Sentence. The AI Booked the Appointment in My CRM." \
  --open first30.txt --sections episodes/<slug>/voice/segments.json \
  --modeled-on "an earlier thumbnail: face, three words, one result" \
  --sizes phone,tv,desktop --minutes 9
```

| Flag | Meaning |
|---|---|
| `--lane` | `fresh` (a video out inside 48 hours of a drop, a week at the outside) or `packaging` (the default). The older names `launch` and `evergreen` still work |
| `--outcome` | Required. "After this video, the viewer can ___" |
| `--outcome-line` | The short phrase said again at each section turn |
| `--thumb` | Thumbnail text; repeat for an A/B pair. Give only the words that make the promise, not the product tag |
| `--things` | How many things are on each thumbnail, in `--thumb` order (one per thumbnail). Count by eye, strictly |
| `--title` | A title; repeat for A/B. With the same number of titles and thumbnails they are checked in pairs, in order; otherwise each title is checked against all thumbnails |
| `--open` | The first 30 seconds of narration, as text or a file path |
| `--sections` | The narration's `segments.json`, a list of `{name, text}`; names ending `-1`, `-2` are parts of one section |
| `--modeled-on` | The earlier thumbnail that worked, and why |
| `--sizes` | Where each thumbnail was looked at: `phone,tv,desktop` |
| `--minutes` | The film's length in minutes |
| `--jargon` | An extra word to treat as jargon |

What it flags:

- FAIL: an acronym or feature word the viewer may not know, on a thumbnail, in the outcome sentence, or (packaging videos) in a title.
- FAIL: more than four things on a thumbnail.
- WARN: a packaging title or thumbnail framed as a test or review.
- WARN: a title that shares no content word with its own thumbnail.
- WARN: an opening that shares fewer than two content words with the outcome sentence.
- WARN: a section whose first two and last two sentences share fewer than two content words with the outcome line or the outcome sentence.
- WARN: no `--modeled-on`; any of phone, tv, desktop missing from `--sizes`; a fresh-drop film over six minutes.

Run it with `--sections` on the script **before the voice job** (a section that does not tie back can only be fixed with a paid pickup afterward), and again at the release pack.

## Release

Preparation, private upload, scheduled publication and public release are distinct states. Nothing here authorizes an upload, post, email or paid job by itself.

### Build the reviewable package

- The approved 1920 x 1080 MP4 and the matching English SRT.
- The approved thumbnails, titles, description and metadata tags.
- Upload settings, chapters, disclosure decisions and the native end-screen plan.
- A manifest with the final version, duration, file hashes, approval evidence, QA scope and the exact next action.

Export the thumbnail size and format for the current upload surface. Use chapters that match the final encoded cut, not an old narration draft. Prepare pinned-comment text if the narration sends viewers there; do not promise a pinned link without a step to create and verify it.

For a sponsored video, record the approved title, link placement and requested changes in the project record. Do not infer that a new video inherits an old sponsor's approval. Keep the main offer link prominent and the sponsorship disclosure and the platform's paid-promotion setting accurate. Set the altered or synthetic content disclosure accurately for a realistic AI avatar. Never put a link into a caption wording the user did not approve.

### Upload once and save the result

- Confirm the signed-in channel before an upload. Check for an existing draft of this exact video and resume it rather than creating another. Record an attempt before a write, then save the returned video id and watch and Studio links immediately.
- Without public timing authorization, keep the upload Private. Read back the title, first description line, thumbnail, captions and language, audience and disclosure settings. Wait for processing and check platform results.
- A tool timeout is not proof that an upload failed: find the saved draft before retrying. Browser automation may not be able to upload a large file; the user can upload the file themselves in Studio and every step after the upload is the same.
- YouTube Studio steps: the A/B test, the schedule, manual captions (set the video language, upload the final SRT with timing and publish it; automatic captions can misspell product names), the end screen, the tags. Save after every change and reach a field by its element reference rather than scrolling. A side panel can lock a tab mid-edit and lose unsaved work.

### Attach the real end screen

YouTube end screens run in the final 5 to 20 seconds, and each element needs at least 5 seconds. Add the real Subscribe and video elements on the upload, with both set to the last 5 seconds plus a few frames (exactly 5 seconds can be refused as too short). Match the baked guide geometry in normalized canvas coordinates, check the Studio editor preview over both the talking and blurred parts of the ending, then save, reopen and keep proof. Private watch pages may not display native elements; the editor preview is the evidence. Do not re-upload because a private page lacks them.

### Schedule and follow through

With explicit authorization, set the exact calendar date, local time and timezone and record the UTC equivalent. Do not store "tomorrow". Save and reopen the schedule controls and leave the video private until its scheduled release. Pinned comment: about 15 minutes after release, find any existing owner comment first, then pin and verify the badge after refresh. After release, read the test status and visibility back from Studio and record them; change nothing while reading. The paid-promotion box stays as the user set it. YouTube cannot swap a video's file; a correction after upload means a new upload and a new test.

Track authorization, attempt time, returned id and confirmed state for every send, post and comment. Resolve an uncertain write before retrying it.
