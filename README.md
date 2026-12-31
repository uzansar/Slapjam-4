# Intern, Effective Immediately

A portrait browser game for [Slapjam #4](https://itch.io/jam/slapjam-ai-4). Ten seconds per job. Three timeouts and HR ends your first day at Company Co.

[Game design](docs/GAME_DESIGN.md) · [Art direction](docs/ART_DIRECTION.md) · [First playable](docs/DEVELOPMENT_PLAN.md)

![Approved office, coffee station and tired intern concept](docs/references/Office-v1.png)

## Play the eleven assignments

Use Node 24 and npm. Run `npm ci`, then `npm run dev -- --port 5184 --strictPort` and open [the office](http://localhost:5184/).

1. CLOCK IN unlocks when the artwork and font are ready. Read the manager’s request or tap anywhere to skip it.
2. When FILL THE CUP! clears, you have ten seconds. Hold the coral droplet to pour or the blue spiral to pull coffee back up. Release either while the surface is inside the striped band. Short pours stay in the cup.
3. For STAMP THE FORMS!, tap APPROVE and swipe the stamped sheet in any direction. Repeat until the stack is gone. With a keyboard, press Space or Enter to stamp, then use an arrow key to file the sheet.
4. CONNECT THE PHONE! Tap cable tiles to rotate clockwise. Join the green and red jacks by any continuous route.
5. FIX THE SIGNAL! Drag sideways or rotate a knob. Release when its light turns green to lock it.
6. CATCH THE HAMSTER! Tap the moving hamster once before time runs out. Missed crossings give another chance.
7. FILE THE FOLDERS! Drag the large folder into the matching drawer. Match the tab colour and pattern.
8. PUT IT OUT! Hold on a flame to spray foam. Sweep across the copier until every flame is out.
9. FEED ACCOUNTING! Flick the item in the middle up over the partition. A short throw goes back in the queue.
10. STABILIZE THE BLACK HOLE! Tap the four shape buttons in the order shown above the black hole. Mistakes lock input for 300 ms and leave completed lights on.
11. SORT THE WASTE! Tap a stop or drag the lever to match the next item’s colour and symbol. Misrouted loads burst. Keep sorting fresh loads to fill the green lights.
12. REPEL THE INVASION! Steer the crosshair with the pad, arrows or WASD. Fire with the red button or Space when the crosshair turns gold.
13. Each completed job earns one point. Only timeouts count against you. The third timeout ends employment. Choose REAPPLY FOR INTERNSHIP to start a fresh run.

Coffee always opens the shift. Other games unlock in shuffled groups, with familiar tasks returning between debuts. Black hole, waste and invasion arrive in shuffled order starting at assignment 14–16. No task appears three times before all eleven debut. Each game levels up on success only. Later shifts favour less-played jobs. Personal best is stored locally for this browser and site. Practice does not affect the record.

Use touch or mouse for all eleven assignments. The desk and next request return between jobs.

## Local playtesting

Open [the task picker](http://localhost:5184/?playtest) on the dev server. Pick any assignment and level 1–4, then Play. Dialogue is optional. Restart interrupts a round and Replay starts a fresh attempt at the same level. The address saves the selected task and level. [Black hole level 4](http://localhost:5184/?playtest=black-hole&level=4) is a direct example. The release bundle excludes the picker.

## Checks and build

- `npm test` checks the timer, release boundaries, cancellation, fill limits, scoring and HR sequence.
- With Chrome installed and the dev server running, `node office.mjs` checks loading, retry, layout and activation. `node phone.mjs` exercises the full loop with touch and mouse at 720×1280. Browser checks save screenshots in `test-results/` and accept a server URL as their first argument.
- `npm run build` type-checks and builds into `dist/` with relative paths. Use `npm run preview` to serve that build locally.

Scheduling and local records live in `src/progression.ts` and `src/records.ts`. Run timing and HR live in `src/game.ts`. The task rules live in `src/coffee.ts`, `src/forms.ts`, `src/phone.ts`, `src/assignments.ts` and `src/hazards.ts`. The desk papers and green stamp are drawn in `src/forms-art.ts`. Tune the mug and coffee controls in `src/paint.ts`. The office uses the placement variables in `src/office.css`.

Press Start 2P is bundled locally under the [SIL Open Font License](public/font-license.txt).

## Desk controls

Tap the radio to cycle music volume. Only the monitor opens Settings, with independent music, effects and character noise levels. M mutes or restores. Open the handbook for rules, the ID for a local display name and statistics, or the trophy for the top ten finished shifts in this browser. Signing your first dismissal is optional. Calendar, mug and telephone preview future features. Escape closes panels.
