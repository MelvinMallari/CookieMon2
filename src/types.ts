export type Position = { row: number; col: number };
export type PixelPosition = { x: number; y: number };
export type Direction = 'up' | 'down' | 'left' | 'right';
export const Tile = {
  EMPTY: 0,
  WALL: 1,
  DOT: 2,
  POWER_PELLET: 3,
} as const;

export type TileType = (typeof Tile)[keyof typeof Tile];
export type GhostName = 'blinky' | 'pinky' | 'inky' | 'clyde';

export type GhostConfig = {
  name: GhostName;
  color: string;
  scatterTarget: Position;
  speed: number;
  startPosition: Position;
  startDirection: Direction;
};

export type GameState = {
  score: number;
  lives: number;
  powerMode: boolean;
  powerModeTime: number;
  gameRunning: boolean;
};
