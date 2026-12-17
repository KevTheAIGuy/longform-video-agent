# -*- coding: utf-8 -*-
"""Word check for a long-form YouTube package: outcome first.

The rule and the reasons: docs/method/outcome-packaging.md

It reads the outcome sentence, the thumbnail text, the titles, the first 30 seconds of
narration and (optionally) every section of the narration, and flags what a word
check can see:
  FAIL  an acronym or feature word the viewer may not know, on a thumbnail, in the outcome
        sentence, or (packaging videos) in a title
  WARN  a packaging-video title or thumbnail framed as a test or review
  FAIL  more than four things on a thumbnail (--things, counted by eye: the face, each block
        of words, each picture, logo, badge, tag and icon group; three to four at most)
  WARN  a title that shares no content word with its own thumbnail (the title should
        restate it). With the same number of titles and thumbnails they are checked in
        pairs, in order; otherwise each title is checked against all the thumbnails.
  WARN  an opening that shares fewer than two content words with the outcome sentence
  WARN  a section whose first two and last two sentences share fewer than two content words
        with the outcome line or the outcome sentence (--sections, --outcome-line).
        The rule: every section opens or closes on what that part does for the viewer.
  WARN  no --modeled-on (an earlier thumbnail of yours that worked, and why)
  WARN  any of phone, tv, desktop missing from --sizes (where each thumbnail was looked at)
  WARN  a fresh-drop film over six minutes (--minutes), unless you asked for longer
It cannot tell whether the package is good, true or clickable. A clean run is not approval.

Usage (from the repo root):
  python scripts/package_check.py --lane packaging \
      --outcome "You type one sentence and the appointment is booked in your CRM" \
      --outcome-line "one sentence, booked" \
      --thumb "BOOKED. ONE SENTENCE." --things 3 \
      --title "I Typed One Sentence. Claude Booked the Appointment in My CRM." \
      --open first30.txt --sections voice/segments.json \
      --modeled-on "my last launch thumbnail: face, three words, one result" \
      --sizes phone,tv,desktop
  --title, --thumb and --things repeat (A/B pair; one --things per --thumb, same order).
  Give --thumb only the words that make the promise, not the product tag.
  --lane fresh is a video out inside 48 hours of a drop (a week at the outside); everything
  else is --lane packaging (the default). --open takes text or a path. --jargon adds words.
  --sections takes the narration's segments.json: a list of {name, text}; names that end
  -1, -2 are parts of one section.
Exit code 1 when anything FAILs, 0 otherwise.
"""
import argparse
import json
import os
import re
import sys

JARGON = {
    "mcp", "api", "apis", "sdk", "oauth", "webhook", "webhooks", "llm", "llms", "rag", "json",
    "cli", "endpoint", "endpoints", "repo", "localhost", "saas", "crud", "regex", "yaml", "npm",
    "backend", "frontend", "middleware", "payload", "schema",
}
TEST_FRAMES = [
    r"\btest(ed|ing|s)?\b", r"\breview(ed|s)?\b", r"\bi tried\b", r"\bdoes it work\b",
    r"\bhonest (take|verdict|review)\b", r"\bhands[- ]on\b",
]
STOP = set("""a an and are as at be but by can do does for from get gets got has have here how i in into
is it its just me my now of on one or our so that the their them then there these this to up was
we what when where which who why will with you your yours not no yes all any more most new best
ever really here's it's i'm""".split())
# words of the outcome sentence's frame ("After this video, the viewer can ..."), not of the outcome
FRAME = {"after", "video", "viewer"}


def words(text):
    return re.findall(r"[a-z0-9']+", text.lower())


def stem(w):
    for suf in ("ing", "ed", "es", "s"):
        if len(w) > len(suf) + 3 and w.endswith(suf):
            w = w[: -len(suf)]
            break
    if len(w) > 4 and w.endswith("e"):
        w = w[:-1]
    return w


def content(text):
    return {stem(w) for w in words(text) if w not in STOP and len(w) > 2}


def jargon_in(text, extra):
    bad = JARGON | extra
    return sorted({w for w in words(text) if w in bad})


