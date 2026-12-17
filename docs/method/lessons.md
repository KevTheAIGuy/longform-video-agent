# Lessons: what went wrong on the way, and the rule each produced

Read this before the shot plan of a new episode. Each line is a mistake that was made on a real production, the rule it produced, and how to check it. The rules are already written into `standard.md`, `production.md` and `quality.md`; this is the short list of why.

## Presenter and layout

| What went wrong | Rule | Check |
|---|---|---|
| A 9:16 crop cut an arm off the corner presenter | Scale the whole alpha silhouette at the chosen size; never crop a cutout | The widest gesture frame and every silhouette edge, not just the face |
| The presenter was enlarged just to repair a crop | Do not enlarge the avatar to hide a crop | Measured silhouette bounds |
| A full-size flash appeared before the small inset | Hard cut straight to the settled small pose; carry one running take across adjacent scenes | No wide frame before the small pose |
| The presenter vanished one frame before the next shot | Plan enough take post-roll to cover the scene cut | The last four frames of each take |
| Small diagrams and empty space around the proof | The box beside the corner presenter is 1500 x 860 at x40 / y92; fill the useful frame | Equal margins; nothing important under the presenter's corner |
| A thin strip of screen floated alone; a card showed only its title for 12 seconds | A strip goes inside a labelled card with its line in large type; give such cards a statement line | Stills of every card before rendering |
| The corner presenter stood too far left beside a recording | Center the presenter under the right-hand column, same size, 14 px inside the frame at the presenter's widest gesture; the engine places the presenter | Centered across several recordings and gestures; nothing clipped |
| A logo behind the torso disappeared | Put the logo in a sibling front layer above the presenter | The whole logo visible at peak punch |

## Motion, punch-ins and cuts

| What went wrong | Rule | Check |
|---|---|---|
| Constant small in-and-out crops, or a slow zoom that looked like shake | Hard-cut 40% punch-ins (scale 1.4) for about 30% of full-avatar time, in the silence before a sentence, held for a whole thought | `punch_windows.py --check`; five frames around each cut |
| A punch-in cut landed one frame late (a time rounded to six decimals sat just after its frame) | `punchIn` snaps each cut to its frame and fires just before it | The planned frame number itself on the encode |
| A third of the scene's cut frames showed a mixed picture (old take behind the new layout, an empty box) | Run `tools/finish_cuts.py` after every native render, with every scene and shot start | Look at the cut frames; the automatic classifier over-reports once the settle motion is on |
| Highlight boxes measured wrong; one outside its shot crashed the page | Assert at build time that every focus rectangle is inside its shot's native size; re-measure from the displayed frame | The build fails early instead of the render |
| Text and cursor moved but the product did not (a frozen recording) | A moving editorial cursor proves nothing; inspect consecutive raw source frames and recapture missing motion | `tutorial-timing.md` |
| Random bobbing and a repeating bottom word strip were used to satisfy "something every 3 seconds" | A cue is a real action, highlight, reveal, cut or presenter beat. Never a blanket text strip | The 3-second audit against the speech |
| A slow push-in slid the third of three screens off center | Where a row must stay centered, the camera follows the push | Centered at both the start and the end of the scene |

## Words, logos and type

| What went wrong | Rule | Check |
|---|---|---|
| Cards basically repeated what the presenter said | Draw it, do not print the narration. Labels of one to four words; a full sentence only when the viewer must read it | Read each shot aloud against its picture |
| A caption per narrated line: 88 of 294 on-screen lines repeated the narration (about ten a minute) | Decide what is printed before anything is drawn; one line or number per section. Start at about two repeated lines a minute. The build counts and stops above the limit; fix the plan, not the limit | `plan-checks.json` under the limit |
| "A new thing on screen every 3 seconds" was read as "a new line of type every 3 seconds" | A change is a picture or a motion, not a new line of words | The picture changes about every 3 seconds without new text |
| A generic spark beside one product name and a robot beside another | Wherever a company's name is written, its real mark sits with it; never a stand-in icon | The build's list of names without a mark |
| Marks were needed but a download needs approval | Use the mark inside the company's own installed app as supplied and write down where it came from; ask before any download | A source note beside the files |
| A brand's logo pack saved nothing from an automated click | Logo packs behind a terms box are released only after the user accepts the terms; ask first. Once the box is ticked the link carries the file's address | Both packs saved with their source |
| A title sat under a dark band and faded to black | Draw text in front of any band or gradient | Readable in the still |
| Outlined numerals looked wrong | Big numerals are solid fills | No stroke-only numeral in the stills |
| A highlight box sat 48 px low after its still was replaced | Measure a box on the picture that is on screen, and again when the picture changes | Box on its target in the stills and on the encode |

## The opening and the ending

