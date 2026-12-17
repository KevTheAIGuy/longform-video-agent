"""The narration: voiced in named segments, joined into one master track, with word timings. The narration is the film's clock.

  python scripts/voice.py <slug> plan          FREE. Split narration.txt into segments and print what would be voiced (characters).
  python scripts/voice.py <slug> voice         PAID (ElevenLabs text to speech). Voices only segments that are new or changed, then joins.
  python scripts/voice.py <slug> transcribe    PAID, small (ElevenLabs Scribe). Word timings for new segments, then voice/words.json.
  python scripts/voice.py <slug> import <segment-id> <audio file>
                                               FREE. Use your own recording for one segment instead of text to speech.
  python scripts/voice.py <slug> join          FREE. Join the segment audio and build voice/words.json from word timings that
                                               already exist (your own, or the demo's). Never calls a provider.
  python scripts/voice.py --selftest           FREE. Checks the script parser.

Quote the character count from `plan` and get a go before `voice`. A segment whose words did not change is never voiced again:
its folder (voice/seg/<id>/) keeps script.txt and vo.mp3, and an edit elsewhere only moves it on the clock.

narration.txt format:
  # section-name        starts a section (letters, digits, dashes). Section order is the film's order.
  blank line            separates paragraphs
  ---                   on its own line: splits the section into another voice segment
  <break time="0.8s" /> a scripted pause inside a paragraph (real silence is spliced in)
Segment ids are <section>-1, <section>-2, ... so adding a section never renames the others.

Settings (config/settings.json): voice_id, voice_model, stability, similarity, post_atempo (one pitch-preserving speed pass per
segment; 1.0 leaves the voice as it is). Timings always come from the finished audio, so a speed change cannot drift the captions."""
import hashlib, json, os, re, shutil, ssl, subprocess, sys, tempfile, urllib.error, urllib.request, uuid

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _common as C

BREAK_RE = re.compile(r'<break\s+time="([\d.]+)s"\s*/>')
GAP_SECTION, GAP_PART = 0.7, 0.35          # silence before a new section, and between two segments of one section
SR = 44100
MAX_CHARS = 2500


def parse(text):
    """narration.txt -> [{"id", "section", "text", "gap_before"}]"""
    segs, section, part, buf, seen = [], None, 0, [], set()

    def flush():
        nonlocal part, buf
        body = "\n\n".join(p.strip() for p in "\n".join(buf).split("\n\n") if p.strip())
        buf = []
        if not body:
            return
        if section is None:
            raise SystemExit("narration.txt: text before the first '# section-name' line")
        part += 1
        segs.append({"id": f"{section}-{part}", "section": section, "text": body,
                     "gap_before": 0.0 if not segs else (GAP_PART if part > 1 else GAP_SECTION)})

    for line in text.replace("\r\n", "\n").split("\n"):
        m = re.match(r"^#\s*([A-Za-z0-9][A-Za-z0-9_-]*)\s*$", line)
        if m:
            flush()
            section, part = m.group(1).lower(), 0
            if section in seen:
                raise SystemExit(f"narration.txt: section name used twice: {section}")
            seen.add(section)
        elif line.strip() == "---":
            flush()
        else:
            buf.append(line)
    flush()
    if not segs:
        raise SystemExit("narration.txt has no sections. See the format note in scripts/voice.py.")
    return segs


def split_breaks(text):
    """[(text, silence_after_seconds)]: newer ElevenLabs models ignore SSML breaks, so the script is cut at each tag and real
    silence is spliced back in at the exact length."""
    parts, pos = [], 0
    for m in BREAK_RE.finditer(text):
        chunk = text[pos:m.start()].strip()
        if chunk:
            parts.append((chunk, float(m.group(1))))
        elif parts:
            parts[-1] = (parts[-1][0], parts[-1][1] + float(m.group(1)))
        pos = m.end()
    tail = text[pos:].strip()
    if tail:
        parts.append((tail, 0.0))
    return parts or [(text.strip(), 0.0)]


