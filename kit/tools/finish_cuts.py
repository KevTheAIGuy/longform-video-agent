"""Clean the cut frames of a native HyperFrames render. Local files only; needs ffmpeg.

On a hard cut between shots or scenes, the native render can show a mixed state on the cut frame itself: the old
take still behind the new layout, or an empty box before a clip's first frame. This replaces each listed cut frame
with the frame after it, copies the audio packets unchanged, then checks every cut on the result.

  python tools/finish_cuts.py native.mp4 finished.mp4 --frames 192,307
  python tools/finish_cuts.py native.mp4 finished.mp4 --seconds 8,12.791667 --fps 24
  python tools/finish_cuts.py native.mp4 --check --frames 192,307        only report which cut frames look mixed

List every scene start and every shot (clip) start after frame 0. Punch-in cuts do not need it: they are a change of
size on one take, not a change of clip. Exit code 1 means a cut frame on the result still differs from the frame after it.
"""
import argparse
import subprocess
import sys

W, H = 160, 90


def gray(path, frames, fps):
    """Small grayscale copies of the requested frames, by index."""
    out = {}
    for n in frames:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0, n - 2) / fps:.6f}", "-i", path, "-vf",
                              f"select=eq(n\\,{min(n, 2)}),scale={W}:{H},format=gray", "-vsync", "0", "-frames:v", "1", "-f", "rawvideo", "-"],
                             capture_output=True, check=True).stdout
        if len(raw) != W * H:
            raise SystemExit(f"Could not read frame {n} of {path}")
        out[n] = raw
    return out


def diff(a, b):
    return sum(abs(x - y) for x, y in zip(a, b)) / len(a)


def report(path, cuts, fps):
    need = sorted({n + k for n in cuts for k in (-1, 0, 1, 2)})
    g = gray(path, [n for n in need if n >= 0], fps)
    rows = []
    for n in cuts:
        rows.append({"frame": n, "seconds": round(n / fps, 6), "cut_vs_next": round(diff(g[n], g[n + 1]), 2),
                     "next_vs_following": round(diff(g[n + 1], g[n + 2]), 2), "previous_vs_cut": round(diff(g[n - 1], g[n]), 2)})
    return rows


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("native")
    ap.add_argument("out", nargs="?")
    ap.add_argument("--frames", help="comma-separated cut frame numbers")
    ap.add_argument("--seconds", help="comma-separated cut times")
    ap.add_argument("--fps", type=float, default=24)
    ap.add_argument("--crf", type=int, default=17)
    ap.add_argument("--check", action="store_true", help="report only; write nothing")
    ap.add_argument("--tolerance", type=float, default=3.0, help="largest allowed difference between a cut frame and the frame after it (0-255)")
    args = ap.parse_args()
    cuts = set()
    if args.frames:
        cuts |= {int(x) for x in args.frames.split(",") if x.strip()}
    if args.seconds:
        cuts |= {round(float(x) * args.fps) for x in args.seconds.split(",") if x.strip()}
    cuts = sorted(c for c in cuts if c > 0)
    if not cuts:
        raise SystemExit("List the cut frames with --frames or --seconds")
    if args.check:
        rows = report(args.native, cuts, args.fps)
        # a clean cut frame already looks like the frame after it; a mixed one is far from it and from the frame before
        for r in rows:
            r["looks_mixed"] = r["cut_vs_next"] > max(args.tolerance, 2.5 * r["next_vs_following"])
            print(r)
        print(sum(r["looks_mixed"] for r in rows), "of", len(rows), "cut frames look mixed")
        return
    if not args.out:
        raise SystemExit("Give the output file, or use --check")
    en = "+".join(f"between(t,{(f - .3) / args.fps:.6f},{(f + .3) / args.fps:.6f})" for f in cuts)
    graph = f"[0:v]split[a][b];[b]trim=start_frame=1,setpts=PTS-STARTPTS[adv];[a][adv]overlay=enable='{en}':eof_action=pass,format=yuv420p[v]"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", args.native, "-filter_complex", graph, "-map", "[v]", "-map", "0:a?", "-c:v", "libx264",
                    "-crf", str(args.crf), "-preset", "medium", "-r", f"{args.fps:g}", "-c:a", "copy", "-movflags", "+faststart", args.out], check=True)
    rows = report(args.out, cuts, args.fps)
    bad = [r for r in rows if r["cut_vs_next"] > args.tolerance]
    for r in rows:
        print(r)
    print(f"{len(cuts)} cut frames replaced; {len(bad)} still differ from the frame after them")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
