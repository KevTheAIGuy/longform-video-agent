"""Cut the presenter out of each take, frame for frame, on your own machine (Robust Video Matting, ONNX, CPU; no provider call).

  python scripts/matte.py <slug> [T01 T02 ...] [--force] [--threads 4]

For every take in presenter/renders/ it writes <take>-alpha.webm (960x540, VP9 with alpha) and <take>-alpha.json (frame count and
the presenter's widest bounds across the take, which the engine uses to place the corner presenter). A take that already has its
cutout is skipped. Expect roughly real time to a few times real time on a laptop CPU: run long episodes in the background.

Model: rvm_mobilenetv3_fp32.onnx (scripts/setup.py downloads it into models/; or set RVM_MODEL). It is GPL-3.0 software from
https://github.com/PeterL1n/RobustVideoMatting and is not part of this repo: see THIRD-PARTY.md.

Look at a cutout before building on it: hair, hands at their widest, and anything behind the presenter that the matte kept."""
import json, os, subprocess, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _common as C

W, H = 960, 540


def main():
    if any(a in ("-h", "--help") for a in sys.argv[1:]):
        print(__doc__); raise SystemExit(0)
    argv, threads = sys.argv[1:], 4
    if "--threads" in argv:
        i = argv.index("--threads"); threads = int(argv[i + 1]); del argv[i:i + 2]
    force = "--force" in argv
    args = [x for x in argv if not x.startswith("--")]
    if not args:
        raise SystemExit(__doc__)
    ep = C.episode(args[0]); REN = os.path.join(ep, "presenter", "renders")
    C.load_env()
    FPS = int(C.settings().get("matte_fps", 25))
    takes = args[1:] or sorted(f[:-4] for f in os.listdir(REN) if f.endswith(".mp4"))
    if not takes:
        raise SystemExit("No takes in presenter/renders/ yet.")
    model_p = os.environ.get("RVM_MODEL") or os.path.join(C.ROOT, "models", "rvm_mobilenetv3_fp32.onnx")
    if not os.path.exists(model_p):
        raise SystemExit(f"Matte model not found at {model_p}. Run  python scripts/setup.py  (it downloads it), or set RVM_MODEL.")
    import numpy as np
    import onnxruntime as ort
    opts = ort.SessionOptions(); opts.intra_op_num_threads = threads; opts.inter_op_num_threads = 1
    model = ort.InferenceSession(model_p, sess_options=opts, providers=["CPUExecutionProvider"])

    for take in takes:
        src = os.path.join(REN, take + ".mp4"); out = os.path.join(REN, take + "-alpha.webm")
        if not os.path.exists(src):
            raise SystemExit(f"{src} not found")
        if os.path.exists(out) and not force:
            print(take, "already cut out", flush=True); continue
        tmp = out.replace(".webm", ".building.webm")
        inputs = {f"r{i}i": np.zeros((1, 1, 1, 1), np.float32) for i in range(1, 5)}
        inputs["downsample_ratio"] = np.array([.4], np.float32)
        rgba = np.empty((H, W, 4), np.uint8)
        x0, y0, x1, y1, n = W, H, 0, 0, 0
        dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-an", "-vf", f"fps={FPS},scale={W}:{H}:flags=lanczos",
                                "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
        enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pixel_format", "rgba", "-video_size", f"{W}x{H}",
                                "-framerate", str(FPS), "-i", "-", "-an", "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-crf", "17", "-b:v", "0",
                                "-g", "15", "-deadline", "realtime", "-cpu-used", "5", "-threads", "3", "-row-mt", "1", "-auto-alt-ref", "0", tmp],
                               stdin=subprocess.PIPE)
        try:
            while True:
                buf = dec.stdout.read(W * H * 3)
                if len(buf) != W * H * 3:
                    break
                rgb = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
                inputs["src"] = np.ascontiguousarray(rgb.transpose(2, 0, 1)[None], dtype=np.float32) / 255
                fg, alpha, *state = model.run(None, inputs)
                for i, t in enumerate(state, 1):
                    inputs[f"r{i}i"] = t
                cov = np.clip((alpha[0, 0] - .014) / .974, 0, 1)
                clean = np.rint(fg[0].transpose(1, 2, 0).clip(0, 1) * 255).astype(np.uint8)
                rgba[:, :, :3] = np.where((cov >= .995)[:, :, None], rgb, clean)      # keep the source pixels where fully opaque
                rgba[:, :, 3] = np.rint(cov * 255).astype(np.uint8)
                enc.stdin.write(memoryview(rgba).cast("B"))
                ys, xs = np.where(cov > .5)
                if len(xs):
                    x0, y0, x1, y1 = min(x0, xs.min()), min(y0, ys.min()), max(x1, xs.max()), max(y1, ys.max())
                n += 1
                if n % 500 == 0:
                    print(f"  {take}: {n} frames", flush=True)
        finally:
            enc.stdin.close(); dec.stdout.close()
        if dec.wait() or enc.wait():
            raise SystemExit(f"{take}: ffmpeg failed during the cutout")
        if not n:
            raise SystemExit(f"{take}: no frames decoded")
        os.replace(tmp, out)
        s = 1920 / W
        b = [int(x0 * s), int(y0 * s), int((x1 + 1) * s), int((y1 + 1) * s)]
        json.dump({"take": take, "frames": n, "fps": FPS, "alpha_bounds_1920": b}, open(out.replace(".webm", ".json"), "w"), indent=1)
        print("OK", take, n, "frames, bounds", b, flush=True)


if __name__ == "__main__":
    main()
