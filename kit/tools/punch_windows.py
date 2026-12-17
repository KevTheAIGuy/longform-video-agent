"""Plan the punch-ins for the full-avatar scenes of an Operator Desk long-form. Local files only.

The rule: in full-avatar mode the presenter is full size about 70% of the time and cropped in about
40% the other 30%. The crop is a hard cut in and a hard cut back, never in the middle of a word, timed so it makes sense.

This tool reads the approved narration's word timings and a small plan of the full-avatar scenes, then writes punch.json:
the [in, out] windows for each scene, every cut on a whole frame in the silence before a sentence or a paused clause.

  python tools/punch_windows.py words.json punch-plan.json -o punch.json      plan (automatic unless the plan names lines)
  python tools/punch_windows.py words.json punch-plan.json --check punch.json  re-check an existing punch.json

words.json: a list of {"text", "start", "end"}, or an object with that list under "words" (Scribe output works).
punch-plan.json:
  {"fps": 24, "offset": 1.6,                      offset = seconds between narration time and episode time (the intro)
   "scenes": [{"id": "hook", "start": 1.6, "end": 22.5,          episode seconds of a full-avatar scene
               "keep_full": ["my link is down below"],          lines where the presenter points or a plate shares the frame
               "punch": [{"from": "and i didnt write", "to": "so in this video"}]}]}   optional: name the lines yourself
A scene with no "punch" list is planned automatically. "to" may be left out to hold the crop to the scene's end.
Exit code 1 means a rule failed: a cut inside a word, a cut off the frame grid, or a share outside 25% to 35%.
"""
import argparse
import json
import re
import sys

TURNS = {"but", "so", "and", "now", "then", "because", "heres", "thats", "thing", "look", "see", "except", "instead", "which", "or"}
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())


def load_words(path, offset):
    data = json.load(open(path, encoding="utf-8"))
    rows = data["words"] if isinstance(data, dict) else data
    words = []
    for r in rows:
        text = r.get("text", r.get("word", ""))
        if r.get("type", "word") != "word" or not norm(text):
            continue
        words.append({"text": text.strip(), "start": float(r["start"]) + offset, "end": float(r["end"]) + offset})
    if not words:
        raise SystemExit("No words with timings in " + path)
    return words


