# Intern, Effective Immediately

A portrait browser game for [Slapjam #4](https://itch.io/jam/slapjam-ai-4). Ten seconds per job. Three timeouts and HR ends your first day at Company Co.

[Game design](docs/GAME_DESIGN.md) · [Art direction](docs/ART_DIRECTION.md) · [First playable](docs/DEVELOPMENT_PLAN.md)

![Approved office, coffee station and tired intern concept](docs/references/Office-v1.png)

## Coffee milestone

Hold the coral button and release when the coffee reaches the stripes. Top up after a short pour. After overflow, lift and press again once the mug drains. Reapply after three timeouts to reset the run.

With Node 24 and npm, run `npm ci` and `npm run dev -- --port 5176`. Open http://localhost:5176. Play starts automatically.

- `npm test` checks scoring, HR, transitions and pour recovery.
- With the dev server running and Chrome installed, `node phone.mjs` exercises touch and mouse input and saves phone screenshots under `test-results/`.
- `npm run build` checks TypeScript and creates a self-contained `dist/` with relative paths. Run `npm run preview` to serve it. For itch.io, zip the contents with index.html at the root.

Press Start 2P is bundled locally under the [SIL Open Font License](public/font-license.txt).
