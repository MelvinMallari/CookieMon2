import type { Direction, Position } from '../types';
import type { GameMap } from '../core/Map';
import { COOKIE_MON_SPEED, PLAYER_START } from '../config';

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

      if (step >= dist) {
        // Snap to target
        this.x = this.targetX;
        this.y = this.targetY;

        // Update grid coordinates
        if (this.direction) {
          const prevCol = this.col;
          const next = this.map.getNextCell(this.row, this.col, this.direction);
          this.row = next.row;
          this.col = next.col;

          if (this.map.isTunnelWrap(prevCol, this.col)) {
            const center = this.map.gridCenter(this.row, this.col);
            this.x = center.x;
            this.y = center.y;
          }
        }

        // Eat dot or pellet
        const eaten = this.map.eatDot(this.row, this.col);
        if (eaten.score > 0) {
          result = { ateDot: true, atePowerPellet: eaten.isPowerPellet, score: eaten.score };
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
      const center = this.map.gridCenter(next.row, next.col);
      const isTunnelWrap = this.map.isTunnelWrap(this.col, next.col);

      this.targetX = isTunnelWrap ? this.map.getTunnelTargetX(this.direction) : center.x;
      this.targetY = center.y;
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
