# The demo film

A one-minute film that uses the real pipeline with free stand-ins, so it runs with no account:

```
python scripts/demo.py                 # build it and write contact sheets of every shot
python scripts/demo.py --window 0 12   # also render the first 12 seconds
python scripts/demo.py --render        # also render the whole film
```

| File | What it is |
|---|---|
| `narration.txt` | The script, in sections. One presenter take is made per section. |
| `src/plan.py` | **The scene plan: the worked example.** Every scene kind a normal video uses, each time looked up from a spoken phrase. |
| `src/desk.json` | The episode settings the demo changes (chapter titles, the tracker's last row, chapter icons). |
| `src/graphics-extra.js` | One graphic written for this film, to show how an episode adds its own. |

`scripts/demo.py` copies these into `episodes/demo/` and builds there. Nothing in the demo costs anything: no account is called.
The stand-in takes are 25 frames a second because that is what HeyGen returns; the film is 24, and the engine conforms them.
What it stands in for:

- **Voice**: your computer's built-in speech, with word timings estimated per sentence. A real video uses your ElevenLabs
  voice and measured word timings, so cuts land exactly on the words.
- **Presenter**: a drawn figure whose mouth follows the audio. A real video uses your HeyGen avatar, cut out by
  `scripts/matte.py`.
- **Screens**: a drawn "notes app" still and a short typed clip. A real video uses captures of the real product, cut by
  `scripts/screen_clips.py`.

What the film shows, in order: a full-frame title on the first word; the presenter full screen with a fly-out card; the name
title; a chapter board; the corner presenter beside a drawn graphic, with the section tracker; a full-frame cutaway with the
talking-head circle; a real screen with a highlight snapped to its text; a recording playing in the box; a full-frame list;
and the ending with its question, end-screen guides and blurred hold.