class Planner:
    def __init__(self, words, fps):
        self.words, self.fps = words, fps
        self.tok = [norm(w["text"]) for w in words]
        # a thought starts after end punctuation, after a pause of 0.45 s, or after a comma, colon or dash with a real pause
        gap = lambda i: words[i]["start"] - words[i - 1]["end"]
        self.sentence = {0} | {i for i in range(1, len(words)) if re.search(r"[.?!][\"')\]]*$", words[i - 1]["text"]) or gap(i) >= .45}
        self.starts = sorted(self.sentence | {i for i in range(1, len(words)) if re.search(r"[,;:—-]$", words[i - 1]["text"]) and gap(i) >= .15})

    def q(self, t):
        return round(round(t * self.fps) / self.fps, 6)

    def inside_word(self, t):
        return any(w["start"] + .005 < t < w["end"] - .005 for w in self.words)

    def on_grid(self, t):
        return abs(t * self.fps - round(t * self.fps)) < 1e-3

    def cut_before(self, i):
        """Frame time in the silence just before word i, or None when no whole frame fits in that silence."""
        if i <= 0 or i >= len(self.words):
            return None
        a, b = self.words[i - 1]["end"], self.words[i]["start"]
        for t in sorted({self.q((a + b) / 2), self.q(a + 1 / (2 * self.fps)), self.q(b - 1 / (2 * self.fps))}, key=lambda t: abs(t - (a + b) / 2)):
            if a - .005 <= t <= b + .005 and not self.inside_word(t):
                return t
        return None

    def find(self, phrase, scene):
        """Index of the phrase's first word. Phrases are looked up inside their own scene, so a repeated line is fine."""
        p = [norm(x) for x in phrase.split() if norm(x)]
        hits = [i for i in range(len(self.tok) - len(p) + 1)
                if self.tok[i: i + len(p)] == p and scene["start"] - .05 <= self.words[i]["start"] < scene["end"]]
        if len(hits) != 1:
            raise SystemExit(f'"{phrase}" matches {len(hits)} places in scene {scene["id"]}; use a phrase that appears once there')
        return hits[0]

    def sentences(self, scene):
        """Thoughts (sentences and paused clauses) that begin inside the scene: (first word index, last word index)."""
        idx = [i for i in self.starts if scene["start"] - .05 <= self.words[i]["start"] < scene["end"]]
        out = []
        for n, i in enumerate(idx):
            j = (idx[n + 1] if n + 1 < len(idx) else next((k for k in range(i, len(self.words)) if self.words[k]["start"] >= scene["end"]), len(self.words))) - 1
            out.append((i, j))
        return out

    def line(self, i, j):
        return " ".join(w["text"] for w in self.words[i: min(j, i + 7) + 1]) + (" ..." if j - i > 7 else "")

    def explicit(self, scene):
        wins = []
        for p in scene["punch"]:
            i = self.find(p["from"], scene)
            a = self.cut_before(i)
            if a is None:
                raise SystemExit(f'No silence before "{p["from"]}" to cut on; pick the start of another sentence')
            if p.get("to"):
                k = self.find(p["to"], scene)
                b = self.cut_before(k)
                if b is None:
                    raise SystemExit(f'No silence before "{p["to"]}" to cut on; pick the start of another sentence')
            else:
                k, b = None, self.q(scene["end"])
            wins.append({"in": a, "out": b, "line": self.line(i, (k - 1) if k else len(self.words) - 1), "chosen": "named in the plan"})
        return wins

    def candidates(self, scene, min_hold, max_hold):
        sents = self.sentences(scene)
        keep = set()
        for phrase in scene.get("keep_full", []):
            k = self.find(phrase, scene)
            keep |= {n for n, (i, j) in enumerate(sents) if i <= k <= j or i <= k + len(phrase.split()) - 1 <= j}
        cands = []
        for n in range(1, len(sents)):                      # the scene opens full size: its first sentence is never punched
            a = self.cut_before(sents[n][0])
            if a is None:
                continue
            for m in range(n, min(n + 3, len(sents))):
                if any(x in keep for x in range(n, m + 1)):
                    break
                b = self.q(scene["end"]) if m == len(sents) - 1 else self.cut_before(sents[m + 1][0])
                if b is None or not (min_hold <= b - a <= max_hold):
                    continue
                first = norm(self.words[sents[n][0]]["text"])
                score = ((2 if first in TURNS else 0) + (.5 if sents[n][0] in self.sentence else 0)
                         + (1 if "?" in self.words[sents[m][1]]["text"] else 0) - .15 * (m - n))
                cands.append({"scene": scene["id"], "n": n, "m": m, "in": a, "out": b, "score": score, "line": self.line(sents[n][0], sents[m][1])})
        return cands


def plan(args):
    cfg = json.load(open(args.plan, encoding="utf-8"))
    fps = int(cfg.get("fps", 24))
    pl = Planner(load_words(args.words, float(cfg.get("offset", 0))), fps)
    scenes = cfg.get("scenes", [])
    if not scenes:
        raise SystemExit("punch-plan.json lists no full-avatar scenes yet")
    wide = sum(s["end"] - s["start"] for s in scenes)
    chosen = {s["id"]: [] for s in scenes}
    used = 0.0
    pool = []
    for s in scenes:
        if s.get("punch"):
            chosen[s["id"]] = pl.explicit(s)
            used += sum(w["out"] - w["in"] for w in chosen[s["id"]])
        else:
            pool += pl.candidates(s, args.min_hold, args.max_hold)
    target = args.share * wide
    # best lines first (a turn in the thought, a question), then earlier in the video; keep one full sentence between windows
    for c in sorted(pool, key=lambda c: (-c["score"], c["in"])):
        if used >= target - .5:
            break
        if used + (c["out"] - c["in"]) > args.share_max * wide:
            continue
        if any(not (c["m"] + 1 < o["n"] or o["m"] + 1 < c["n"]) for o in chosen[c["scene"]] if "n" in o):
            continue
        c["chosen"] = "automatic"
        chosen[c["scene"]].append(c)
        used += c["out"] - c["in"]
    result = {"schema": 1, "rule": "hard cut in, hard cut back; cuts in the silence before a sentence; about 30% of full-avatar time",
              "scale": args.scale, "fps": fps, "scenes": {}}
    for s in scenes:
        wins = sorted(chosen[s["id"]], key=lambda w: w["in"])
        result["scenes"][s["id"]] = {"start": s["start"], "end": s["end"],
                                     "windows": [[round(w["in"] - s["start"], 6), round(w["out"] - s["start"], 6)] for w in wins],
                                     "absolute": [[w["in"], w["out"]] for w in wins],
                                     "lines": [w["line"] for w in wins], "chosen": [w["chosen"] for w in wins]}
    return finish(result, pl, args)


