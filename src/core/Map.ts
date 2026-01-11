import { Tile, type Position, type Direction, type TileType } from '../types';
import { TILE_SIZE, TUNNEL_ROW, SCORE_DOT, SCORE_POWER_PELLET } from '../config';

const MAZE_LAYOUT: TileType[][] = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1],
  [1, 3, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 3, 1],
  [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 1],
  [1, 2, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 1],
  [1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0, 1, 2, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 2, 1, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
  [1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0],
  [1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
  [1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1],
  [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1],
  [1, 3, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 0, 0, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 3, 1],
  [1, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1],
  [1, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1],
  [1, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1],
  [1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

export class GameMap {
  private tiles: TileType[][];
  private dotCount: number;
  readonly rows: number;
  readonly cols: number;

  constructor() {
    this.rows = MAZE_LAYOUT.length;
    this.cols = MAZE_LAYOUT[0].length;
    this.tiles = this.copyLayout();
    this.dotCount = this.countDots();
  }

  private copyLayout(): TileType[][] {
    return MAZE_LAYOUT.map(row => [...row]);
  }

  private countDots(): number {
    let count = 0;
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        const tile = this.tiles[row][col];
        if (tile === Tile.DOT || tile === Tile.POWER_PELLET) count++;
      }
    }
    return count;
  }

  reset(): void {
    this.tiles = this.copyLayout();
    this.dotCount = this.countDots();
  }

  getTile(row: number, col: number): TileType {
    if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) {
      return Tile.WALL; // Treat out of bounds as wall
    }
    return this.tiles[row][col];
  }

  setTile(row: number, col: number, value: TileType): void {
    if (row >= 0 && row < this.rows && col >= 0 && col < this.cols) {
      this.tiles[row][col] = value;
    }
  }

  isWall(row: number, col: number): boolean {
    return this.getTile(row, col) === Tile.WALL;
  }

  canMove(row: number, col: number, direction: Direction): boolean {
    const next = this.getNextCell(row, col, direction);
    const tile = this.getTile(next.row, next.col);
    return tile !== Tile.WALL;
  }

  getNextCell(row: number, col: number, direction: Direction): Position {
    let nextRow = row;
    let nextCol = col;

    switch (direction) {
      case 'up':
        nextRow = row - 1;
        break;
      case 'down':
        nextRow = row + 1;
        break;
      case 'left':
        nextCol = col - 1;
        break;
      case 'right':
        nextCol = col + 1;
        break;
    }

    // Handle tunnel wrapping
    if (nextRow === TUNNEL_ROW) {
      if (nextCol < 0) nextCol = this.cols - 1;
      if (nextCol >= this.cols) nextCol = 0;
    }

    return { row: nextRow, col: nextCol };
  }

  gridCenter(row: number, col: number): { x: number; y: number } {
    return {
      x: col * TILE_SIZE + TILE_SIZE / 2,
      y: row * TILE_SIZE + TILE_SIZE / 2,
    };
  }

  /**
   * Checks if movement from currentCol to nextCol is a tunnel wrap.
   */
  isTunnelWrap(currentCol: number, nextCol: number): boolean {
    return Math.abs(nextCol - currentCol) > 1;
  }

  /**
   * Returns the off-screen X target for smooth tunnel traversal.
   */
  getTunnelTargetX(direction: Direction): number {
    if (direction === 'left') {
      return -TILE_SIZE / 2;
    }
    return this.cols * TILE_SIZE + TILE_SIZE / 2;
  }

  eatDot(row: number, col: number): { score: number; isPowerPellet: boolean } {
    const tile = this.getTile(row, col);
    if (tile === Tile.DOT) {
      this.setTile(row, col, Tile.EMPTY);
      this.dotCount--;
      return { score: SCORE_DOT, isPowerPellet: false };
    }
    if (tile === Tile.POWER_PELLET) {
      this.setTile(row, col, Tile.EMPTY);
      this.dotCount--;
      return { score: SCORE_POWER_PELLET, isPowerPellet: true };
    }
    return { score: 0, isPowerPellet: false };
  }

  hasDotsRemaining(): boolean {
    return this.dotCount > 0;
  }

  getAllTiles(): TileType[][] {
    return this.tiles;
  }
}
