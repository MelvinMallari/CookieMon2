import type { GhostConfig } from './types';

export const TILE_SIZE = 24;
export const MOVEMENT_INTERVAL = 180;
export const COOKIE_MON_SPEED = (TILE_SIZE * 1000) / MOVEMENT_INTERVAL;
export const POWER_MODE_DURATION = 8000;

export const COLORS = {
  cookieMon: '#1E90FF',
  wall: '#51999b',
  dot: '#f0d99d',
} as const;

export const PLAYER_START = {
  row: 23,
  col: 14,
} as const;

/**
 * Ghost configurations - each ghost has unique targeting behavior:
 * - Blinky (red #FF0000): Chases player directly, fastest ghost
 * - Pinky (pink #FFB8FF): Ambushes by targeting 4 cells ahead of player
 * - Inky (cyan #00FFFF): Flanks using Blinky's position as reference
 * - Clyde (orange #FFB852): Chases when far, retreats to corner when close
 */
export const GHOST_CONFIGS: GhostConfig[] = [
  {
    name: 'blinky',
    color: '#FF0000',
    scatterTarget: { row: 5, col: 25 },
    speed: 1,
    startPosition: { row: 14, col: 14 },
    startDirection: 'left',
  },
  {
    name: 'pinky',
    color: '#FFB8FF',
    scatterTarget: { row: 5, col: 2 },
    speed: 0.95,
    startPosition: { row: 14, col: 13 },
    startDirection: 'right',
  },
  {
    name: 'inky',
    color: '#00FFFF',
    scatterTarget: { row: 27, col: 27 },
    speed: 0.9,
    startPosition: { row: 14, col: 15 },
    startDirection: 'up',
  },
  {
    name: 'clyde',
    color: '#FFB852',
    scatterTarget: { row: 27, col: 0 },
    speed: 0.85,
    startPosition: { row: 14, col: 12 },
    startDirection: 'down',
  },
];

export const TUNNEL_ROW = 14;

// Collision
export const COLLISION_RADIUS = 0.7;

// Scoring
export const SCORE_DOT = 10;
export const SCORE_POWER_PELLET = 50;
export const SCORE_GHOST = 200;

// Ghost AI
export const PINKY_LOOKAHEAD = 4;
export const INKY_LOOKAHEAD = 2;
export const CLYDE_SCATTER_DISTANCE = 8;
