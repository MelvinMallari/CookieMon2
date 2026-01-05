export type Position = { row: number; col: number };
export type PixelPosition = { x: number; y: number };
export type Direction = 'up' | 'down' | 'left' | 'right';
export type TileType = 0 | 1 | 2 | 3; // 0=empty, 1=wall, 2=dot, 3=power pellet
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
