"""The presenter renders: one HeyGen avatar video per take, 16:9, 1080p, lip-synced to the take's uploaded audio.

  python scripts/presenter.py <slug> --plan                  FREE. Prints the exact create arguments for every take not yet created.
  -> for each, call the HeyGen MCP tool create_video_from_avatar with exactly those arguments (THE PAID STEP), then:
  python scripts/presenter.py <slug> --record T01 <video_id>  FREE. Saves the job id the moment HeyGen returns it.
  python scripts/presenter.py <slug> --fetch                  FREE. Waits for every recorded job and downloads presenter/renders/<T>.mp4.
  python scripts/presenter.py <slug> --status                 FREE. Prints presenter/jobs.json in short form.

Why the create goes through the HeyGen MCP: it bills your plan's subscription credits. Creating with the raw API key bills a
separate, smaller API credit pool at a much higher per-minute rate. Upload, status and download are free, so they use HEYGEN_API_KEY.

Every step is written to presenter/jobs.json. A take with a recorded video id is NEVER planned again: a second create is a second
charge. To redo a take on purpose (a defective render), remove its entry from jobs.json by hand, with the user's go for the new job.

No MCP? Create each take by hand in the HeyGen app (your look, "upload audio", 16:9, 1080p), download it and save it as
presenter/renders/<T>.mp4. The rest of the pipeline only needs that file.

Settings (config/settings.json): look_id (a 16:9, head-on look with both arms in frame), engine, resolution, motion_prompt.
A take can override the motion prompt: put {"T03": "…point down on 'the link below'…"} in presenter/motion.json."""
import argparse, json, os, ssl, sys, time, urllib.error, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _common as C

