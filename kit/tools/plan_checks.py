"""Two checks on a scene plan. Local only: reads the plan's scenes and the narration's word timings, changes nothing.

1. Words on screen that repeat the narration. The rule: not every word the presenter says belongs on screen, only the big
   ideas and the lines the viewer must read.
   A line counts as a repeat when three or more of its words in a row are spoken, in the same order, while its scene is up
   (one second of slack either side). Labels of one or two words never count. The build stops when the film has more repeats per
   minute than src/desk.json allows: "echo_lines_per_minute" (2 by default; a starting point; tune it to taste). Keep the lines that carry the big idea of a section and turn the rest into a picture, a number, or a short label that is
   not the sentence being spoken. Set "echo_lines_per_minute" to null to report without stopping.

2. Names without their mark. Wherever a company's name is written on screen, its real mark sits with it.
   Every on-screen line that names a company in the plan's LOGOS and
   carries no mark is listed: put the mark in the line ("{claude}Claude") or give the card a "logo". This one only reports.

  python tools/plan_checks.py [project folder]      check a built project (reads data.js and src/desk.json)
tools/desk_build.py runs both on every full build and writes plan-checks.json beside data.js."""
import json, os, re, sys

# keys whose values are never drawn as words
SKIP = {"id", "kind", "type", "icon", "sources", "source", "src", "take", "video", "node", "side", "logo", "anchor", "state", "clip",
        "cls", "badge", "marks", "titles", "img", "key", "mode", "ease", "color", "font"}
MARKED = ("logo", "badge", "img")                 # a card carrying one of these shows a mark beside its words
EXEMPT_CARDS = {"logo", "subscribe", "nextvideo"}  # the link card and the end-screen guides say what they must (the presenter's name title is exempt too)
MIN_RUN = 3


def words_of(text):
    text = re.sub(r"\{[a-z]+\}", " ", text).replace("*", "").replace("|", " ")
    return re.findall(r"[a-z0-9']+", text.lower().replace("’", "'"))


def lines_of(scene):
    """every drawn line of a scene: (key, text, in a card that carries a mark)"""
    out = []

    def walk(o, key, marked):
        if isinstance(o, dict):
            if key == "title3d" or o.get("type") in EXEMPT_CARDS:
                return
            m = marked or any(o.get(k) for k in MARKED)
            for k, v in o.items():
                if k not in SKIP:
                    walk(v, k, m)
        elif isinstance(o, list):
            for v in o:
                walk(v, key, marked)
        elif isinstance(o, str) and o.strip() and not o.startswith("media/"):
            out.append((key, o, marked))
    walk({k: v for k, v in scene.items() if k not in ("track",)}, None, False)
    return out


def longest_run(line, spoken):
    """longest run of the line's words that is spoken in the same order: (length, start in line)"""
    best = (0, 0)
    for i in range(len(line)):
        for j in range(len(spoken)):
            n = 0
            while i + n < len(line) and j + n < len(spoken) and line[i + n] == spoken[j + n]:
                n += 1
            if n > best[0]:
                best = (n, i)
    return best


def echo(scenes, words, duration):
    hits, total = [], 0
    for sc in scenes:
        spoken = [w2 for w in words if w["s"] >= sc["start"] - 1.0 and w["e"] <= sc["end"] + 1.0 for w2 in words_of(w["w"])]
        seen = set()
        for key, text, _ in lines_of(sc):
            line = words_of(text)
            if (key, text) in seen or not line:
                continue
            seen.add((key, text)); total += 1
            n, i = longest_run(line, spoken)
            if n >= MIN_RUN:
                hits.append({"scene": sc["id"], "at": round(sc["start"], 1), "field": key, "line": text, "spoken": " ".join(line[i:i + n]), "words": n})
    minutes = duration / 60.0
    return {"lines_on_screen": total, "repeats": len(hits), "per_minute": round(len(hits) / minutes, 2), "minutes": round(minutes, 2), "lines": hits}


def unmarked(scenes, logos):
    names = {k: re.compile(r"(?<![a-z])(?:go)?" + re.escape(k) + r"(?![a-z])", re.I) for k in logos}
    out = {}
    for sc in scenes:
        for key, text, marked in lines_of(sc):
            for k, rx in names.items():
                if rx.search(re.sub(r"\{[a-z]+\}", " ", text)) and not marked and "{" + k + "}" not in text:
                    out.setdefault((text, k), {"line": text, "name": k, "field": key, "scenes": []})["scenes"].append(sc["id"])
    return list(out.values())


def run(scenes, words, duration, cfg, logos, out_path=None, quiet=False):
    rep = echo(scenes, words, duration)
    budget = cfg.get("echo_lines_per_minute", 2.0)
    rep["allowed_per_minute"] = budget
    rep["over"] = budget is not None and rep["per_minute"] > float(budget) + 1e-9
    names = unmarked(scenes, logos or {})
    result = {"words_that_repeat_the_narration": rep, "names_without_their_mark": names}
    if out_path:
        json.dump(result, open(out_path, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    if not quiet:
        allowed = "report only" if budget is None else f"{budget} a minute allowed"
        print(f"words on screen: {rep['repeats']} of {rep['lines_on_screen']} lines repeat the narration ({rep['per_minute']} a minute; {allowed})")
        if names:
            print(f"names without their mark: {len(names)} (listed in plan-checks.json)")
    if rep["over"]:
        keep = int(float(budget) * rep["minutes"])
        worst = "\n".join(f"  {h['scene']} {h['at']:>6}s  {h['line'][:70]!r} repeats \"{h['spoken']}\"" for h in rep["lines"][:40])
        raise SystemExit(f"src/plan.py: {rep['repeats']} on-screen lines repeat what the presenter is saying; this film has room for about {keep}.\n"
                         "Keep the big ideas. Turn the others into a picture, a number or a short label that is not the presenter's sentence.\n" + worst +
                         ("\n  ..." if rep["repeats"] > 40 else "") +
                         '\n(Every line is in plan-checks.json. To allow more on purpose, raise "echo_lines_per_minute" in src/desk.json; null reports only.)')
    return result


if __name__ == "__main__":
    root = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    cfg = json.load(open(os.path.join(root, "src", "desk.json"), encoding="utf-8"))
    data = json.loads(open(os.path.join(root, "data.js"), encoding="utf-8").read().split("=", 1)[1].rstrip(";\n"))
    wp = cfg["paths"]["words"]; wp = wp if os.path.isabs(wp) else os.path.join(root, wp)
    words = json.load(open(wp, encoding="utf-8"))["words"]
    run(data["scenes"], words, data["duration"], cfg, data.get("logos", {}), os.path.join(root, "plan-checks.json") if "--write" in sys.argv else None)
