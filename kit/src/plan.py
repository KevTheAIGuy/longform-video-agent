# The scene plan. tools/desk_build.py runs this file between its two halves, so every helper below is already in scope:
#   A("phrase", after)   start of a spoken phrase on the narration clock      C("phrase", after)   a cut in the silence before it
#   scene(id, kind, start, end, take, ...)   shots(scene, [...])   board(n, start, end)   clip3d(id, name, start, labels)
#   pops(scene, [...])   img(key, capture_file, crop)   asset(path, name)   after_seg(segment_id)   DURATION   SPEECH_END   CH
# Never type a time as a number. Look it up from the spoken words, so a re-voiced line moves its pictures with it.
#
# THE WORKED EXAMPLE is the repo's examples/demo/src/plan.py (with its desk.json beside it): a short film that uses every scene kind.
# Read it, and docs/method/components.md, before writing this plan. The order below is the default.
# Helpers from tools/plan_lib.py are also in scope: vid(key), still(key), fit(key, rect), cine(id, start, end, label, card), snd(t, name).
#
# Fill src/desk.json first (paths, chapters). This template stops the build until the plan is written.

raise SystemExit("src/plan.py is still the template: write the scene plan (see the worked example named at the top of this file)")

# ---------- this episode's real screens, data and logos ----------
# img("dashboard", "01-dashboard.png", (0, 8, 1568, 196))            # a real capture, optionally cropped to what matters
# facts = J(SRC, "facts.json")                                       # prices, limits, dates: one data file, confirmed on release day
# LOGO = asset(os.path.join(PATH("logos"), "product-logo.svg"), "logo-product.svg")   # official, from the company's own source, unaltered

# ---------- v6: marks, the talking-head circle, words on screen ----------
# LOGOS = {"claude": asset(os.path.join(PATH("logos"), "claude-spark-official.svg"), "logo-claude.svg"), "product": LOGO}
#     Every company named, by a short key. "{claude}Claude" in any line draws the real mark beside the name; a card takes "logo": "claude".
#     Never a stand-in icon beside a product name. Use the company's own file, unaltered, under its brand terms.
# PIP = {"crop": [705, 14, 500], "size": 360}
#     The presenter's face on a frame of the takes: [left, top, side] of the square, measured for this episode's takes. The build then shows a small
#     circle of the presenter talking, bottom right, on every stretch of full-frame graphics (cine scenes, 3D clips, chapter boards) and nowhere else.
#     Keep that corner clear in every full-frame graphic: nothing below y 810 to the right of x 1630.
# Words on screen: print the big idea of a section, draw the rest. The build counts the lines that repeat what the presenter is saying and stops
#     above "echo_lines_per_minute" in src/desk.json (tools/plan_checks.py). Numerals are solid fills, never outlines. No text sits in a
#     dark gradient or band: put it in front.
# A full-frame cine scene (builders in assets/desk-cine-a.js and desk-cine-b.js; add your own to window.CINE in src/graphics-extra.js):
#     scene("S10b", "fullvis", a, b, None, label="The key", card=localize({"type": "cKey", "kicker": "...", "name": "An *API key*", ...}, a))
# The corner presenter's place beside the box is set by the engine (centered under the right-hand column). POSE overrides it.

# ---------- 1. the opening: about seven picture changes in the first twenty seconds ----------
# t1 = C("So I'm <name>")
# tW = C("<the second sentence>")
# s = scene("S00", "fullvis", 0.0, tW, None, label="The number", instant=True,          # instant: the film's first frame shows it
#           card=localize({"type": "zero", "tag": "<where this number is from>", "per": "a month", "at": A("Zero"), "perAt": A("a month")}, 0.0))
# s["card"]["at"] = round(A("Zero"), 3)                                                  # the hit lands on the first word
# s = scene("S01a", "wide", tW, tG, "T01", nopunch=True)                                 # the presenter's face inside two seconds
# s = scene("S01r", "fullvis", tG, tT, None, label="The goal", card=localize({"type": "race", ...}, tG))   # goal and stakes inside ten seconds
# s = scene("S01t", "teaser", tT, tF, None, head="Every step, on screen", cuts=[{"clip": "<3D clip>", "offset": 1.0, "at": 0.0, "until": 0.9, "label": "..."}])
# s = scene("S01f", "fullvis", tF, tN, None, label="The risk", card=localize({"type": "fall", "notAt": A("<the risk phrase>", tF)}, tF))
# s = scene("S01", "proof", tA, t1, "T01"); shots(s, [(tA, "The proof", ("dashboard", [([42, 106, 375, 132], A("<phrase>"), tB - 0.1, "right")]))])

# ---------- 2. the introduction: full avatar, the presenter's name as the 3D title, a fly-out card ----------
# s = scene("S02", "wide", t1, t2, "T01")
# kv = A("<name>", t1)
# s["title3d"] = {"text": "<Your Name>", "y": 690, "at": round(kv - 0.12 - s["start"], 3), "until": round(kv + 4.0 - s["start"], 3)}
# pops(s, [(A("<phrase>", t1) - 0.1, A("<later phrase>", t1) + 0.5, "L", {"type": "versus", "head": "...", "a": {...}, "b": {...}})])

# ---------- 3. each section: chapter board, then corner presenter with graphics (the section tracker comes by itself) ----------
# c1 = C("<first words after 'Chapter one. ...'>")
# board(1, e01, c1)
# s = scene("S04", "proof", c1, after_seg("<voice segment id>"), "T02")
# shots(s, [(c1, "Label", {"type": "<a graphic from assets/desk-graphics-*.js or src/graphics-extra.js>", "kicker": "...", ...}),
#           (C("<phrase>", c1), "A real screen", ("dashboard", [])),
#           (C("<phrase>", c1), "Full frame", {"type": "...", "full": True})])              # "full": True makes it a full-frame cutaway
# A company named in the narration gets its official logo as it is said: {"type": "channels", "mode": "in" or "out", "hub": {...}, "items": [{"img": LOGO, "t": "Name", "at": A("Name")}]}

# ---------- 4. the close: callback to the opening, full-size avatar, guides on top, blur after the last word ----------
# t9, t10 = C("<the callback line>"), C("<the comment question>")
# s = scene("S17z", "fullvis", t9, t10, None, label="Where it starts", card=localize({"type": "zero", ...}, t9))
# s = scene("S18", "wide", t10, DURATION, "<closing take with an 8 second quiet tail>", nopunch=True,
#           blur={"at": round(SPEECH_END + 0.05 - snap(t10), 3), "fade": 0.42})
# sub = A("Make sure you subscribe", t10)
# pops(s, [(A("<question>", t10) - 0.2, sub - 0.35, "L", {"type": "ask", "lines": ["...", "..."], "chip": "Tell me in the comments", "chipAt": A("comments", t10)}),
#          (sub - 0.1, DURATION, "L", {"type": "subscribe", "t": "Subscribe", "rect": [64, 452, 300, 372], "bare": True, "hold": True, "front": True}),
#          (sub - 0.1, DURATION, "R", {"type": "nextvideo", "t": "Next: ...", "rect": [1368, 520, 524, 350], "bare": True, "hold": True, "front": True}),
#          (A("<link line>", sub) - 0.2, DURATION, "R", {"type": "logo", "src": LOGO, "t": "<what the link gives> · link in the description", "rect": [1392, 236, 480, 200], "hold": True, "front": True})])
