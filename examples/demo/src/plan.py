# The demo film's scene plan: the worked example for kit/src/plan.py. tools/desk_build.py runs this file between its two halves,
# so the engine's helpers are in scope (A, C, scene, shots, board, pops, img, DURATION, SPEECH_END ...), and so are the ones in
# tools/plan_lib.py (cine, vid, still, fit, snd, handoff).
#
# Read it beside ../narration.txt. Every time below is looked up from a spoken phrase:
#   A("phrase")  the moment the phrase starts          C("phrase")  a cut on a whole frame in the silence before it
# so when a line is re-voiced, its pictures move with it. Nothing here is a typed number of seconds.
#
# Takes (python scripts/takes.py demo plan prints them): one per narration section.
#   T01 cold-open   T02 who   T03 clock   T04 proof   T05 checks   T06 close (with the long quiet tail)
# A scene that shows the presenter names its take, and must sit inside that take's time on the clock. Cutting in the silence
# between two sections (C("first words of the next section")) lands where the two takes overlap.

# ---------- this film's screens ----------
img("notes", "01-notes-app.png")                      # a still capture from captures/; an optional third argument crops it
PIP = {"crop": [705, 20, 500], "size": 360}            # the presenter's face on a take frame [left, top, side]: the talking-head circle
# LOGOS = {"acme": asset(os.path.join(PATH("logos"), "acme-official.svg"), "logo-acme.svg")}
#     Every company you name gets its own official mark, unaltered, from the company's press or brand page. The demo names none.

# ---------- 1. the opening: the claim is on screen inside the first second, the presenter's face inside five ----------
t1 = C("One script went in")
s = cine("S00", 0.0, t1, "The claim", {"type": "cTitle", "kicker": "Demo film", "t": "Built from|a *text* *file.*", "size": 190, "at": A("This whole video")},
         sounds=[(A("This whole video") + 0.25, "hit", .09)])
s["card"]["at"] = -0.75          # the one typed number: the film's very first frame already shows the whole title (it is also the preview frame)

t2 = C("I am the placeholder")
s = scene("S01", "wide", t1, t2, "T01", nopunch=True)
pops(s, [(t1 + 0.15, t2, "L",
          {"type": "note", "head": "What went in", "icon": "text", "t": "One script,", "t2": "one folder", "sub": "Nothing filmed · nothing dragged", "subAt": A("this came out")})])

# ---------- 2. the introduction: full presenter, the name as the 3D title ----------
b1 = C("Chapter one")
# In full-presenter scenes the engine crops in on about a third of the time (hard cuts, never inside a word). It picks the lines
# itself; punch=[{"from": "phrase"}] names them instead. A fly-out card or the name title always keeps the full frame.
s = scene("S02", "wide", t2, b1, "T02", punch=[{"from": "speaking in your own voice"}])
kv = A("placeholder presenter")
s["title3d"] = {"text": "Your Name Here", "y": 690, "at": round(kv - 0.12 - s["start"], 3), "until": round(A("speaking in your own") - 0.3 - s["start"], 3)}

# ---------- 3. chapter one: the board, then the corner presenter beside graphics (the section tracker comes by itself) ----------
c1 = C("Every picture on screen")
board(1, b1, c1)
b2 = C("Chapter two")
s = scene("S04", "proof", c1, b2, "T03")
shots(s, [
    (c1, "Tied to the words", {"type": "tied", "kicker": "How the edit is timed",          # this film's own graphic: src/graphics-extra.js
                               "words": [{"t": "“No camera”", "icon": "play", "at": A("tied to")},
                                         {"t": "“three steps”", "icon": "list", "at": A("spoken phrase")},
                                         {"t": "“your move”", "icon": "flag", "at": A("Change a line")}],
                               "note": {"t": "Edit the script, and the pictures follow", "at": A("its pictures move")}}),
    (C("Here are the three steps"), "Three steps",                                           # "full": True makes a full-frame cutaway
     {"type": "cChanges", "full": True, "kicker": "How it works", "head": {"t": "Three *steps*", "at": A("three steps")},
      "items": [{"icon": "pen", "t": "Script", "sub": "plain text, in sections", "at": A("First, you write")},
                {"icon": "chat", "t": "Voice", "sub": "your own, cloned", "at": A("Second, a voice")},
                {"icon": "play", "t": "Edit", "sub": "built from code", "at": A("Third, the edit")}]}),
])

# ---------- 4. chapter two: a real screen with a highlight, then a recording playing in the same box ----------
c2 = C("This is a screen capture")
board(2, b2, c2)
tV = C("A recording plays")
tK = C("Before any render")
s = scene("S06", "proof", c2, tK, "T04")
shots(s, [
    # a still with one highlight: (rectangle on the image, from, until, which side the pointer comes from). fit() snaps the
    # rough rectangle to the text it covers, so the border never cuts through a neighboring line.
    (c2, "A real screen", ("notes", [(fit("notes", [392, 404, 640, 46]), A("A highlight lands"), tV - 0.15, "right")])),
    (tV, "One take", (vid("a-typing"), [])),                                                 # captures/clips/a-typing.mp4 plays in the box
])

# ---------- 5. a full-frame cine scene: the big idea of the section, drawn, with its own sounds ----------
t9 = C("So here is your move")
r1, r2, r3 = A("Look at every frame"), A("Listen to every line"), A("read the title")
cine("S07", tK, t9, "Three checks",
     {"type": "cRules", "kicker": "Before you render", "head": {"t": "Three *checks*", "at": A("Before any render"), "stagger": 0.2},
      "items": [{"icon": "eye", "t": "Every frame", "at": r1}, {"icon": "mega", "t": "Every line", "at": r2},
                {"icon": "target", "t": "Title + thumbnail", "at": r3}]},
     sounds=[(r1, "hit", .09), (r2, "hit", .09), (r3, "hit", .09)])

# ---------- 6. the close: full presenter, the question, then the end-screen guides over a blurred hold ----------
s = scene("S08", "wide", t9, DURATION, "T06", nopunch=True, blur={"at": round(SPEECH_END + 0.05 - snap(t9), 3), "fade": 0.42})
sub = A("And subscribe")
pops(s, [(A("What will you make") - 0.2, sub - 0.35, "L",
          {"type": "ask", "lines": ["What's your", "first video?"], "chip": "Tell me in the comments", "chipAt": A("comments")}),
         (sub - 0.1, DURATION, "L", {"type": "subscribe", "t": "Subscribe", "rect": [64, 452, 300, 372], "bare": True, "hold": True, "front": True}),
         (sub - 0.1, DURATION, "R", {"type": "nextvideo", "t": "Watch next", "rect": [1368, 520, 524, 350], "bare": True, "hold": True, "front": True})])