API = "https://api.heygen.com"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slug")
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--plan", action="store_true"); g.add_argument("--record", nargs=2, metavar=("TAKE", "VIDEO_ID"))
    g.add_argument("--fetch", action="store_true"); g.add_argument("--status", action="store_true")
    a = ap.parse_args()
    ep = C.episode(a.slug); P = os.path.join(ep, "presenter"); REN = os.path.join(P, "renders"); os.makedirs(REN, exist_ok=True)
    takes = C.read_json(os.path.join(P, "takes.json")) or sys.exit("presenter/takes.json is missing: run scripts/takes.py <slug> plan")
    jobs_p = os.path.join(P, "jobs.json"); jobs = C.read_json(jobs_p, {})
    order = sorted(takes, key=lambda k: takes[k]["master_start"])

    if a.status:
        for k in order:
            j = jobs.get(k, {})
            print(f"  {k:<5} {takes[k]['seconds']:7.2f}s  {'file' if os.path.exists(os.path.join(REN, k + '.mp4')) else '    '}  {j.get('video_id', '-'):<34} {j.get('state', 'not created')}")
        return

    if a.plan:
        cfg = C.settings(("look_id",))
        motion = C.read_json(os.path.join(P, "motion.json"), {})
        todo, secs = [], 0.0
        for k in order:
            if os.path.exists(os.path.join(REN, k + ".mp4")) or jobs.get(k, {}).get("video_id"):
                continue
            if not takes[k].get("asset_id"):
                sys.exit(f"{k} has no uploaded audio yet: run  python scripts/takes.py {a.slug} upload  (after the user's go for the takes)")
            args = {"avatarId": cfg["look_id"], "audioAssetId": takes[k]["asset_id"], "engine": {"type": cfg.get("engine", "heygen-avatar-6")},
                    "aspectRatio": "16:9", "resolution": cfg.get("resolution", "1080p"), "fit": "cover",
                    "motionPrompt": motion.get(k) or cfg.get("motion_prompt", "")}
            jobs[k] = {"state": "PLANNED: audio uploaded, create not yet called", "create_args": args, "planned_at": time.strftime("%Y-%m-%d %H:%M:%S")}
            todo.append((k, args)); secs += takes[k]["seconds"]
        C.write_json(jobs_p, jobs)
        if not todo:
            print("Nothing to create: every take has a file or a recorded job. Use --fetch or --status."); return
        for k, args in todo:
            print(f"\n=== {k}  ({takes[k]['seconds']:.2f}s) ===\n{json.dumps(args, indent=2)}")
        print(f"\n{len(todo)} take(s), {secs / 60:.2f} minutes of presenter in all. THIS IS THE PAID STEP: quote it and get a go first."
              f"\nFor each take: HeyGen MCP create_video_from_avatar with exactly its arguments (aspectRatio, resolution and fit are required;"
              f"\nleft off, the tool may default to another ratio or 720p), then at once:"
              f"\n   python scripts/presenter.py {a.slug} --record <TAKE> <video_id>"
              f"\nWhen all are recorded:  python scripts/presenter.py {a.slug} --fetch")
        return

    if a.record:
        k, vid = a.record
        if k not in takes:
            sys.exit(f"no take {k}; takes: {order}")
        prev = jobs.get(k, {}).get("video_id")
        if prev and prev != vid:
            sys.exit(f"{k} already has video {prev}. Two jobs for one take is two charges: find out which is real before changing jobs.json by hand.")
        jobs.setdefault(k, {}).update(video_id=vid, state="CREATED", created_at=time.strftime("%Y-%m-%d %H:%M:%S"))
        C.write_json(jobs_p, jobs); print(k, "recorded"); return

    key = C.key("HEYGEN_API_KEY"); ctx = ssl.create_default_context()

    def status(vid):
        # HeyGen's current API first; the older status route is tried only if that one is not there.
        last = {"status": "unknown"}
        for url in (f"{API}/v3/videos/{vid}", f"{API}/v1/video_status.get?video_id={vid}"):
            req = urllib.request.Request(url, headers={"X-Api-Key": key, "Accept": "application/json"})
            try:
                with urllib.request.urlopen(req, context=ctx, timeout=120) as r:
                    j = json.loads(r.read().decode()) or {}
                    return j.get("data") or j
            except urllib.error.HTTPError as e:
                last = {"status": f"http {e.code}", "body": e.read().decode(errors="replace")[:200]}
                if e.code in (401, 403):
                    sys.exit("HeyGen refused the key (HTTP %d): check HEYGEN_API_KEY in .env" % e.code)
                if e.code not in (404, 405, 410):
                    return last
            except Exception as e:
                return {"status": f"{type(e).__name__}"}
        return last

    pending = [k for k in order if jobs.get(k, {}).get("video_id") and not os.path.exists(os.path.join(REN, k + ".mp4"))]
    if not pending:
        print("Nothing to fetch (no recorded job without a file)."); return
    failed = []
    for i in range(450):
        for k in list(pending):
            d = status(jobs[k]["video_id"]); s = d.get("status")
            if s == "completed" and d.get("video_url"):
                out = os.path.join(REN, k + ".mp4")
                req = urllib.request.Request(d["video_url"], headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(req, context=ctx, timeout=900) as r:
                    open(out + ".part", "wb").write(r.read())
                os.replace(out + ".part", out)
                jobs[k]["state"] = f"COMPLETED, downloaded {time.strftime('%Y-%m-%d %H:%M:%S')}. Do not create again."
                pending.remove(k); print(k, "downloaded", flush=True)
            elif s in ("failed", "error"):
                why = d.get("failure_message") or d.get("error") or d.get("failure_code")
                jobs[k]["state"] = "FAILED: " + json.dumps(why)[:300]; failed.append(k); pending.remove(k); print(k, "FAILED", why, flush=True)
            C.write_json(jobs_p, jobs)
        if not pending:
            break
        if i % 6 == 0:
            print(f"[{i * 10}s] waiting on {', '.join(pending)}", flush=True)
        time.sleep(10)
    if pending:
        print("Still rendering:", ", ".join(pending), "- run --fetch again later (it creates nothing).")
    if failed:
        sys.exit(f"Failed takes: {failed}. Read the error, tell the user, and get a go before creating any of them again.")
    if not pending:
        print(f"All takes are down. Next:  python scripts/check_takes.py {a.slug}   then   python scripts/matte.py {a.slug}")


if __name__ == "__main__":
    main()
