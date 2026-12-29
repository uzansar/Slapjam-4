# Dev Handoff
See [game design](GAME_DESIGN.md) and [art direction](ART_DIRECTION.md).

## Milestone 1 · Coffee only
Build one playable portrait HTML5 loop. Use the reference sheet as direction. Defer the opening cinematic, tutorial, other jobs, full wear progression and networking.

1. A coworker interrupts the intern at the chair. Flash FILL THE CUP! Cut to a mug already under the spout.
2. Start ten seconds when input opens. Hold the large star-marked button to pour. Release within a generous striped band to finish. Early release allows topping up. Overflow drains below the band so the player can try again. No extra time penalty.
3. On success stop immediately, count one job, show a satisfied smile and return to the desk. Repeat coffee for this build. On timeout issue one HR strike. Third timeout ends the run with the coffee dismissal joke, score, employment duration and Reapply for Internship.
4. Budget the entire nonterminal transition at most two seconds. Try 0.5 s result or warning, 0.8 s interrupted sit and 0.6 s next command. No confirmation tap.

## Phone test before adding features
- [ ] First-time player discovers hold and release without coaching. No scroll, zoom or stale press on a new job.
- [ ] Early release and overflow both recover. Finishing before zero never becomes a timeout.
- [ ] Timeout, success, timeout, timeout yields one completed job and termination. Retry clears the record.
- [ ] Measure result to next playable input, including the prompt. Maximum two seconds.

## Subsequent increments
After testing, add stamping alone, then phone repair. Test each before adding harder repeats, phase mixing and wear states. Return to the commute tutorial later.

