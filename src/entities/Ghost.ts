import type { Direction, Position, GhostName, GhostConfig } from '../types';
import type { GameMap } from '../core/Map';
import type { Player } from './Player';
import { COOKIE_MON_SPEED, PINKY_LOOKAHEAD, INKY_LOOKAHEAD, CLYDE_SCATTER_DISTANCE } from '../config';
import { computePath, getOppositeDirection, DIRECTIONS } from '../core/Pathfinding';

export class Ghost {
  readonly name: GhostName;
  readonly color: string;
  readonly scatterTarget: Position;
  readonly speedMultiplier: number;
  private readonly startPosition: Position;
  private readonly startDirection: Direction;

  row!: number;
  col!: number;
  x!: number;
  y!: number;
  targetX: number | null = null;
  targetY: number | null = null;
  direction: Direction;

  constructor(
    config: GhostConfig,
    private map: GameMap
  ) {
    this.name = config.name;
    this.color = config.color;
    this.scatterTarget = config.scatterTarget;
    this.speedMultiplier = config.speed;
    this.startPosition = config.startPosition;
    this.startDirection = config.startDirection;

    this.direction = config.startDirection;
    this.initializePosition();
  }

  private initializePosition(): void {
    this.row = this.startPosition.row;
    this.col = this.startPosition.col;
    const center = this.map.gridCenter(this.row, this.col);
    this.x = center.x;
    this.y = center.y;
    this.targetX = null;
    this.targetY = null;
  }

  reset(): void {
    this.direction = this.startDirection;
    this.initializePosition();
  }

  update(deltaTime: number, player: Player, powerMode: boolean, blinky?: Ghost): void {
    if (this.targetX === null || this.targetY === null) {
      this.chooseDirection(player, powerMode, blinky);
      this.setTarget();
    }

    if (this.targetX !== null && this.targetY !== null) {
      const ghostSpeed = COOKIE_MON_SPEED * this.speedMultiplier;
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const step = ghostSpeed * deltaTime;

      if (step >= dist) {
        this.x = this.targetX;
        this.y = this.targetY;
        const prevCol = this.col;
        const next = this.map.getNextCell(this.row, this.col, this.direction);
        this.row = next.row;
        this.col = next.col;

        if (this.map.isTunnelWrap(prevCol, this.col)) {
          const center = this.map.gridCenter(this.row, this.col);
          this.x = center.x;
          this.y = center.y;
        }

        this.chooseDirection(player, powerMode, blinky);
        this.setTarget();
      } else {
        this.x += (dx / dist) * step;
        this.y += (dy / dist) * step;
      }
    }
  }

  private chooseDirection(player: Player, powerMode: boolean, blinky?: Ghost): void {
    const playerPos = player.getPosition();
    const playerDir = player.getCurrentDirection();

    if (!powerMode) {
      const target = this.getChaseTarget(playerPos, playerDir, blinky);
      const path = computePath(
        this.map,
        { row: this.row, col: this.col },
        target,
        getOppositeDirection(this.direction)
      );

      if (path && path.length > 0) {
        this.direction = path[0];
      } else {
        this.fallbackDirection();
      }
    } else {
      this.fleeFromPlayer(playerPos);
    }

    this.targetX = null;
    this.targetY = null;
  }

  /** Calculates chase target based on ghost personality */
  private getChaseTarget(playerPos: Position, playerDir: Direction, blinky?: Ghost): Position {
    switch (this.name) {
      // Blinky (red): Direct chase - always targets player's current position
      case 'blinky':
        return playerPos;

      // Pinky (pink): Ambush - targets 4 cells ahead of player's direction
      case 'pinky': {
        let target = { ...playerPos };
        for (let i = 0; i < PINKY_LOOKAHEAD; i++) {
          const ahead = this.map.getNextCell(target.row, target.col, playerDir);
          target = ahead;
        }
        return target;
      }

      // Inky (cyan): Flank - targets position that mirrors Blinky across a point ahead of player
      case 'inky': {
        let target = { ...playerPos };
        for (let i = 0; i < INKY_LOOKAHEAD; i++) {
          const ahead = this.map.getNextCell(target.row, target.col, playerDir);
          target = ahead;
        }
        if (blinky) {
          // Double the vector from Blinky to the target point
          target = {
            row: target.row + (target.row - blinky.row),
            col: target.col + (target.col - blinky.col),
          };
        }
        return target;
      }

      // Clyde (orange): Shy - chases when far, but retreats to corner when within 8 tiles
      case 'clyde': {
        const distance = Math.abs(this.row - playerPos.row) + Math.abs(this.col - playerPos.col);
        if (distance > CLYDE_SCATTER_DISTANCE) {
          return playerPos;
        }
        return this.scatterTarget;
      }

      default:
        return {
          row: Math.floor(Math.random() * this.map.rows),
          col: Math.floor(Math.random() * this.map.cols),
        };
    }
  }

  private getValidDirections(): Direction[] {
    return DIRECTIONS.filter(dir => this.map.canMove(this.row, this.col, dir));
  }

  private fleeFromPlayer(playerPos: Position): void {
    const possible = this.getValidDirections();

    if (possible.length > 1) {
      const distances = possible.map(dir => {
        const next = this.map.getNextCell(this.row, this.col, dir);
        return Math.abs(next.row - playerPos.row) + Math.abs(next.col - playerPos.col);
      });
      const maxDistance = Math.max(...distances);
      this.direction = possible[distances.indexOf(maxDistance)];
    } else if (possible.length > 0) {
      this.direction = possible[0];
    }
  }

  private fallbackDirection(): void {
    let possible = this.getValidDirections();
    if (possible.length > 1) {
      possible = possible.filter(dir => dir !== getOppositeDirection(this.direction));
    }
    this.direction = possible[Math.floor(Math.random() * possible.length)];
  }

  private setTarget(): void {
    if (this.map.canMove(this.row, this.col, this.direction)) {
      const next = this.map.getNextCell(this.row, this.col, this.direction);
      const center = this.map.gridCenter(next.row, next.col);
      const isTunnelWrap = this.map.isTunnelWrap(this.col, next.col);

      this.targetX = isTunnelWrap ? this.map.getTunnelTargetX(this.direction) : center.x;
      this.targetY = center.y;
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
}
