# Kit components reference

Read this when you are writing `src/plan.py` or `src/desk.json`, adding a graphic, or debugging a scene. It lists every element in the starter kit (`kit/`, copied to `episodes/<slug>/build/`): its API or file, what it needs, and the notes that came with each version. The kit is neutral code. It carries no provider calls, no fake account screenshots and no automatic sound generation. The worked example plan is `examples/demo/src/plan.py`.

## Element table

| Element | API / file | Use and input |
|---|---|---|
| Shared stage and cutout pose | `OperatorDeskStage` in `assets/locked-stage.js` | The exact eggshell and blue-dot ripple; wide, small 0.4 and legacy poses; default hard cut; measured bottom and right anchoring |
| Four-step full-panel flow | `OperatorDeskElements.fourStepFlow` | Four title and detail items with local activation times; 740 x 270 nodes in a 1700 x 688 two-row field; packet streams and receiver activation |
| Branch or custom graph | `OperatorDeskElements.signalGraph` | Unique nodes with native rectangles, title and detail, reveal and activation times; directed edge paths with departure and arrival matching receiver time. Use for many destinations or a measured custom diagram |
| Measured emphasis | `OperatorDeskElements.focus` | A real proof element, actual native dimensions, full target rectangles, cue start and end, optional arrow side. Source and SVG share one viewport; no global text strip |
| Actual preview screens | `OperatorDeskElements.previewRail` | Local real images or already-declared timed video nodes, optional posters for repeated videos, a sibling front layer and an official logo. 720 x 460 cards show about 2.5 screens and move left to right |
| YouTube placement guides | `OperatorDeskElements.endScreen` | Prepared Subscribe and video bounds and copy over the moving close. Geometry is a starting reference; check the new face and the real Studio editor before native placement |
| Punch-in for full-avatar scenes | `OperatorDeskStage.punchIn`, `punchOrigin`, `punchPose`; `tools/punch_windows.py` | A hard cut to a 1.4 crop and back. Windows come from `punch.json`, which the tool writes from the narration's word timings and `punch-plan.json`. Give `punchIn` the scene's wide-take wrapper (class `operator-desk-punch`, inside `#studio`), the scene's windows and the scene start as `offset` |
| Cut-frame cleanup | `tools/finish_cuts.py` | After the native render: replaces the frame on each scene or shot cut with the frame after it, copies audio, then checks every cut. `--check` only reports which cut frames look mixed |
| Larger box beside the corner presenter | `OperatorDeskStage.proofArea`, `chipColumnX`; `OperatorDeskElements.proofShots` | One call per scene: shots (a declared video node or an image src, native size, local start and end, label, optional focus cues or a card builder) and steps (text and local time). Fits each screen in 1500 x 860 at x40 / y92, with the settle, slow push, sliding label, progress rail and step chips built in |
| Card beside the corner presenter | `OperatorDeskElements.besideCard` | A dark teaching card in the same 1500 x 860 area, for a statement or a `signalGraph` sized to fit (about 1380 x 610 inside the padding) |
| Scene plan and build engine | `src/plan.py`, `src/desk.json`, `tools/desk_build.py` | The plan names scenes and shots with times looked up from spoken phrases (`A`, `C`). The engine writes `index.html`, `data.js`, `timeline.json`, `punch.json`, the sound mix and the captions. `--no-media` for a quick re-check; `--window A B` for a test render |
| Scene assembler | `assets/desk-scenes.js`, `assets/desk-scenes.css` | Builds every scene from the plan's data: `proof` (corner presenter and box, with the section tracker), `wide` (full avatar, fly-out cards, name title, blurred end hold), `board` (chapter board), `fullvis` (a full-frame graphic), `clip3d`, `teaser` (a fast run of clips) |
| Section tracker | `track` on proof scenes, set by the engine from `desk.json` `chapters` and `tracker_last` | The list above the corner presenter: appears with a section, stays, dims when passed |
| Opening graphics | `assets/desk-graphics-o.js`: `zero`, `race`, `fall` | The number that hits on the first word, the goal counter along a rising line, the number falling back. Use `instant: True` on the first scene so frame 0 shows content |
| 3D name title | `title3d` on a wide scene | Extruded letters flipping up in turn just above the desk: `text`, `y`, `at`, `until` |
| Fly-out cards and end guides | `pops(scene, [...])`, `assets/desk-flyouts.js` | Cards from behind the presenter (cutout redrawn on top). `front: True` puts a card on top of the presenter and pops it in place: the Subscribe guide, the next-video guide, the link card |
| Blurred end hold | `blur={"at": ..., "fade": ...}` on the closing wide scene | The engine makes a blurred copy of the take's tail and fades it in after the presenter's last word; it uses real footage when the take has a quiet tail |
| Official logos and hubs | `asset(path, name)`, graphic `channels` in `assets/desk-graphics-b.js` | Logos on plain white tiles flowing into one hub (`mode: "in"`) or out of one (`"out"`), each popping on its spoken word |
| Data-driven fact card | graphic `cost`, a data file read in the plan | Plans, prices and the offer line come from one JSON file, so a release-day change re-renders the card with no new take |
| Drawing kit and graphics library | `assets/desk-draw.js` (`window.EPK`), `assets/desk-graphics-a.js` and `-b.js` (`window.EPV`), `src/graphics-extra.js` | Helpers, about 45 icons, tokens and the chapter board; about 35 worked graphics. Each builder returns `draw(u)`, a function of shot-local seconds. New ideas go in `src/graphics-extra.js` |
| Stills without rendering | `tools/stills.py`, `tools/stills.js` | A contact sheet of every shot in seconds, including each shot's first second and frame 0 |
| Test renders, chunked render, finish and sync | `tools/preflight.py`, `tools/render_chunks.py`, `tools/finish_film.py`, `tools/sync_check.py` | Short real renders of chosen windows; the film in chunks cut on chapter boards; cut cleanup with frame, decode and loudness checks and contact sheets; picture sync against the takes |
| Cine scenes | `assets/desk-cine-kit.js` (`window.CK`), `assets/desk-cine-a.js` and `desk-cine-b.js` (`window.CINE`, 22 scene types), `assets/desk-cine.css` | Full-frame cutaways in a dark glass world with a camera (see v6 notes) |
| Logo cards | `assets/desk-logo-cards.js` | Cards that carry a company mark |
| Words-on-screen check | `tools/plan_checks.py` | Counts on-screen lines that repeat the narration and the names without a mark; run by `desk_build.py` |