def voice_settings(cfg):
    model = cfg.get("voice_model", "eleven_v3")
    if model == "eleven_v3":
        return {"stability": cfg.get("stability", 0.5), "use_speaker_boost": True}
    return {"stability": cfg.get("stability", 0.5), "similarity_boost": cfg.get("similarity", 0.85), "use_speaker_boost": True}


def selftest():
    s = parse("# a\none\n\ntwo\n---\nthree\n# b\nfour\n")
    assert [x["id"] for x in s] == ["a-1", "a-2", "b-1"], s
    assert s[0]["text"] == "one\n\ntwo" and [x["gap_before"] for x in s] == [0.0, GAP_PART, GAP_SECTION]
    assert split_breaks('a <break time="0.8s" /> b') == [("a", 0.8), ("b", 0.0)]
    assert split_breaks('a <break time="0.5s" /><break time="0.3s" /> b') == [("a", 0.8), ("b", 0.0)]
    assert voice_settings({"voice_model": "eleven_v3", "stability": 0.0}) == {"stability": 0.0, "use_speaker_boost": True}
    assert "similarity_boost" in voice_settings({"voice_model": "eleven_multilingual_v2"})
    for bad in ("text first\n# a\nx", "# a\nx\n# a\ny"):
        try:
            parse(bad); raise AssertionError(bad)
        except SystemExit:
            pass
    print("selftest OK")


def tts(cfg, key, text):
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{cfg['voice_id']}?output_format=mp3_44100_192"
    body = {"text": text, "model_id": cfg.get("voice_model", "eleven_v3"), "voice_settings": voice_settings(cfg)}
    req = urllib.request.Request(url, data=json.dumps(body).encode(), method="POST",
                                 headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    try:
        with urllib.request.urlopen(req, context=ssl.create_default_context(), timeout=300) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        raise SystemExit(f"ElevenLabs text to speech failed: HTTP {e.code} {e.read().decode()[:400]}")


def voice_segment(cfg, key, text, out):
    """one segment -> out (mp3, 44.1 kHz), breaks spliced in as real silence, then the single speed pass"""
    pieces = split_breaks(text)
    tmp = tempfile.mkdtemp(prefix="vo_seg_")
    try:
        lst = os.path.join(tmp, "concat.txt")
        with open(lst, "w", encoding="utf-8") as lf:
            for i, (chunk, gap) in enumerate(pieces):
                p = os.path.join(tmp, f"{i:03d}.mp3"); open(p, "wb").write(tts(cfg, key, chunk))
                lf.write(f"file '{p.replace(chr(92), '/')}'\n")
                if gap > 0:
                    s = os.path.join(tmp, f"{i:03d}_sil.mp3")
                    C.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-t", str(gap), "-i", f"anullsrc=r={SR}:cl=mono", "-b:a", "192k", s])
                    lf.write(f"file '{s.replace(chr(92), '/')}'\n")
        tempo = float(cfg.get("post_atempo", 1.0))
        af = ["-filter:a", f"atempo={tempo}"] if abs(tempo - 1.0) > 1e-6 else []
        # one clean re-encode: stream-copying separately encoded mp3s leaves a click on every splice
        C.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, *af, "-c:a", "libmp3lame", "-b:a", "192k", "-ar", str(SR), "-ac", "1", out])
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def scribe(key, path):
    boundary = "----el" + uuid.uuid4().hex
    fields = {"model_id": "scribe_v1", "timestamps_granularity": "word", "diarize": "false", "tag_audio_events": "false"}
    body = b""
    for k, v in fields.items():
        body += f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    body += f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="vo.mp3"\r\nContent-Type: audio/mpeg\r\n\r\n'.encode()
    body += open(path, "rb").read() + f"\r\n--{boundary}--\r\n".encode()
    req = urllib.request.Request("https://api.elevenlabs.io/v1/speech-to-text", data=body, method="POST",
                                 headers={"xi-api-key": key, "Content-Type": f"multipart/form-data; boundary={boundary}"})
    try:
        with urllib.request.urlopen(req, context=ssl.create_default_context(), timeout=600) as r:
            j = json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        raise SystemExit(f"ElevenLabs Scribe failed: HTTP {e.code} {e.read().decode()[:400]}")
    words = [{"text": w["text"], "start": w["start"], "end": w["end"]} for w in j.get("words", []) if w.get("type", "word") == "word"]
    return {"text": j.get("text", ""), "words": words}


