# Operator Desk episode (build project)

This folder is one episode's HyperFrames project, copied from the kit by `scripts/new_episode.py`. The method is in the repo's
`docs/method/` folder and the `longform-video` skill. Read `docs/method/first-build.md` and `docs/method/components.md` before
writing the scene plan, and this episode's `../STATUS.md` before doing anything.

- The scene plan is `src/plan.py`, built by `python tools/desk_build.py` from `src/desk.json`. Every time in the plan comes from a
  spoken phrase (`A("phrase")`, `C("phrase")`), never a typed number. The worked example is the repo's `examples/demo/src/plan.py`.
- `index.html` in a fresh project is setup scaffolding. `tools/desk_build.py` replaces it on its first run. The scaffold must never
  appear in a delivery.
- Applied on every build without being asked: punch-ins in full-avatar scenes (about 30% of full-avatar time, a 40% tighter crop,
  hard cuts, never inside a word), the 1500x860 main box at x40/y92 beside the corner presenter with motion in it, drawn graphics
  instead of printed narration, the opening that starts on frame 0, the section tracker, real marks beside company names (`LOGOS`),
  the talking-head circle on full-frame graphic stretches (`PIP`, keep the bottom right corner clear: nothing below y 810 to the
  right of x 1630), and the ending with its guides on top and a blurred hold.
- Check in this order: `python tools/stills.py <name>` (every shot, its first second, frame 0), `python tools/preflight.py` for what
  stills cannot prove (about 3 seconds per clip in each window), `python tools/render_chunks.py`, `python tools/finish_film.py`,
  `python tools/sync_check.py`. Deliver the finished file, never the native render.
- New media needs new phrase times and measured geometry. Fill `cue-ledger.json` and `timing-checklist.json` from real evidence;
  an empty field is not a pass.
- Nothing here spends money or publishes. Paid voice and avatar jobs go through the repo's `scripts/` and need the user's go first.