**About the worked graphics.** Most of the builders in `desk-graphics-a.js`, `-b.js`, `-o.js` and the `desk-cine-*.js` files were drawn for one published video series, and some carry that series' own words and numbers in the code (for example `zero` counts down from a fixed dollar figure, and `ghl` and `cGHL` are about one product). Read those as worked examples of how a picture is drawn and timed: copy the closest one into the episode's `src/graphics-extra.js`, rename it and change it. The builders that take all of their content from the plan, and so work for any video as they are: graphics `lists`, `rules`, `channels`, `cost`; full-frame scenes `cTitle`, `cRules`, `cChanges`, `cBadge`; fly-outs `note`, `ask`, `subscribe`, `nextvideo`, `logo`; the chapter board; and the name title. `examples/demo/src/plan.py` uses most of these, and `examples/demo/src/graphics-extra.js` shows a builder written for one film.

Load `assets/operator-desk-elements.css` and `.js` after the GSAP and stage code. Bind the returned elements to the same paused timeline registered in `window.__timelines`. `start` and `duration` describe the local rendered window; `elapsed` and `fullDuration` preserve an original scene's phase in a partial render.

For every real shot, fill `cue-ledger.json` with phrase times, media and source offsets, native bounds, controls, audio events and privacy treatment. Example timings in the setup canvas demonstrate code only. Replace the setup title and content before a delivery. The setup diagram is illustrative scaffolding, never product proof.

## Graphs

For a graph, nodes have `id`, `rect: [x, y, width, height]`, `title`, `detail` and `at` (local activation seconds). An optional `reveal` precedes `at`. Edges have `from` and `to` and a connected SVG path; optional `depart` and `arrive` must preserve first-arrival and activation agreement. `fourStepFlow` creates the two-row geometry, but production item times come from the approved narration, not the setup's evenly spaced defaults.

Small custom nodes automatically use compact title and detail typography; set `compact: true` to request it explicitly. Continuing packets loop without an idle gap after their first arrival. Inspect the encoded labels and routes at the intended viewing size.

## Preview videos and the rail

Preview videos must already exist in the HTML as finite `class=clip` sources with real source offsets. Reparent that same node; never create JS-only moving footage. A repeated video slot needs a real poster. Put the rail behind the presenter and its official logo in a direct-child front layer above the presenter; otherwise the logo can stay trapped behind the torso despite a large local z-index.

Use `poseForBounds` with measured full-alpha bounds to compute a bottom and right position at the desired scale. Verify all gesture frames and important target masks afterward. The source plate can exceed the canvas if its visible silhouette does not.

## Punch-in notes