def samples(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    return len(raw) // 2


def norm_words(s):
    return re.findall(r"[a-z0-9']+", BREAK_RE.sub(" ", s).lower())


def main():
    if "--selftest" in sys.argv:
        return selftest()
    if len(sys.argv) < 3 or sys.argv[2] not in ("plan", "voice", "transcribe", "join", "import"):
        raise SystemExit(__doc__)
    ep, mode = C.episode(sys.argv[1]), sys.argv[2]
    V = os.path.join(ep, "voice"); SEG = os.path.join(V, "seg"); os.makedirs(SEG, exist_ok=True)
    src = os.path.join(ep, "narration.txt")
    segs = parse(open(src, encoding="utf-8").read())
    sha = hashlib.sha256(open(src, "rb").read()).hexdigest()

    if mode == "import":
        sid, audio = sys.argv[3], sys.argv[4]
        s = next((x for x in segs if x["id"] == sid), None) or sys.exit(f"no segment {sid}; ids: {[x['id'] for x in segs]}")
        d = os.path.join(SEG, sid); os.makedirs(d, exist_ok=True)
        C.run(["ffmpeg", "-y", "-v", "error", "-i", audio, "-c:a", "libmp3lame", "-b:a", "192k", "-ar", str(SR), "-ac", "1", os.path.join(d, "vo.mp3")])
        open(os.path.join(d, "script.txt"), "w", encoding="utf-8").write(s["text"])
        if os.path.exists(os.path.join(d, "words.json")):
            os.remove(os.path.join(d, "words.json"))
        print(f"{sid}: your recording is in place ({C.duration(os.path.join(d, 'vo.mp3')):.2f}s). Run transcribe next.")
        return

    cfg = C.settings(("voice_id",) if mode == "voice" else ())
    key = C.key("ELEVENLABS_API_KEY") if mode in ("voice", "transcribe") else None
    rows, pay = [], 0
    for s in segs:
        d = os.path.join(SEG, s["id"]); vo = os.path.join(d, "vo.mp3"); script = os.path.join(d, "script.txt")
        same = os.path.exists(vo) and os.path.exists(script) and open(script, encoding="utf-8").read() == s["text"]
        chars = len(BREAK_RE.sub("", s["text"]))
        if same:
            state = "kept"
        elif len(s["text"]) > MAX_CHARS:
            raise SystemExit(f"{s['id']}: {len(s['text'])} characters. Split it with a '---' line (keep segments under {MAX_CHARS}).")
        elif mode == "voice":
            os.makedirs(d, exist_ok=True)
            if os.path.exists(vo):                       # the words changed: keep the old audio beside the new, never silently lose it
                n = len([f for f in os.listdir(d) if f.startswith("vo.prev")]) + 1
                os.replace(vo, os.path.join(d, f"vo.prev{n}.mp3"))
                if os.path.exists(os.path.join(d, "words.json")):
                    os.remove(os.path.join(d, "words.json"))
            voice_segment(cfg, key, s["text"], vo)
            open(script, "w", encoding="utf-8").write(s["text"])
            state = "voiced now"; pay += chars
        else:
            state = "CHANGED, to voice again" if os.path.exists(vo) else "to voice"; pay += chars
        if mode == "transcribe" and os.path.exists(vo) and not os.path.exists(os.path.join(d, "words.json")):
            C.write_json(os.path.join(d, "words.json"), scribe(key, vo))
        secs = round(C.duration(vo), 2) if os.path.exists(vo) else None
        rows.append({"id": s["id"], "chars": chars, "state": state, "seconds": secs})
        print(f"  {s['id']:<24} {chars:>5} chars  {(secs or 0):7.2f}s  {state}", flush=True)
    C.write_json(os.path.join(V, "segments.json"), {"source": "narration.txt", "sha256": sha,
                                                    "segments": [{**s, "name": s["id"], "chars": len(s["text"])} for s in segs]})
    total = sum(r["chars"] for r in rows)
    print(f"characters {'voiced this run' if mode == 'voice' else 'to voice'}: {pay}   (whole script: {total})")
    if mode == "plan":
        print("Nothing was sent. Quote this character count against your ElevenLabs plan, get a go, then run:  voice")
        return
    if any(r["seconds"] is None for r in rows):
        print("Some segments have no audio yet; the master track is not joined."); return

    # ---- join: silence + segment, one clean re-encode ----
    lst = os.path.join(SEG, "concat.txt")
    with open(lst, "w", encoding="utf-8") as lf:
        for s in segs:
            if s["gap_before"] > 0:
                sil = os.path.join(SEG, "sil-%03d.mp3" % int(s["gap_before"] * 100))
                if not os.path.exists(sil):
                    C.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-t", str(s["gap_before"]), "-i", f"anullsrc=r={SR}:cl=mono", "-b:a", "192k", sil])
                lf.write(f"file '{sil.replace(chr(92), '/')}'\n")
            lf.write(f"file '{os.path.join(SEG, s['id'], 'vo.mp3').replace(chr(92), '/')}'\n")
    out = os.path.join(V, "narration.mp3")
    C.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c:a", "libmp3lame", "-b:a", "192k", "-ar", str(SR), "-ac", "1", out])
    receipt = {"mode": mode, "source_sha256": sha, "segments": rows, "characters_this_run": pay, "joined_seconds": round(C.duration(out), 2),
               "file_sha256": hashlib.sha256(open(out, "rb").read()).hexdigest()}
    C.write_json(os.path.join(V, f"receipt-{mode}.json"), receipt)
    print(f"joined {receipt['joined_seconds']}s -> voice/narration.mp3   ({receipt['joined_seconds'] / 60:.1f} min)")
    if mode not in ("transcribe", "join"):
        print("Listen to voice/narration.mp3. When it is approved, run:  transcribe"); return

    # ---- word timings on the master clock, measured from decoded samples (the take audio is built the same way) ----
    words, sections, offsets, pos, mismatch = [], {}, {}, 0.0, []
    for s in segs:
        pos += s["gap_before"]; d = os.path.join(SEG, s["id"])
        wj = C.read_json(os.path.join(d, "words.json"))
        if not wj or not wj.get("words"):
            raise SystemExit(f"{s['id']}: no word timings. If you are not using Scribe, write voice/seg/{s['id']}/words.json yourself: "
                             '{"text": "...", "words": [{"text", "start", "end"}]} in segment seconds.')
        length = samples(os.path.join(d, "vo.mp3")) / SR
        sections.setdefault(s["section"], round(pos, 3))
        offsets[s["id"]] = {"offset": round(pos, 4), "duration": round(length, 4)}
        for w in wj["words"]:
            words.append({"w": w["text"], "s": round(pos + w["start"], 3), "e": round(pos + w["end"], 3), "seg": s["id"]})
        want, got = norm_words(s["text"]), norm_words(" ".join(w["text"] for w in wj["words"]))
        if want != got:
            mismatch.append({"segment": s["id"], "script_words": len(want), "heard_words": len(got),
                             "first_difference": next((f"{a!r} vs {b!r}" for a, b in zip(want, got) if a != b), "length only")})
        pos += length
    C.write_json(os.path.join(V, "words.json"), {"clock": "narration.mp3", "sections": sections, "offsets": offsets, "words": words})
    C.write_json(os.path.join(V, "word-check.json"), mismatch)
    print(f"{len(words)} words; the last ends at {words[-1]['e']}s -> voice/words.json")
    if mismatch:
        print(f"WORD CHECK: {len(mismatch)} segment(s) were heard differently from the script (voice/word-check.json). Numbers and names "
              "written as digits are normal; a dropped or changed word is not. Listen to those segments before any presenter take.")


if __name__ == "__main__":
    main()
