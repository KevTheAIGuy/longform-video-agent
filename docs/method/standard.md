# The look and layout standard

Read this before you plan any shot, write any scene plan or touch the kit's layout code. It is the locked starting look for a 16:9 presenter-led tutorial, product demo or explainer: what the stage looks like, where things sit, and how they move. Every number here is a working default measured at 1920 x 1080. A new episode starts from these and changes them only for a measured reason, written down in the episode's STATUS.md.

The frame is 1920 x 1080 at 24 fps in the kit's defaults. The presenter is the user's own avatar, rendered by HeyGen and cut out locally.

## 1. Picture and identity

- Start with a straight-on, eye-level, simple studio look for direct address. Keep the whole head visible. Do not enlarge the avatar to solve a crop, and do not replace the presenter with a newly invented person.
- Shared proof and diagram stages use a time-matched transparent cutout of the same take. The plain studio room may remain for full-screen direct address. A dedicated UI close-up may clear the presenter completely.
- The corner presenter scales the whole alpha plate. Never crop an arm, hand or gesture to fit a corner. Transparent plate bounds may leave the canvas; visible arms and hands may not.
- Start shared-UI insets at **x1300 / y675 / scale 0.4**. Default to a **hard cut into this settled pose** with no preceding full-size flash and no large-to-small travel. Carry one running take across adjacent scenes when the narration continues.
- A larger cutout (scale 0.8, anchored at the same bottom and right silhouette edges) is allowed in a roomy explanation when it improves the composition. Measure the new alpha bounds and protect the teaching targets. Do not double every inset, and do not enlarge a presenter just to hide an arm crop. The `poseForBounds` helper supplies an anchor, not a substitute for looking at the encoded silhouette.
- Wide direct address is x0 / y0 / scale 1. If a smooth resize is explicitly requested, keep one source clock and use `sine.inOut` for position and scale together. Older 0.52 / 0.35 poses are legacy options only.
- Graphic people symbols and small role portraits use a simple rounded head-and-shoulders shape. Choose the skin tone and hairline to match the audience and the presenter. This applies to illustrative symbols only, never to real screenshots or to the presenter footage.

## 2. Stage, color and space

- Background: warm eggshell **#f6f2e7**, blue dots **#2866bb**, pale stone desk, navy ink **#142747 / #10243b**. Use warm white on dark panels. Keep strong contrast across the whole film.
- Supporting accents: amber #FFD684, mint #AAF6C9, coral #FFABA7, violet #D7B5FF. Do not color everything in similar shades of blue.
- Instructional outlines and prompt highlights are **yellow #ffe14f**, with navy text on yellow.
- The dot lattice ripples. Animate the existing dots, not separate rings, stars or a second ripple layer. An outward water-drop crest gently raises, enlarges and brightens the dots, with a smaller echo. Keep it subtle but visibly moving after encoding, continuously on the shared stage. Drive its phase from the episode clock so it stays continuous across scene cuts and partial renders. The kit uses a 3.8 s drop interval and 430 px/s propagation. Copy it; do not redesign it. Keep texture and wash quiet enough for reading.
- Give the main graphic or screen most of the useful space. Frames:
  - Default graphic frame: 1744 x 981 at x24 / y8. Raised: 1728 x 972 at x16 / y-12. Compact: 1680 x 945 at x12 / y-18.
  - Solo screen-proof frame (no presenter beside it): 1808 x 891 at x56 / y93.
  - Beside the corner presenter the main box is **1500 x 860 at x40 / y92**, with the step chips in the column at **x1560**.
  - Fit to the actual proof and source aspect, with equal margins and gutters. Do not shrink teaching content to preserve empty space.
- All principal moving graphics have visible borders and soft directional drop shadows that travel with them. Use the same light direction for the cutout's natural shadow. Keep small labels and connectors crisp.
- Use one clean sans-serif for teaching text (the kit ships Outfit). Retain native UI colors in screenshots. Check the final frame at phone width, including the target inside a screenshot, rather than trusting font size alone.

## 3. Motion and depth

- Use motion to teach causes, handoffs and results. Floating graphics may sit at slight angles in 3D space, behind a shoulder or arm, or in front of the lower torso. Alternate depth on purpose while keeping the face and teaching text clear. Every graphic has an entrance, a visible change and a readable result, and a quieter layer keeps moving during the hold. Avoid empty static diagrams, decorative chaos and repetitive bouncing.
- For a branching workflow, reveal each node on its step, draw directional connections, send the first signal through the fork, and light each destination when the signal reaches it. Continue streams of luminous packets afterward. Node appearance, incoming signal and activation must agree in the encoded video.
- Keep source time continuous. Cut to an already-small inset by default and keep its pose between adjacent demos. Inspect the last four frames of a take as well as its entrance: a presenter vanishing one frame before the next shot is also a defect. Plan enough take post-roll to cover the scene cut.
- Use full-screen realistic or animated B-roll where it clarifies a spoken idea, then return to the same thought. Use real software, documents, scrolling, highlights, comparisons and embedded videos when those are the proof. Fixed full-screen UI geometry helps a non-technical viewer follow. Small floating windows may have restrained drift or tilt.
- Plan a meaningful visual event at least about every 3 seconds while the presenter speaks: a real action or result, a relevant highlight, a step reveal, a cut, a useful camera change or an expressive presenter beat. Ongoing teaching motion counts. A background ripple alone does not. Do not use a repeating global word strip or random motion to fill the interval.

