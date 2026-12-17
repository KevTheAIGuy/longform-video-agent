"""Optional: generate a quiet music bed for an episode with ElevenLabs Music. PAID (small): quote it and get a go first.

  python scripts/music.py <slug> [seconds]      writes episodes/<slug>/sound/music.wav (the placeholder bed is kept as music.placeholder.wav)

The engine loops and cross-fades the bed under the whole film and ducks it under the voice, so 60 to 120 seconds is plenty.
Put your own prompt in episodes/<slug>/sound/music_prompt.txt to change the mood.

You do not need this script: any music you have the right to use works. Save it as episodes/<slug>/sound/music.wav
(ffmpeg -i your-track.mp3 -ar 48000 -ac 1 music.wav). Check the license covers YouTube and monetized use."""
import json, os, ssl, sys, urllib.error, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _common as C

PROMPT = ("A subtle, understated background music bed for a friendly tech tutorial. Warm ambient pads, a soft mellow synth melody and "
          "a light steady pulse. Smooth and restrained, clearly melodic but never busy, made to sit quietly under a spoken voice. "
          "Instrumental, no vocals, gentle consistent low energy, loopable.")


def main():
    if len(sys.argv) < 2 or sys.argv[1] in ("-h", "--help"):
        print(__doc__); raise SystemExit(0 if len(sys.argv) > 1 else 2)
    ep = C.episode(sys.argv[1]); S = os.path.join(ep, "sound"); os.makedirs(S, exist_ok=True)
    length = float(sys.argv[2]) if len(sys.argv) > 2 else 90.0
    key = C.key("ELEVENLABS_API_KEY")
    pf = os.path.join(S, "music_prompt.txt")
    prompt = open(pf, encoding="utf-8").read().strip() if os.path.exists(pf) else PROMPT
    body = {"prompt": prompt, "music_length_ms": int(round(length * 1000)), "model_id": "music_v1"}
    req = urllib.request.Request("https://api.elevenlabs.io/v1/music", data=json.dumps(body).encode(), method="POST",
                                 headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    try:
        with urllib.request.urlopen(req, context=ssl.create_default_context(), timeout=600) as r:
            data = r.read()
    except urllib.error.HTTPError as e:
        raise SystemExit(f"ElevenLabs Music failed: HTTP {e.code} {e.read().decode()[:400]}")
    mp3 = os.path.join(S, "music.generated.mp3"); open(mp3, "wb").write(data)
    wav = os.path.join(S, "music.wav")
    if os.path.exists(wav) and not os.path.exists(os.path.join(S, "music.placeholder.wav")):
        os.replace(wav, os.path.join(S, "music.placeholder.wav"))
    C.run(["ffmpeg", "-y", "-v", "error", "-i", mp3, "-ar", "48000", "-ac", "1", wav])
    print(f"OK {wav}  {C.duration(wav):.1f}s. Rebuild the episode (python tools/desk_build.py) to mix it in.")


if __name__ == "__main__":
    main()
