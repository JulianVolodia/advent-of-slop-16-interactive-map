# Interactive map: The Cat on Linden Street

Day 16 of [Advent of AI Slop](https://advent-of-slop.quesma.com): a cartoon point-and-click game on one neighborhood
street and the park at its end. Click things to look at them, pick up what you need, and walk through the gate to
the park. Ada has lost her cat. Find the key, unlock the shed, climb the tree.

## Sources

- No external data, pictures, sounds or fonts. Everything is drawn in SVG in `src/main.ts`. The text falls back to the
  system's "Comic Sans MS" or "Trebuchet MS" font when available.

## How it was made

Built with Claude (Haiku 5.5) in Claude Code, in one session, with no subagents. The scene and the game logic were
written by hand in `src/main.ts`, and `index.html` holds the styling. The page is TypeScript and Vite with no runtime
dependencies. Token usage was not recorded.

## Running it

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build
```