## 4. Punch-ins in full-avatar scenes

A hard cut to a tighter crop and a hard cut back. It adds no avatar job because it reuses the same wide take.

- **Where:** scenes where the avatar fills the frame (wide direct address). Never the corner inset.
- **How much:** scale **1.4**. About **30%** of all full-avatar time in the episode is cropped in; 25% to 35% passes.
- **The cut:** hard cut in, hard cut back. No zoom frames in either direction. A slow back-off is used only when the user asks for one.
- **When:** each cut sits on a whole frame in the silence before a sentence or a paused clause, never inside a word. Pick lines where a tighter shot makes sense: the turn in a thought, the stake, a question, a personal aside. Every full-avatar scene opens full size.
- **How long:** a whole sentence or clause, 2.5 to 12 seconds. A crop may run to the end of its scene.
- **Stay full size** on lines where the presenter points or gestures wide, and where a plate, card or lower title shares the frame and the crop would push it into the presenter's face or off screen. Never punch in while the name title or a fly-out card is up.
- **Framing:** the whole head stays in frame at the tighter size. Scale from a point centered on the face that keeps the top of the head about 56 px below the frame edge (`OperatorDeskStage.punchOrigin`). Measure that point on every new take.
- **Tooling:** the build writes `punch-plan.json` and runs `tools/punch_windows.py` to get `punch.json`; read the lines it picked and name better ones on the scene (`punch=[...]`, `keep_full=[...]` in `src/plan.py`) where a crop would not make sense, and re-run the tool with `--check` before each render. See `components.md`.

## 5. The box beside the corner presenter

- The box area is **1500 x 860 at x40 / y92** (`OperatorDeskStage.proofArea`). Real screens fit inside it with the usual 13 px proof inset. Dark teaching cards and diagrams beside the corner presenter use the same area.
- Step chips sit in the column at x1560, above the presenter, with the current step in yellow. The shot label sits above the box's top-left corner.
- The corner presenter stays at the 0.4 pose and may overlap the box's bottom-right corner (about 130 px). The presenter must never cover a control, a value or a highlighted line. When a shot's action is in that corner, re-crop or move the shot.
- **Where the presenter stands:** centered under the column to the right of the box (x 1540 to 1920, center 1730), never closer than 14 px to the frame edge at the presenter's widest gesture in the takes used there. The engine works this out from the takes (`POSE.corner_x`); do not place the presenter by hand. The presenter's hand or elbow may pass over the box border. It never covers a control, a value, a highlighted line or the section tracker.
- A thin strip of screen (wider than 4:1) never floats alone in the box. It sits inside a labelled card with its line in large type underneath.
- A card never shows only its title for more than about two seconds. Add a one-step statement line.
- **Motion in the box** (built in `OperatorDeskElements.proofShots`; never switch it off to save render time):
  - Each screen settles in on its cut: 0.3 s, rising 18 px, from 96.8% to full size.
  - While up it pushes slowly toward the action, about 3% over the shot.
  - The label slides in from the left for each new shot, with an underline that wipes across.
  - A progress rail runs under the box for the length of the scene, one tick per step.
  - Yellow focus outlines and arrows mark the exact target and ride inside the moving box.

## 6. Titles, callouts and interface teaching

