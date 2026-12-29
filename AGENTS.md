# Working agreement

- The creator and planner review each feature together. Build the current milestone only. Read docs/DEVELOPMENT_PLAN.md, docs/GAME_DESIGN.md and docs/ART_DIRECTION.md and inspect docs/references/Office-v1.png first.
- Keep implementation in this repo. The sibling Obsidian vault is private planning material. Never stage it, secrets, claim codes or credentials.
- Use TypeScript, Vite and Canvas 2D. Keep timing, scoring and HR separate from task-specific logic. Pass workload and random choices into jobs so future players could receive the same sequence. No multiplayer or backend now.
- Design for portrait touch first, provide mouse parity and test at phone sizes. Package with relative asset paths for itch.io and no runtime network dependencies.
- Group related work into one meaningful commit per tested milestone. No per-file commits. Inspect staged changes and preserve other work. Share the commit, test evidence, play instructions and limitations for review before moving on.
- Keep new design choices visible to the creator. Ask about meaningful forks. No deployment or jam submission as part of implementation.
