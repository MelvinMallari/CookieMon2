# CookiMon2

A Pac-Man style game built with TypeScript and Vite.

## How to Run

```bash
npm run dev
```

Then open http://localhost:5173 in your browser.

## Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── main.ts              # Entry point
├── Game.ts              # Main game orchestrator
├── config.ts            # Constants and configuration
├── types.ts             # TypeScript types
├── core/
│   ├── Map.ts           # Maze data and utilities
│   ├── Input.ts         # Keyboard handler
│   └── Pathfinding.ts   # A* algorithm
├── entities/
│   ├── Player.ts        # CookieMon class
│   └── Ghost.ts         # Ghost AI
└── rendering/
    ├── Renderer.ts      # Main renderer
    ├── MapRenderer.ts   # Wall and dot drawing
    └── EntityRenderer.ts # Player and ghost drawing
```