- Opening headlines sit near the lower edge and clear of the presenter's head. Later chapter titles appear briefly (about two seconds when useful) and clear. No persistent upper-left chapter title. No corner "AI presenter" label and no redundant on-screen paid-partnership badge. Spoken relationship wording and platform flags are handled separately in the release pack.
- Every instruction to click, select, type, paste or drag gets matching visual evidence on the spoken phrase. Use a real action recording when available, retimed to the voice (see `tutorial-timing.md`). Otherwise use the real screenshot with a clear editorial cursor or click cue. A reliable paste plus the exact full prompt card is better than an invented typing effect.
- Measure targets from the exact displayed source state and native dimensions. Outline the whole target without clipping text or icons, including labels such as Log in or Generate. Arrows stop at the edge, with their words beside the detail. A product logo must stay readable inside its circle. End or track a cue before a scroll, crop, page change or dialog moves its target. Source badges must not hide navigation, controls or the prompt; remove them when unnecessary.
- Real media and the guide layer share one contain-fit viewport, inset and transforms. The kit's CSS deliberately outranks the generic SVG width and height rule. Check the native and encoded result: correct source coordinates alone do not prevent a guide-height bug.
- **Sponsor or partner introduction (optional):** a left-to-right preview of real upcoming screens or recordings behind the cutout, roughly 2.5 bordered screens across the frame, with real video playback and depth. The face stays clear. Put the official product logo in a sibling front layer below the face so it does not disappear behind the torso's stacking context. The starting plate at 1080p is about 984 px wide at x468 / y824 with a 180 px-high logo; fit and inspect each new brand rather than copying the size. Keep the whole plate inside the frame. Show the real site URL and an understandable starting page before the tutorial. Bring each source image in on its spoken introduction with the same smooth entrance as later images. For comparisons tied to hand gestures, place each image on the indicated side and never show an unrelated image early.

## 7. Draw it, do not print the narration

- The picture is icons, diagrams and small stories with labels of one to four words. A full sentence is on screen only when the viewer must read it: an offer sentence, a price card, a rule, a prompt.
- Three kinds of picture share the film: the corner presenter beside a graphic or real screen, the full avatar, and full-frame cutaways with no presenter (a full-frame graphic or an optional 3D clip rendered elsewhere).
- A real screen that is empty (empty inbox, empty list) is shown for a second at most, then replaced by a drawn graphic of what it does. Never run a paid action in the user's account just to fill a screen without their go.
- No shot opens on an empty frame.

## 8. The opening

The first seconds decide the video.

- Frame 0 already shows something. Check frame 0 of a real render; a fade-in can leave an empty first frame that stills do not show (use `instant` on the first scene).
- The key number or claim hits full frame on the first spoken word.
- The presenter's face, full size, within two seconds.
- The goal and the stakes are spoken and shown inside the first ten seconds. Re-order the presenter's own lines to get there before writing new ones.
- A fast run of what is coming (cuts under a second from later clips, one label each), then the risk, then the proof on the real screen.
- About seven picture changes in the first twenty seconds. The corner presenter beside a small screenshot is not an opening.
- The last line of the film calls back the opening graphic.

## 9. The presenter's name on screen

When the presenter introduces themselves, the name appears as a 3D title centered just above the desk (`title3d` on a wide scene). Use the presenter's name as they say it, for example "Sam, The Garden Coach". Extruded letters flip up in turn: white faces, a navy outline behind them, gold depth, a soft shadow, a slow sway and a yellow bar under them. About four seconds. No punch-in while it is up. It must be readable against the presenter's clothing and gone before the next card needs the space.

## 10. The section tracker

Every corner-presenter scene from the first section on carries the tracker at left 1560, top 100, width 344, in the open column above the presenter.

- A title appears as its section starts and stays.
- The current section is a filled navy row with a yellow number. Earlier sections sit at half strength. Later sections are absent (never list a section that has not been reached).
- A last row carries the closing call to action.
- Titles name what the viewer gets, not the mechanism (see `outcome-packaging.md`).
- Nothing of the tracker sits over the presenter or the box.

## 11. The chapter board

One board per film. Every chapter card is out of focus; the next comes forward and a bar of light leaves it sharp, the same move every time. Finished chapters keep a check.

## 12. Fly-out cards beside the full avatar

A small card flies out from behind the presenter's shoulder to the presenter's left or right, depending on what the presenter is saying, about one every scene or two. The take's cutout is drawn again on top, clipped to the card, so the presenter's hands pass in front of it. No punch-in while one is up. A card leaves before any punch-in starts.

## 13. Official logos and real marks

- Every product or company the presenter names gets its official logo as it is said. List the companies when the script is written, not after the first review.
- Wherever a company's name is written on screen (in a graphic, a label or a card), its real mark sits with it: in the line, beside the name, or as the card's mark. Never put a stand-in icon (a generic spark, a robot) beside a product name.
- The file comes from the company's own site, brand page or its own installed app, with the source written down beside it. Use it complete and unaltered: as supplied, in its own colors, no recolor, outline, shadow, stretch or crop. Put it on a plain tile with clear space; on a dark card keep its own color, or set it on a light disc where it would be hard to see.
- A mark is never the largest thing on screen.
- Follow each company's brand terms. Some logo packs (social networks in particular) are released only after you accept terms. Accepting terms, and any download, is the user's decision: ask first. Some brand pages say broadcast-type uses need permission; say so when you use the mark.
- A name with no known mark is a deliberate choice written in STATUS.md, not a gap.

## 14. The ending

