# Third-party pieces

The MIT license in LICENSE covers the code, documents and graphics written for this repo. Third-party software, fonts and
models keep their own licenses, listed here.

This repo ships its own code and one font. Everything else is fetched onto your machine by `scripts/setup.py`, or made there.
Nothing here is legal advice; read each license for your own use.

## Shipped in the repo

| Piece | Where | License |
|---|---|---|
| **Outfit** typeface (The Outfit Project Authors) | `kit/assets/outfit.woff2` | SIL Open Font License 1.1. The license text is `kit/assets/OFL-Outfit.txt`. |

## Fetched by `scripts/setup.py` (not in the repo)

| Piece | How it arrives | License and notes |
|---|---|---|
| **HyperFrames** (HeyGen) | `npm install` (pinned in `package.json`) | Apache-2.0. It renders the HTML scenes to video. |
| **GSAP** (GreenSock) | `npm install`, then copied to `kit/assets/gsap.min.js` | GSAP's "Standard no charge license" (https://gsap.com/standard-license). It is free to use, but it is not an open-source license and has its own terms, so the file is not redistributed here. |
| **Robust Video Matting** model, `rvm_mobilenetv3_fp32.onnx` (Lin et al.) | Downloaded from the authors' GitHub release into `models/`, checksum verified | GPL-3.0 (https://github.com/PeterL1n/RobustVideoMatting). It runs as a separate model file on your machine to cut the presenter out of a take. Check that its license fits your use. |
| **A headless Chrome** for rendering | `npx hyperframes browser ensure` | Chrome for Testing, under Google's terms. |
| Python packages: numpy, Pillow, onnxruntime, playwright | `pip install -r requirements.txt` | Each under its own open-source license (BSD, MIT-CMU, MIT, Apache-2.0). |

## Made on your machine

| Piece | Made by | Notes |
|---|---|---|
| Interface sounds (`sound/sfx/*.wav`) and the placeholder music bed (`sound/music.wav`) | `scripts/make_sounds.py` | Synthesized from sine waves and noise with numpy. No samples, no recordings. Yours to use. The music bed is a quiet stand-in: replace it with music you have the right to use. |
| The demo film's presenter, voice and screens | `scripts/demo.py` | Drawn and spoken on your machine (your operating system's built-in speech). Stand-ins only. |

## Not included, on purpose

- **No music, sound-effect packs or stock footage.** Bring your own licensed music, or generate a bed with `scripts/music.py`
  (a paid ElevenLabs call; check their terms for commercial use on your plan).
- **No company logos.** When your video names a company, download its official mark from that company's own press or brand
  page, use it unaltered under its brand terms, and keep a note of the source beside the file in the episode's `logos/` folder.
- **No avatar, voice or account data.** Your HeyGen avatar, your ElevenLabs voice and your keys are yours and stay on your
  machine (`.env` and `config/settings.json` are git-ignored).

## Services you connect

HeyGen (avatar renders) and ElevenLabs (voice, word timings, optional music) are paid services with their own terms, including
rules about cloning a voice or a likeness: clone only your own, or one you have written permission to use. YouTube's rules on
disclosing altered or synthetic content apply to videos made this way.
