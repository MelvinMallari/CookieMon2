import type { Direction, Position } from '../types';
import type { GameMap } from '../core/Map';
import { TILE_SIZE, COOKIE_MON_SPEED, PLAYER_START, TUNNEL_ROW } from '../config';

export class Player {
  row: number;
  col: number;
  x: number;
  y: number;
  targetX: number | null = null;
  targetY: number | null = null;
  direction: Direction | null = null;
  nextDirection: Direction | null = null;
  lastDirection: Direction = 'right';
  private readonly speed = COOKIE_MON_SPEED;

  constructor(private map: GameMap) {
    this.row = PLAYER_START.row;
    this.col = PLAYER_START.col;
    const center = map.gridCenter(this.row, this.col);
    this.x = center.x;
    this.y = center.y;
  }

  setNextDirection(dir: Direction): void {
    this.nextDirection = dir;
  }

  reset(): void {
    this.row = PLAYER_START.row;
    this.col = PLAYER_START.col;
    const center = this.map.gridCenter(this.row, this.col);
    this.x = center.x;
    this.y = center.y;
    this.direction = null;
    this.nextDirection = null;
    this.targetX = null;
    this.targetY = null;
  }

  update(deltaTime: number): { ateDot: boolean; atePowerPellet: boolean; score: number } {
    let result = { ateDot: false, atePowerPellet: false, score: 0 };

    // Try to start moving if not moving and a direction is queued
    if (
      !this.direction &&
      this.nextDirection &&
      this.map.canMove(this.row, this.col, this.nextDirection)
    ) {
      this.direction = this.nextDirection;
      this.nextDirection = null;
      this.setTarget();
    }

    // Move toward target if set
    if (this.targetX !== null && this.targetY !== null) {
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const step = this.speed * deltaTime;

      // Handle tunnel wrapping
      if (this.row === TUNNEL_ROW && this.direction) {
        if (this.direction === 'left' && this.col <= 0) {
          this.col = this.map.cols - 1;
          const center = this.map.gridCenter(this.row, this.col);
          this.x = center.x;
          this.y = center.y;
          this.setTarget();
          return result;
        }
        if (this.direction === 'right' && this.col >= this.map.cols - 1) {
          this.col = 0;
          const center = this.map.gridCenter(this.row, this.col);
          this.x = center.x;
          this.y = center.y;
          this.setTarget();
          return result;
        }
      }

      if (step >= dist) {
        // Snap to target
        this.x = this.targetX;
        this.y = this.targetY;

        // Update grid coordinates
        if (this.direction) {
          const next = this.map.getNextCell(this.row, this.col, this.direction);
          this.row = next.row;
          this.col = next.col;
        }

        // Eat dot or pellet
        const tile = this.map.getTile(this.row, this.col);
        if (tile === 2) {
          this.map.setTile(this.row, this.col, 0);
          result = { ateDot: true, atePowerPellet: false, score: 10 };
        } else if (tile === 3) {
          this.map.setTile(this.row, this.col, 0);
          result = { ateDot: true, atePowerPellet: true, score: 50 };
        }

        // Check buffered direction
        if (this.nextDirection && this.map.canMove(this.row, this.col, this.nextDirection)) {
          this.direction = this.nextDirection;
          this.nextDirection = null;
        } else if (this.direction && !this.map.canMove(this.row, this.col, this.direction)) {
          this.direction = null;
          this.targetX = null;
          this.targetY = null;
          return result;
        }
        this.setTarget();
      } else {
        this.x += (dx / dist) * step;
        this.y += (dy / dist) * step;
      }
    }

    return result;
  }

  private setTarget(): void {
    if (!this.direction) return;

    if (this.map.canMove(this.row, this.col, this.direction)) {
      const next = this.map.getNextCell(this.row, this.col, this.direction);
      this.targetX = next.col * TILE_SIZE + TILE_SIZE / 2;
      this.targetY = next.row * TILE_SIZE + TILE_SIZE / 2;
      this.lastDirection = this.direction;
    } else {
      this.targetX = null;
      this.targetY = null;
    }
  }

  getPosition(): Position {
    return { row: this.row, col: this.col };
  }

  getPixelPosition(): { x: number; y: number } {
    return { x: this.x, y: this.y };
  }

  getCurrentDirection(): Direction {
    return this.direction ?? this.lastDirection;
  }
}