`punch_windows.py` reads word timings (a list of text, start and end, or Scribe output) and `punch-plan.json` (fps, the intro offset between narration time and episode time, and each full-avatar scene's `id`, `start` and `end`). With no lines named it plans automatically: it prefers lines that begin a turn in the thought, keeps one full-size thought between crops and stops near 30%. Name lines yourself with `"punch": [{"from": "...", "to": "..."}]`; leave `"to"` out to hold the crop to the scene's end. `"keep_full"` lists phrases on lines that must stay full size. Phrases are matched inside their own scene. Exit code 1 means a rule failed. `--check punch.json` re-validates an existing plan against the narration and belongs before every render.

A composition cannot read a JSON file at render time. The build puts `punch.json`'s contents into the episode's data script (the file that sets the episode's data object on `window`); pass each scene's `windows` from there.

`punchIn` sets the crop as a pose on an element whose transform origin is 0 0, so it works on a per-scene wrapper or on the single presenter element. Cuts must be on whole frames; it throws otherwise. It snaps each cut to its frame and fires a hair before it: a time rounded to six decimals can sit just after its frame and show the cut one frame late. Firing early also lets the next scene's own pose win when a window runs to the scene's end.

The engine writes `punch-plan.json` from the wide scenes on every build (do not edit that file by hand: it is overwritten) and drops any punch-in that overlaps a fly-out card or the name title. To name the lines yourself, say so on the scene in `src/plan.py`: `scene("S02", "wide", a, b, "T02", punch=[{"from": "phrase", "to": "phrase"}], keep_full=["phrase"])`; `to` may be left out to hold the crop to the scene's end. The build prints the share it reached; outside 25% to 35% it prints a FAIL line and still builds, so read it. Mark the closing scene `nopunch=True`.

## proofShots notes

`proofShots` shot times are local to the scene; focus cue times are local to their shot. A video shot must already be declared in the HTML as a finite `class=clip` source, as with the preview rail. A card shot passes `card: box => draw`, where the optional `draw` receives the shot-local time. Pass `motion`, `area` or `chipX` only for a measured exception, and record why in `cue-ledger.json`. The scaffold page shows the larger box with two illustrative cards after the four-step flow; both are scaffolding and must be replaced before a delivery.

## Plan and engine notes (scene plan, graphics, fly-outs)

`tools/desk_build.py` is the build engine with its paths in `src/desk.json` and its scene plan in `src/plan.py`; the plan runs between the engine's two halves with the engine's names in scope.

Everything visible is a function of timeline time. A graphic builder draws once and returns `draw(u)`; it must set every property it animates on every call, because stills and partial renders reach a frame in any order.

A shot's graphic is `{"type": name, ...}`. A key named `at` or ending in `At` holding a narration time is converted to shot-local seconds by the engine. `"full": True` turns a shot inside a proof scene into a full-frame cutaway of its own.

A fly-out card comes from behind the presenter because the same take's cutout is drawn again above the card and clipped to the card's box. Where a card sits behind the presenter's arm, that patch comes from the half-resolution cutout and is slightly softer. A `front` card is never covered and is not clipped.

Some graphics in the library carry example words of their own ("MONTH", "clients signed", "20 clients?"). Read a builder before reusing it and move such words into the plan.

## v6 notes: cine scenes, marks, the talking-head circle

- **Cine scenes.** A full-frame scene whose card type is in `window.CINE` is a cine scene: `scene(id, "fullvis", a, b, None, label=..., card=localize({"type": "cKey", ...}, a))`. A builder gets `(ctx, card)` and returns `draw(u)`. Positions are frame pixels inside a camera rig. Add a builder for a new idea to `window.CINE` in `src/graphics-extra.js`; read one from set A first. Some builders carry a word or a prop of their own (the example key says "NOT-A-REAL-KEY"): read a builder before reusing it.
- **Marks.** `LOGOS = {"claude": asset(...), ...}` in the plan. `{claude}` inside any cine line, fly-out line or recording label draws the mark there. `CK.LOGO(parent, name, size)` places one. The `ask` and `note` fly-out cards take a mark; a 3D clip label takes `"logo"`.
- **The talking-head circle.** `PIP = {"crop": [left, top, side], "size": 360}` in the plan. The engine finds each unbroken stretch of `fullvis`, `clip3d` and `board` scenes, cuts one clip per stretch from the takes on the narration clock into `media/pip-NN.mp4` (remade only when its stretch changes) and puts it on track 9. `assets/desk-scenes.js` draws it in the front layer. The filter pins the first frame with `fps=24:start_time=0`; without that the picture runs one frame early.
- **A recording in the box.** A shot whose image has `"video"` plays that clip in the box, checked for length. A cue takes `"pad"` so its box edge sits in the gap beside the text. A shot takes `"zoom": {"k": times, "ox": x, "oy": y}` to push in on one control.
- **The corner presenter.** The engine sets `POSE = {"corner_x": ...}` from the takes used beside the box. A plan sets `POSE` only to override it.
- **`src/desk.json` keys** added in v6: `chapter_art` (the icon on each chapter card), `chunk_gap` (shortest render chunk, in seconds) and `echo_lines_per_minute` (the words-on-screen limit; `null` reports without stopping). Earlier keys: paths, the section titles (`chapters`) and the tracker's last row (`tracker_last`).
- **Optional 3D clips.** A 3D clip rendered elsewhere is dropped in as a `clip3d` scene and takes the same navy wash and corner label. Use two or three at most, never where real UI footage shows the thing. A 3D render takes a long time and must not share the processor with a HyperFrames render.
