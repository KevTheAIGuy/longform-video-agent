# Build project status

State: editable scaffold only. No approved media, verified product action, generation, render or release has happened. The animated
setup diagram demonstrates the installed kit and is not product proof or a delivery.

Pending for this episode:
- `src/desk.json`: the title, section titles (`chapters`), the tracker's last row, and the paths (set by `scripts/new_episode.py`).
- `src/plan.py`: the scene plan (the template stops the build until it is written). `tools/desk_build.py` then replaces the scaffold
  `index.html`.
- The opening sequence, the name title, the logo list for every company named (`LOGOS`), the face crop for the talking-head circle
  (`PIP`), and the ending with its quiet tail.
- A pass over the plan that leaves on screen only the words that carry a section's big idea (`tools/plan_checks.py` counts the rest).
- QA: every state in `timing-checklist.json` stays pending until it is actually checked.
