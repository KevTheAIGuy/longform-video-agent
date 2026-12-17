# Helpers every scene plan can use. tools/desk_build.py runs this file right before src/plan.py, with the engine's names in scope
# (scene, shots, localize, sfx, snap, asset, img, IMG, CAP, COVER, M, PATH, J, FPS ...). Nothing here calls a provider.
from PIL import Image as _Im

_CLIPS = {}


def _clip_index():
    """captures/clips/index.json as written by scripts/screen_clips.py (name -> {"file", "seconds", ...}); empty when there is none"""
    if not _CLIPS and CAP:
        for p in (os.path.join(CAP, "clips", "index.json"), os.path.join(CAP, "index.json")):
            if os.path.exists(p):
                _CLIPS.update(J(p)); _CLIPS["__dir__"] = os.path.dirname(p); break
    return _CLIPS


def vid(key, native=(1474, 834)):
    """a screen recording that plays inside the box: <captures>/clips/<key>.mp4 with its poster <key>.png (scripts/screen_clips.py
    cuts both). Returns the key, for use in shots(): (cut_time, "Label", (vid("a-typing"), [cues]))"""
    if key not in IMG:
        idx = _clip_index(); d = idx.get("__dir__") or CAP
        if key not in idx:
            raise SystemExit(f"vid({key!r}): not in the clip index; run scripts/screen_clips.py for this episode first")
        for ext in (".mp4", ".png"):
            shutil.copy2(os.path.join(d, key + ext), os.path.join(M, key + ext))
        IMG[key] = {"src": f"media/{key}.png", "native": list(native), "video": key, "video_s": idx[key]["seconds"]}
    return key


def still(key, crop=None):
    """a still from <captures>/clips/<key>.png (or <captures>/<key>.png). Returns the key, for use in shots()."""
    if key not in IMG:
        idx = _clip_index(); d = idx.get("__dir__")
        rel = os.path.join("clips", key + ".png") if d and os.path.exists(os.path.join(d, key + ".png")) else key + ".png"
        img(key, rel, crop)
    return key


def fit(key, rect, pad_x=4):
    """Snap a highlight box [x, y, w, h] (pixels of the staged image `key`) to the text it covers: top and bottom move to the nearest
    gap between lines, left and right to the nearest gap between words. Measure the rough box on the picture that is on screen;
    measure again whenever that picture is replaced. Table rows and dialogs usually keep a hand-set box: do not fit those."""
    im = _Im.open(os.path.join(M, key + ".png")).convert("L"); W_, H_ = im.size; px = im.load()
    x, y, w, h = [int(v) for v in rect]; x1, y1 = min(W_ - 1, x + w), min(H_ - 1, y + h)
    xs = range(max(0, x + 8), max(x + 9, x1 - 8))
    samp = sorted(px[i, j] for i in list(xs)[::7] for j in range(max(0, y), y1, 5))
    if not samp:
        return list(rect)
    bg = samp[-max(1, len(samp) // 4)]
    ink_row = lambda j: any(px[i, j] < bg - 70 for i in xs)

    def gap_y(j0):                                 # the middle of the nearest run of empty rows
        for d in range(0, 26):
            for j in (j0 - d, j0 + d):
                if 0 <= j < H_ and not ink_row(j):
                    a = b = j
                    while a > 0 and not ink_row(a - 1) and j - a < 14: a -= 1
                    while b < H_ - 1 and not ink_row(b + 1) and b - j < 14: b += 1
                    return (a + b) // 2
        return j0
    top, bot = gap_y(y), gap_y(y1)
    if bot - top < 16:
        return list(rect)
    ink_col = lambda i: any(px[i, j] < bg - 70 for j in range(top + 1, bot))

    def gap_x(i0):
        for d in range(0, 30):
            for i in (i0 - d, i0 + d):
                if 0 <= i < W_ and not any(ink_col(k) for k in range(max(0, i - 3), min(W_, i + 4))):
                    return i
        return i0
    lft, rgt = gap_x(x), gap_x(x1)
    return [lft - pad_x, top, rgt - lft + 2 * pad_x, bot - top]


def handoff(a, b):
    """The cut from take `a` to the next take `b`: a whole frame in the short stretch both takes cover (a's quiet tail and b's quiet
    lead). C("first words of the next section") normally lands there by itself; use this when the build says a scene is outside its take."""
    lo, hi = COVER[b][0], COVER[a][1]
    t = snap((lo + hi) / 2)
    if not (lo - 1e-6 <= t <= hi + 1e-6):
        raise SystemExit(f"handoff({a!r}, {b!r}): the takes do not overlap ({a} ends {hi:.3f}s, {b} starts {lo:.3f}s). Put a chapter board "
                         "or a full-frame graphic over the gap.")
    return t


def snd(t, name, gain=.09):
    """a chosen sound a touch before its picture, so it wins over the automatic tick. name is a file in the sfx folder (without .wav)."""
    sfx.append((t - 0.13, name, gain))


def loc(card, base):
    """localize a full-frame card's times without the automatic tick on every timed key (cine scenes get their own sounds)"""
    n0 = len(sfx); out = localize(card, snap(base)); del sfx[n0:]
    return out


def cine(sid, start, end, label, card, sounds=()):
    """a full-frame cine scene: cine("S10", a, b, "The idea", {"type": "cTitle", ...}, sounds=[(time, "hit", .09)])"""
    sc = scene(sid, "fullvis", start, end, None, label=label, card=loc(card, start))
    sfx.append((sc["start"] - 0.01, "whoosh", .085))
    for t, name, gain in sounds:
        snd(t, name, gain)
    return sc