| What went wrong | Rule | Check |
|---|---|---|
| The opening was a corner presenter beside a small screenshot | Frame 0 shows content; the key number on the first word; face within two seconds; goal and stakes within ten; about seven picture changes in 20 seconds | Frame 0 and the first 20 seconds on the encode |
| The goal and stakes arrived at 0:18 | Re-order the presenter's own lines to bring them inside ten seconds before writing new ones | The goal on screen inside ten seconds |
| The film's first frame was an empty backdrop (a fade-in), seen only in a real test render | `instant` on the first scene; check frame 0 in a test render | Frame 0 of the encode |
| Three shots opened near-empty and passed stills taken at 30% and 99% | Take stills of each shot's first second as well | No shot opens empty |
| The presenter's arm passed over the Subscribe and next-video guides | The guides and link card are `front` cards on top; nothing of the presenter passes over them | Every frame of the ending |
| The close was a shrunken presenter in the middle | The close is the full-size avatar with no punch-in | The last 10 seconds |
| A 4.5-second hold left the YouTube end-screen elements starting before the artwork | Hold the guide artwork at least 5 seconds plus a few frames | Guides up at least 5 seconds; last frame still shows them |
| Padding the ending with a frozen avatar | Make the closing take with about 8 quiet seconds after the last word so the hold is real footage | Hands resting, small still smile |
| A tool tour showed a section of the tool the presenter does not use; the trial length quoted was the public one | Ask which parts of a tool the presenter uses before scripting a tour; read the link's own page for the offer | The page says what the script says |
| The presenter's name was not on screen when the presenter said their name | A 3D name title just above the desk, about four seconds, no punch-in under it | Readable over clothing |

## Voice and takes

| What went wrong | Rule | Check |
|---|---|---|
| A longer section renumbered the voice segments, which would have re-voiced unchanged text | Name segments by hand; keep-marked segments must match their saved text | Characters sent equal the changed text only |
| Fixed times in the plan broke when the narration changed length | Every time is a phrase lookup, including 3D clip starts | The build resolves every phrase |
| A slice of a take would have made the presenter jump mid-tour | Re-make the whole take; hide an unavoidable change of take behind a full-frame graphic | No visible pose jump at a seam |
| The script was voiced before the real run, then re-voiced twice | Try the real thing before writing the script (especially for a fresh drop) | The script describes what actually happened |
| Paid steps were fired straight after a review that changed words | Show old and new wording with cost and wait; then voice for the user to hear; then the takes | A go at each step |
| A closing line clashed with the verdict ("this one is my default" then "I'm using the other one") | Check the verdict against the close before any take is rendered; a new closing line is a paid pickup | Read the last minute |
| A cheaper engine was used first, then the better one | Plan and quote the better engine from the start | One engine per take |
| The voice clock was slowed, or the tempo pass applied twice | One pitch-preserving 1.12x pass, once; never slow the voice to reach a length | Audio receipt shows exactly one pass |
| The talking-head circle's clips ran one frame ahead of the voice | Pin the first frame: `fps=24:start_time=0` | Best match at offset 0 against the take at several frames per clip |

## Rendering and checks

| What went wrong | Rule | Check |
|---|---|---|
| A test window with under half a second of a clip was stopped by the coverage gate | About 3 seconds of each clip in every test window; leave the gate on | The window renders |
| A generic SVG sizing rule moved all callouts; found only after a long render | Preflight real native frames with the final CSS before the long render | Targets enclosed in the encoded frame |
| Native seeks suppressed `onUpdate` callbacks, so drawings did not evaluate | Drive ripple and diagram drawing from a GSAP-tweened property setter | The encoded output moves |
| JS-only video froze despite moving previews | Declare video and audio statically in HTML | Moving encoded media |
| The contact-sheet reviewer saw only stills | Say in the delivery what nobody judged (usually motion and sound) | Stated in the delivery message |
| A long render chunk's frames did not fit the drive | `chunk_gap` in `src/desk.json`; print the chunk plan before the render | Chunk plan printed |
| 3D rendering and HyperFrames rendering fought for the processor | Never run both at once | One render running |
| WAV peaks were fine but the encoded AAC clipped | Measure true peak on the encoded file | Loudness near -16 LUFS, true peak under -1.5 dBTP |
| Slow proxy review setups and source-only previews took longer than rendering | A full checked MP4 per batch; render changed windows and reuse verified sections | A usable full video each round |
| Captions and cards ran under the new talking-head circle in twelve scenes | Lay out every full-frame scene with the bottom-right corner empty from the start | Stills of that corner early and late |
| A page used a rejected treatment (a global repeating text strip) | Targeted explanation and emphasis only | The 3-second activity audit |

## Packaging and release

| What went wrong | Rule | Check |
|---|---|---|
| A thumbnail carried ten or more things (check tiles, badges, logos, text) | Three or four things at most, counted strictly, looked at on phone, TV and desktop | `package_check.py --things` |
| A title written for search on a topic already covered, outside the fresh-drop window | Outside the first week, package the outcome; the title restates the thumbnail | Title against its own thumbnail |
| The film opened on an outcome that neither the thumbnail nor the title promised | The package promises what the first 30 seconds deliver | `package_check.py --open` |
| After the open, the stake turned to the presenter ("to see if I can ...") and the chapters were named for the mechanism ("Test 1") | The stake is the viewer's; chapter titles name what the viewer gets | Chapter list read aloud |
| Four of nine sections never said the outcome, found only after the voice was paid for | Run `--sections` on the script before the voice job | Scorecard row 8 before any paid job |
| A thumbnail was "modeled on" a draft that had no numbers | Pull up the earlier thumbnail that actually worked, with its numbers | Scorecard row 5 |
| A fresh drop shipped on day 4 | Check at the start whether the window is reachable; state the ship-by in every status line | The clock line in `STATUS.md` |
| A correction after upload needed a new upload (YouTube cannot swap a file) | Facts that can change go on a data card, confirmed from the company's own page before upload | No card says "to confirm" |
| A running A/B test was opened to look at it | Never open a running test; use "View test report" | Test still running |
| Low views were blamed on the video | Read click-through first; low views with low click-through is the package | Click-through recorded before any other change |
