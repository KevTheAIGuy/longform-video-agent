"""Create a new episode folder with a fresh copy of the kit. Never renders, spends or overwrites.

  python scripts/new_episode.py <slug> --title "My Video Title" [--fps 24]

Makes episodes/<slug>/ with:
  brief.md         the outcome sentence, the package (thumbnail and titles) and the viewer action: fill this in first
  narration.txt    the script, in sections (see the format note inside)
  STATUS.md        what is done, what was spent, what is next: keep it current
  voice/  presenter/  captures/  logos/  sound/      working folders the pipeline scripts fill
  build/           the HyperFrames project (the kit): src/plan.py, src/desk.json, tools/, assets/
"""
import argparse, json, os, shutil, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _common as C

BRIEF = """# Brief: {title}

## Outcome package (fill in before the outline; docs/method/outcome-packaging.md)
- Lane: packaging video | fresh drop (out inside 48 hours of the release; see docs/method/fresh-drop.md)
- Outcome sentence: After this video, the viewer can ___
  (plain words, no tool name, no acronym: money made, time saved, or a thing created)
- Outcome line (the short phrase said again at each section turn):
- Who it is for:
- Thumbnail idea A (three or four things at most; name the earlier thumbnail of yours that worked, and why):
- Thumbnail idea B:
- Title A (restates thumbnail A):
- Title B (restates thumbnail B):
- First 30 seconds (the proof-first cold open, on this same promise):
- Viewer action (the one thing the viewer should do after watching), and the exact last line that asks for it:

## The real thing
- Product or topic, and what was actually tested (what you did, what happened, what failed):
- Who already covered it, and what they left out:
- Facts that can change by release day (prices, limits, dates): these go on a data card, not in the narration:
- Companies named (each needs its official mark in logos/):

## Sections (each title says what the viewer gets, not the mechanism)
1.
2.
3.
"""

NARRATION = """# cold-open
Replace this with the first lines of the video. Open on the proof: the result, shown, in the first sentence.

# who
One short paragraph that says who you are and why you tested this.

# section-one
Chapter one. Each "# name" line starts a new section. A blank line separates paragraphs.

A line with only three dashes splits a long section into two voice segments, so a later edit re-voices less:

---

The second half of the section goes here.

# close
The verdict, the outcome said once more, then the one viewer action.
"""

STATUS = """# {title}

Slug: {slug}. Created by scripts/new_episode.py. Nothing has been voiced, rendered or published.

## State
- [ ] brief.md filled in, outcome sentence and package agreed
- [ ] narration.txt written and approved
- [ ] package check and scorecard run on the script (before any paid job)
- [ ] voice: quoted, approved, voiced, heard and approved
- [ ] presenter takes: quoted, approved, rendered, checked, cut out
- [ ] screen recordings captured and cut
- [ ] scene plan written, build clean, stills checked
- [ ] test renders, full render, finish, sync check
- [ ] fresh-eyes review, delivery
- [ ] release pack (titles, thumbnails, description): release is the user's call

## Paid jobs (never resubmit a completed one)
| When | What | Provider | Job or video id | Cost | State |
|---|---|---|---|---|---|

## Next action
Fill in brief.md.
"""


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slug"); ap.add_argument("--title", required=True)
    ap.add_argument("--fps", type=int, choices=[24, 25, 30], default=24)
    a = ap.parse_args()
    if not a.slug.replace("-", "").replace("_", "").isalnum():
        ap.error("slug: letters, digits, dashes and underscores only")
    ep = os.path.join(C.EPISODES, a.slug)
    if os.path.exists(ep):
        ap.error(f"{ep} already exists. Choose a new slug; nothing was changed.")
    kit = os.path.join(C.ROOT, "kit")
    if not os.path.exists(os.path.join(kit, "assets", "gsap.min.js")):
        raise SystemExit("kit/assets/gsap.min.js is missing. Run:  python scripts/setup.py")
    for d in ("voice", "presenter/renders", "captures", "logos", "sound"):
        os.makedirs(os.path.join(ep, d))
    build = os.path.join(ep, "build")
    shutil.copytree(kit, build)
    src_sound = os.path.join(C.ROOT, "sound")
    if os.path.isdir(os.path.join(src_sound, "sfx")):
        shutil.copytree(os.path.join(src_sound, "sfx"), os.path.join(ep, "sound", "sfx"))
        if os.path.exists(os.path.join(src_sound, "music.wav")):
            shutil.copy2(os.path.join(src_sound, "music.wav"), os.path.join(ep, "sound", "music.wav"))
    else:
        print("NOTE: sound/ not found at the repo root; run python scripts/make_sounds.py and copy sound/ into the episode")
    desk_p = os.path.join(build, "src", "desk.json")
    desk = json.load(open(desk_p, encoding="utf-8"))
    desk["title"] = a.title; desk["fps"] = a.fps
    desk["paths"].update({"words": "../voice/words.json", "voice": "../voice/narration.mp3", "takes": "../presenter/takes.json",
                          "takes_check": "../presenter/takes-check.json", "renders": "../presenter/renders", "captures": "../captures",
                          "logos": "../logos", "clips3d": "", "music": "../sound/music.wav", "sfx": "../sound/sfx", "out": "out"})
    json.dump(desk, open(desk_p, "w", encoding="utf-8"), indent=1)
    idx = os.path.join(build, "index.html")
    text = open(idx, encoding="utf-8").read().replace("Operator Desk · New episode", a.title.replace("<", "").replace("&", "and"))
    open(idx, "w", encoding="utf-8").write(text.replace('data-fps="24"', f'data-fps="{a.fps}"', 1))
    open(os.path.join(ep, "brief.md"), "w", encoding="utf-8").write(BRIEF.format(title=a.title))
    open(os.path.join(ep, "narration.txt"), "w", encoding="utf-8").write(NARRATION)
    open(os.path.join(ep, "STATUS.md"), "w", encoding="utf-8").write(STATUS.format(title=a.title, slug=a.slug))
    print(json.dumps({"episode": ep, "build": build, "title": a.title, "fps": a.fps, "state": "scaffold only", "provider_calls": 0, "rendered": False}, indent=1))
    print("\nNext: fill in brief.md (the outcome sentence and the package come before the script).")


if __name__ == "__main__":
    main()
