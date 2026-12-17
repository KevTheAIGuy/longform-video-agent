# Long-form Video Agent

This repo makes long-form 16:9 videos presented by the user's own HeyGen avatar in their own voice, edited as code with
HyperFrames. The whole method is the `longform-video` skill (`.claude/skills/longform-video/SKILL.md`). Load it for any setup,
demo, script, voice, presenter, screen-recording, edit, QA or packaging request here. If the skill is not in your skill list,
open that file and follow it.

- "set me up", "get me started", "is everything installed": the skill's setup walkthrough. Start with `python scripts/setup.py`.
- "run the demo": `python scripts/demo.py --window 0 12` (free, no accounts).
- "make a video about ...": the skill's production steps, starting with `python scripts/new_episode.py`.

Hard rules (the skill explains each):
- Voice, presenter renders and generated music are paid. Quote the job and get the user's yes before each one. Never create the
  same paid job twice: read `presenter/jobs.json` and the voice receipts first.
- Never upload, post or send anything unless the user asks for that exact action.
- Keys live only in `.env`. Never print them, never commit `.env` or `config/settings.json`.
- HyperFrames only. No Remotion.
- Videos live in `episodes/<slug>/` (git-ignored). Read an episode's `STATUS.md` before touching it and keep it current.
- Use `python` (on some systems `python3`). Paths may contain spaces: quote them.