def finish(result, pl, args):
    failures = []
    wide = punched = 0.0
    for sid, s in result["scenes"].items():
        wide += s["end"] - s["start"]
        last = s["start"]
        for a, b in s["absolute"]:
            punched += b - a
            if not (b > a and a >= last - 1e-6 and b <= s["end"] + 1e-6):
                failures.append(f"{sid}: window {a} to {b} is out of order or outside its scene")
            for t in (a, b):
                if pl.inside_word(t):
                    failures.append(f"{sid}: cut at {t} lands inside a word")
                if not pl.on_grid(t):
                    failures.append(f"{sid}: cut at {t} is not on a whole frame")
            if a - s["start"] < 1e-6:
                failures.append(f"{sid}: the scene must open full size, not on a punch-in")
            last = b
    share = punched / wide if wide else 0
    result.update(full_avatar_seconds=round(wide, 3), punched_seconds=round(punched, 3), share=round(share, 4))
    if not (args.share_min <= share <= args.share_max):
        failures.append(f"punched share is {share:.0%}; the rule is about 30% (accepted range {args.share_min:.0%} to {args.share_max:.0%}). "
                        "Name lines under \"punch\" in the plan, or remove a \"keep_full\" line that is not needed")
    result["failures"] = failures
    result["ok"] = not failures
    for sid, s in result["scenes"].items():
        got = sum(b - a for a, b in s["absolute"])
        print(f"{sid}: {got:.1f}s of {s['end'] - s['start']:.1f}s punched in")
        for (a, b), line in zip(s["absolute"], s.get("lines", [""] * len(s["absolute"]))):
            print(f"   {a:8.3f} -> {b:8.3f}   {line}")
    print(f"overall: {share:.0%} of full-avatar time ({punched:.1f}s of {wide:.1f}s)")
    for f in failures:
        print("FAIL:", f)
    return result


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("words")
    ap.add_argument("plan")
    ap.add_argument("-o", "--out")
    ap.add_argument("--check", help="re-check this existing punch.json instead of planning")
    ap.add_argument("--scale", type=float, default=1.4)
    ap.add_argument("--share", type=float, default=.30)
    ap.add_argument("--share-min", type=float, default=.25)
    ap.add_argument("--share-max", type=float, default=.35)
    ap.add_argument("--min-hold", type=float, default=2.5, help="shortest punch-in, seconds")
    ap.add_argument("--max-hold", type=float, default=12.0, help="longest punch-in, seconds")
    args = ap.parse_args()
    if args.check:
        cfg = json.load(open(args.plan, encoding="utf-8"))
        result = json.load(open(args.check, encoding="utf-8"))
        result = finish(result, Planner(load_words(args.words, float(cfg.get("offset", 0))), int(result.get("fps", cfg.get("fps", 24)))), args)
    else:
        result = plan(args)
        if args.out:
            json.dump(result, open(args.out, "w", encoding="utf-8"), indent=1)
            print("wrote", args.out)
    sys.exit(0 if result["ok"] else 1)


if __name__ == "__main__":
    main()
