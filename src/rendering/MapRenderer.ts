import type { GameMap } from '../core/Map';
import { TILE_SIZE, COLORS } from '../config';

const TWO_PI = Math.PI * 2;
const CORNER_RADIUS = 12;
const HALF_TILE = TILE_SIZE / 2;
const DOT_RADIUS = TILE_SIZE / 8;
const POWER_PELLET_BASE_RADIUS = TILE_SIZE / 3;

export class MapRenderer {
  private wallCache: HTMLCanvasElement | null = null;

  constructor(
    private ctx: CanvasRenderingContext2D,
    private map: GameMap
  ) {
    this.initWallCache();
  }

  private initWallCache(): void {
    const cache = document.createElement('canvas');
    cache.width = this.map.cols * TILE_SIZE;
    cache.height = this.map.rows * TILE_SIZE;

    const cacheCtx = cache.getContext('2d');
    if (!cacheCtx) {
      console.error('Failed to create wall cache context');
      return;
    }

    this.renderWallsToCache(cacheCtx);
    this.wallCache = cache;
  }

  private renderWallsToCache(ctx: CanvasRenderingContext2D): void {
    const tiles = this.map.getAllTiles();

    for (let row = 0; row < tiles.length; row++) {
      for (let col = 0; col < tiles[row].length; col++) {
        if (tiles[row][col] === 1) {
          this.drawWallTile(ctx, row, col);
        }
      }
    }
  }

  private drawWallTile(ctx: CanvasRenderingContext2D, row: number, col: number): void {
    const x = col * TILE_SIZE;
    const y = row * TILE_SIZE;
    const right = x + TILE_SIZE;
    const bottom = y + TILE_SIZE;
    const r = CORNER_RADIUS;

    const hasWallAbove = this.map.isWall(row - 1, col);
    const hasWallBelow = this.map.isWall(row + 1, col);
    const hasWallLeft = this.map.isWall(row, col - 1);
    const hasWallRight = this.map.isWall(row, col + 1);

    const roundTL = !hasWallAbove && !hasWallLeft;
    const roundTR = !hasWallAbove && !hasWallRight;
    const roundBR = !hasWallBelow && !hasWallRight;
    const roundBL = !hasWallBelow && !hasWallLeft;

    ctx.fillStyle = COLORS.wall;
    ctx.beginPath();
    ctx.moveTo(x + (roundTL ? r : 0), y);

    // Top-right corner
    ctx.lineTo(right - (roundTR ? r : 0), y);
    if (roundTR) ctx.quadraticCurveTo(right, y, right, y + r);

    // Bottom-right corner
    ctx.lineTo(right, bottom - (roundBR ? r : 0));
    if (roundBR) ctx.quadraticCurveTo(right, bottom, right - r, bottom);

    // Bottom-left corner
    ctx.lineTo(x + (roundBL ? r : 0), bottom);
    if (roundBL) ctx.quadraticCurveTo(x, bottom, x, bottom - r);

    // Top-left corner
    ctx.lineTo(x, y + (roundTL ? r : 0));
    if (roundTL) ctx.quadraticCurveTo(x, y, x + r, y);

    ctx.closePath();
    ctx.fill();
  }

  draw(animationFrame: number): void {
    // Blit cached walls (single drawImage call instead of ~270 path operations)
    if (this.wallCache) {
      this.ctx.drawImage(this.wallCache, 0, 0);
    }

    // Draw dots batched into a single path
    this.drawAllDots();

    // Draw power pellets (animated, cannot be batched)
    const tiles = this.map.getAllTiles();
    for (let row = 0; row < tiles.length; row++) {
      for (let col = 0; col < tiles[row].length; col++) {
        if (tiles[row][col] === 3) {
          this.drawPowerPellet(row, col, animationFrame);
        }
      }
    }
  }

  private drawAllDots(): void {
    const tiles = this.map.getAllTiles();

    this.ctx.fillStyle = COLORS.dot;
    this.ctx.beginPath();

    for (let row = 0; row < tiles.length; row++) {
      for (let col = 0; col < tiles[row].length; col++) {
        if (tiles[row][col] === 2) {
          const cx = col * TILE_SIZE + HALF_TILE;
          const cy = row * TILE_SIZE + HALF_TILE;

          this.ctx.moveTo(cx + DOT_RADIUS, cy);
          this.ctx.arc(cx, cy, DOT_RADIUS, 0, TWO_PI);
        }
      }
    }

    this.ctx.fill();
  }

  private drawPowerPellet(row: number, col: number, animationFrame: number): void {
    const cx = col * TILE_SIZE + HALF_TILE;
    const cy = row * TILE_SIZE + HALF_TILE;
    const pulseScale = Math.sin(animationFrame * 0.1) * 0.2 + 1;

    this.ctx.fillStyle = COLORS.dot;
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, POWER_PELLET_BASE_RADIUS * pulseScale, 0, TWO_PI);
    this.ctx.fill();
  }
}
