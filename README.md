# Intern, Effective Immediately

A portrait browser game for [Slapjam #4](https://itch.io/jam/slapjam-ai-4). Ten seconds per job. Three timeouts and HR ends your first day at Company Co.

[Game design](docs/GAME_DESIGN.md) · [Art direction](docs/ART_DIRECTION.md) · [First playable](docs/DEVELOPMENT_PLAN.md)

![Approved office, coffee station and tired intern concept](docs/references/Office-v1.png)

## Office review

With Node 24 and npm, run `npm ci`, then `npm run dev -- --port 5184 --strictPort`. Open [the office](http://localhost:5184/).

- Tap or click CLOCK IN, or press Tab and then Enter or Space.
- The title and button disappear. The manager appears on the right behind the desk and says “You're the intern? Coffee.” The room stays fixed. This build stops here. Reload to review again.
- Run `node office.mjs` with Chrome installed and the server running. It checks touch, mouse and keyboard input, the dialogue and the room bounds, and writes screenshots to `test-results/`. To test a different server, pass its URL as the first argument.
- Use `npm run build` for type checking and a relative-path build in `dist/`. Run `npm run preview` to serve that build.

The office uses `public/art/office.png`, `title.png` and `manager.png`. Adjust placement and desk clipping with the variables under `#office` in `src/office.css`.

## Earlier coffee prototype

Open [the isolated prototype](http://localhost:5184/?prototype=coffee) for the previous one-button loop. Hold to pour, release in the striped zone and reapply after three timeouts. Run `npm test` for its logic tests or `node phone.mjs` for the browser checks with the same dev server.

Press Start 2P is bundled locally under the [SIL Open Font License](public/font-license.txt).