def sections_of(path):
    """[(section name, [sentences])] from a segments.json; -1, -2 parts are joined."""
    with open(path, encoding="utf-8") as f:
        segs = json.load(f)
    if isinstance(segs, dict):
        segs = segs.get("segments", [])
    groups, order = {}, []
    for sg in segs:
        name = re.sub(r"-\d+$", "", str(sg.get("name") or sg.get("id") or "section"))
        if name not in groups:
            groups[name] = []
            order.append(name)
        groups[name].append(sg.get("text", ""))
    out = []
    for name in order:
        text = " ".join(groups[name]).strip()
        out.append((name, [x for x in re.split(r"(?<=[.?!])\s+", text) if x]))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--lane", "--kind", dest="lane", default="packaging",
                    choices=["fresh", "packaging", "launch", "evergreen"],
                    help="fresh (launch) or packaging (evergreen); the old names still work")
    ap.add_argument("--things", action="append", type=int, default=[],
                    help="how many things are on each thumbnail, in --thumb order")
    ap.add_argument("--outcome", required=True, help='"After this video, the viewer can ___"')
    ap.add_argument("--outcome-line", dest="outcome_line", default="",
                    help="the short phrase said again at each section turn")
    ap.add_argument("--thumb", action="append", default=[], help="thumbnail text (repeat for A/B)")
    ap.add_argument("--title", action="append", default=[], help="title (repeat for A/B)")
    ap.add_argument("--open", dest="opening", default="", help="first 30 seconds of narration, text or file path")
    ap.add_argument("--sections", default="", help="segments.json of the narration: [{name, text}, ...]")
    ap.add_argument("--modeled-on", dest="modeled_on", default="",
                    help="an earlier thumbnail of yours that worked, and why this one borrows from it")
    ap.add_argument("--sizes", default="", help="where each thumbnail was looked at: phone,tv,desktop")
    ap.add_argument("--minutes", type=float, default=0.0, help="the film's length in minutes")
    ap.add_argument("--jargon", action="append", default=[], help="extra word to treat as jargon")
    a = ap.parse_args()
    packaging = a.lane in ("packaging", "evergreen")

    opening = a.opening
    if opening and os.path.isfile(opening):
        with open(opening, encoding="utf-8") as f:
            opening = f.read()
    extra = {j.lower() for j in a.jargon}
    fails, warns = [], []

    j = jargon_in(a.outcome, extra)
    if j:
        fails.append(f"outcome sentence uses {', '.join(j)}: say it the way the viewer would")

    for t in a.thumb:
        j = jargon_in(t, extra)
        if j:
            fails.append(f'thumbnail "{t}" carries {", ".join(j)}')
    for t in a.title:
        j = jargon_in(t, extra)
        if j:
            msg = f'title "{t}" carries {", ".join(j)}'
            (fails if packaging else warns).append(msg)

    for i, n in enumerate(a.things):
        name = f'thumbnail "{a.thumb[i]}"' if i < len(a.thumb) else f"thumbnail {i + 1}"
        if n > 4:
            fails.append(f"{name} has {n} things on it: three or four at most")
    if a.thumb and len(a.things) < len(a.thumb):
        warns.append("no --things count for every thumbnail: the three-to-four limit was not checked")

    if packaging:
        for label, items in (("title", a.title), ("thumbnail", a.thumb)):
            for t in items:
                hit = [m.group(0) for p in TEST_FRAMES for m in [re.search(p, t.lower())] if m]
                if hit:
                    warns.append(f'{label} "{t}" is framed as a test ("{hit[0]}"): lead with what the viewer gets')

    if a.thumb:
        paired = len(a.thumb) == len(a.title)
        all_thumb_words = set().union(*(content(t) for t in a.thumb))
        for i, t in enumerate(a.title):
            against = content(a.thumb[i]) if paired else all_thumb_words
            if not (content(t) & against):
                which = f'its thumbnail "{a.thumb[i]}"' if paired else "a thumbnail"
                warns.append(f'title "{t}" shares no word with {which}: it should restate what the thumbnail showed')
        if not a.modeled_on:
            warns.append("no --modeled-on: name an earlier thumbnail of yours that worked, and why this one borrows from it")
        seen = {x.strip().lower() for x in a.sizes.split(",") if x.strip()}
        missing = [x for x in ("phone", "tv", "desktop") if x not in seen]
        if missing:
            warns.append("thumbnails not looked at on: " + ", ".join(missing))

    if opening:
        shared = content(opening) & content(a.outcome)
        if len(shared) < 2:
            warns.append("the first 30 seconds shares fewer than two words with the outcome sentence: "
                         "does the open deliver the promise?")
    else:
        warns.append("no first-30-seconds text given: the open was not checked")

    if a.sections:
        line = a.outcome_line or a.outcome
        want = (content(a.outcome_line) | content(a.outcome)) - FRAME
        for name, sents in sections_of(a.sections):
            edges = " ".join(sents[:2] + sents[-2:])
            if len(content(edges) & want) < 2:
                warns.append(f'section "{name}" does not open or close on the outcome ("{line}")')
    else:
        warns.append("no --sections given: the outcome was not checked section by section")

    if not packaging and a.minutes > 6:
        warns.append(f"a fresh drop at {a.minutes:g} minutes: the fast path says six at most, unless you asked for longer")

    for m in fails:
        print("FAIL  " + m)
    for m in warns:
        print("WARN  " + m)
    if not fails and not warns:
        print("clean (a word check only; read the package side by side as well)")
    print(f"{len(fails)} fail, {len(warns)} warn, lane={'packaging' if packaging else 'fresh'}")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