- The close is the **full-size avatar with no punch-in**. Never a shrunken presenter in the middle.
- The Subscribe guide, the next-video guide and the link card are the top layer. They pop in place (they do not fly out from behind the presenter) and nothing of the presenter passes over them.
- After the presenter's last word a blurred copy of the same footage fades in over about 0.4 s and the film holds about 6 seconds. The guides are up at least 5 seconds in total, plus a few frames, because YouTube end-screen elements need a full 5 seconds. Keep the final graphic state on the last encoded frame and the stopped player endpoint; omit exit tweens that remove the closing targets.
- The closing take is made with about 8 quiet seconds after the last word (hands resting, a small still smile), so the hold is real footage. Never freeze the avatar or generate an extra closing take to force a hold length.
- The link card says where the link is and what it gives, never the address.
- Baked guides are placement guides, not clickable elements. The real native end-screen elements are attached later in YouTube Studio (see `outcome-packaging.md`, release section).

## 15. Tool tours and offers

- Before scripting a tour of a tool, ask which parts of it the presenter really uses. Show those, not a menu walk.
- An offer available through the presenter's link is stated in the script, on the cost card and on the end card, after reading the link's own page. Never repeat a public trial length if the link gives a different one.
- Every plan on the company's pricing page is shown by the name on that page. Prices stay on the data card, not in the voice.

## 16. Graphic-scene defaults

### 16.1 Print less: only the big ideas go on screen as words

- Words on screen are for the big idea of a section, a number, a name, or a line the viewer must read (a prompt, a price, a rule). A line that repeats the sentence being said is cut or turned into a picture.
- A label of one or two words is a label, not a repeat.
- A new film has room for about **two repeated lines a minute**. That is a builder's starting point, not a measured law. `tools/plan_checks.py` counts lines that repeat the narration (three or more words in a row) on every build, and the build stops above `echo_lines_per_minute` in `src/desk.json`. Fix the plan, never the limit.
- The picture still changes about every three seconds. A change is a picture or a motion, not a new line of words.
- The name title, the link card and the end-screen guides are not counted.

### 16.2 Real marks beside the names

See section 13. The build lists names it finds on screen without a mark.

### 16.3 A face during graphic stretches: the talking-head circle

- On every unbroken stretch of full-frame graphics (cine scenes, 3D clips, chapter boards) a small circle in the bottom-right corner shows the presenter's face talking. It is cut from the same take as the voice, so the mouth matches. It is the normal take, not the cutout.
- **200 px across, centered at x 1776, y 936**, with a thin light ring. It pops in when the stretch starts and is gone on the cut out of it.
- It is not on full-avatar scenes or beside a recording, where the presenter is already on screen.
- Every full-frame layout keeps that corner clear: **nothing below y 810 to the right of x 1630**. Captions end before it; cards and rows stop short of it. Lay out every full-frame scene this way from the start, not after the circle goes on.
- Configure with `PIP = {"crop": [left, top, side], "size": 360}` in the plan, measured on a frame of the episode's own takes.

### 16.4 Type that can be read, numerals that are solid

- No text sits in or under a dark gradient or band. Draw a title in front of the band.
- Big numerals are solid fills in the accent color, with a soft glow if anything. Never an outline with an empty middle.

### 16.5 A highlight box sits on the thing it marks

- Measure a box on the picture that is on screen. When a still or clip is swapped, measure every box on it again. Boxes on text snap to the line (see the screen recording method); a box on a table row or a dialog is set by hand and checked in a still.

### 16.6 Cine scenes for full-frame cutaways

- A full-frame cutaway is a cine scene: a dark glass world with a floor grid, light and a slow camera, one idea per scene, built from the plan. The eggshell stage stays for the presenter and for the box beside the presenter.
- A recording swings in on its cut, dims around the highlighted line and leans toward it. A shot can push in hard on a single control.
- An optional 3D clip takes the same navy wash and corner label so it sits in the same world.
- A slow push-in moves anything far from the middle of the frame. Where a row of things must stay centered, the camera follows the push.
- The stock chapter board and the name title are unchanged.

## 17. Voice, story and sound (summary)

The full procedure is in `production.md`. The look-relevant rules:

- One pitch-preserving speed-up pass on the narration, default 1.12x, applied once. Fit picture, avatar and captions to the resulting audio. Never slow or stretch narration to reach a length. Add real useful material and demonstrated features, not filler.
- Carry an audible, speech-friendly music bed through the whole video and the ending. Match audible, restrained effects to meaningful entrances, clicks, highlight draws, transitions and results, and move each cue with its visual event. Do not repeat an effect for decorative motion. Check the encoded mix: about -16 LUFS integrated and true peak below -1.5 dBTP are working targets, not platform requirements.
- Use HyperFrames for the edit, with two local render workers by default. Remotion is not used.
- Deliver a checked full-length MP4 per edit batch. Render only changed sections and reuse passed sections when that preserves the result. Test representative native frames before committing to a long render.
