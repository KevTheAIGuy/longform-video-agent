# Fresh drop fast path

Read this when a video is about something that just came out (a new AI model, tool or feature) and the point is to be early. It is the production path for the fresh-drop lane in `outcome-packaging.md`. It approves nothing by itself: paid steps, uploads and posts need the user's go exactly as before. The path only puts those asks in one place so they do not cost a night each. The look and the build are the normal ones (`standard.md`, `production.md`).

## The clock

T0 is the moment the thing became usable by the public, not the moment it was announced. Every status line and every message to the user on this path starts with the clock:

`FRESH DROP · <name> · dropped <day time> · ship by <T0 + 48h> · now T+<hours>`

| By | What is done |
|---|---|
| T+1h | The drop is in front of the user. They say go or pass |
| T+4h | Access sorted, hands-on test run, screen take recorded |
| T+6h | Script written from what really happened. Package drafted. One go-ahead card sent |
| their yes + 30 min | Voice, presenter takes and cutouts done |
| + 3h | Plan, graphics, stills, preflight |
| + 1h | Render, finish, fresh-eyes check. Review cut delivered |
| T+12h to T+16h | Review cut delivered |
| T+24h to T+36h | Their notes applied, upload, Studio, public on their yes |
| T+48h | The window closes |

Where the budget comes from (typical timings, measure your own):

- With access and testing already done, a 6-minute episode can go from a new project to a first review cut in a couple of hours.
- A presenter take typically comes back in 3 to 5 minutes. Cutouts take about 1.4 seconds of processing per second of take.
- Rendering takes about 4 times the runtime at two workers: about 25 minutes for 6 minutes of film, plus about 5 to finish.
- What actually spends the 48 hours is waiting on the user (for a screen recording, for launch-day prices, overnight). Ask for what you need early and in one message.

## The rules that make it fast

1. **Six minutes at most** unless the user asked for longer. That is about 6,500 voice characters and one 25-minute render. Do not pad.
2. **Try it before writing a word.** Run the real hands-on test and record the screen take first, then write the script from what happened. Voicing a script first and then paying for re-voices when the real run came out differently is the expensive mistake.
3. **One go-ahead card, not three stops.** On a normal long-form each paid step has its own go and the user hears the voice before the takes. On this path, after the script is written, the user gets one card with the script, the package and one quote that covers the voice and the presenter takes. Their one yes covers exactly that quoted scope, once. A retry, a pickup or a bigger scope needs a new yes. The user does not hear the voice before the takes unless they say "voice first" on the card.
4. **Pro from the start.** Presenter takes go to Avatar 6 Pro (or the best engine the user chose). Never render on a cheaper engine first.
5. **Anything that can change goes on a data card.** Prices, limits and dates live in the data file the card reads, never in the narration, so a correction on release day is a one-minute patch render and not a new take.
6. **Reuse, do not generate.** Thumbnail faces come from existing frames or poses of the presenter. Sounds come from the kit's sound set. Logos come from the company's own page.
7. **Leave out what costs hours.** No 3D clips (they take 30 to 60 minutes each). No "push it further" spectacle round. No second full render for taste. Fix with a patch render of the changed window.
8. **Keep what protects the presenter.** The graphic-scene defaults, stills before the long render, the preflight, the fresh-eyes check by a reviewer that did not build it, the package check, and every rule against showing a secret on screen. A fast video with a leaked key or a wrong claim is worse than no video.
9. **Check the money before starting.** Read the avatar-provider balance and the voice-provider balance at T+1h. If the balance cannot cover the quoted scope, say so at the start.

## The five beats

"It dropped. This is what people are saying. Let me try. This is what I created. This is how I did it."

| Time | Beat | On screen |
|---|---|---|
| 0:00 to 0:30 | The best thing made with it, first frame. Then: it dropped, and when. The presenter's face inside two seconds | The result full frame, then full avatar. The name as people are typing it |
| 0:30 to 1:15 | What people are saying. Two or three real public posts (X first), shown as they are with the handle visible, read out briefly. The question they raise | Screenshots of the posts. The official logo |
| 1:15 to 3:30 | Let me try. The real attempt, real clicks, real waits cut down honestly | Screen recording in the main box, corner presenter |
| 3:30 to 4:45 | What I created, and where it fell short. One honest flaw | Results full frame. The failure as it happened |
| 4:45 to 5:45 | How you do it: the steps, what it costs (data card), the link line, the viewer action | Data card, link card, end guides |

The package for a fresh drop leads with the name people are typing, and the outcome still goes in the first 30 seconds: what you made, not what the release notes say. The thumbnail still carries three or four things at most.

## The scorecard goes on the card

The go-ahead card and the review-cut message both carry the twelve-row scorecard from `outcome-packaging.md`, each row marked applied, partly or not. Run `package_check.py` with `--sections` on the script before the card is sent: after the voice is paid for, a section that does not tie back to the outcome can only be fixed with a paid pickup.

## The go-ahead card

One message, in this order, short enough to read on a phone:

```
FRESH DROP · <name> · dropped <day time> · ship by <day time> · now T+<h>

What I made with it:   <one line, with the file or screenshot>
Titles:                A: ...   B: ...
Thumbnail:             <the 3 or 4 things>   (draft attached when ready)
Viewer action:         ...
Script:                <path>, <words> words, about <m:ss>
One flaw I show:       ...
Not verified yet:      <anything on the data card still to confirm>

Quote for one yes:     voice about <n> voice-provider characters; presenter about <n> avatar credits
                       on Avatar 6 Pro (balance now: <n>); <any tool credits already spent on the test>
One yes covers the voice and the presenter takes for this script, once. You will not hear the
voice before the takes unless you say "voice first". Upload and posting are separate asks.
```

Send it wherever the user is reading (the chat in a live session). Never an email and never a post.

## How a run starts

The user says "fresh drop: <thing>". Three checks come first, said out loud before any work:

1. **Is it really out?** Usable today by someone who signs up, in the user's country. A waitlist, a research preview or the announcement of a date is not a drop.
2. **Is the window reachable?** Hours left, the user's availability for the one yes and the review, access to the tool (which account, any sign-in the user must do), the avatar-provider balance.
3. **Is it in the user's lane?** AI video, AI avatars, and the tools their business runs on. A drop outside the lane is a pass.

## When to stop

- No access by T+6h: stop. Tell the user, and offer it as a packaging video for later with an angle the first wave missed.
- No yes on the card by T+20h: ask once more with the hours left. At T+30h with no review cut possible before T+44h, stop.
- The hands-on test shows the thing does not work or is not what was announced: that can be the video ("I tried it so you don't have to") only if it is honest and the user says so. Otherwise stop.
- Stopping is reported the same way as shipping: what was done, what was spent, what is on disk.

## Records

A fresh-drop episode is a normal episode (`episodes/<slug>/`). Its `STATUS.md` opens with the clock line and keeps every paid job id so nothing is submitted twice.
