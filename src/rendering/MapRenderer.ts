import type { GameMap } from '../core/Map';
import { TILE_SIZE, COLORS } from '../config';

export class MapRenderer {
  private wallCache: HTMLCanvasElement | null = null;
  private wallCacheCtx: CanvasRenderingContext2D | null = null;

  constructor(
    private ctx: CanvasRenderingContext2D,
    private map: GameMap
  ) {
    this.initWallCache();
  }

  private initWallCache(): void {
    this.wallCache = document.createElement('canvas');
    this.wallCache.width = this.map.cols * TILE_SIZE;
    this.wallCache.height = this.map.rows * TILE_SIZE;

    const ctx = this.wallCache.getContext('2d');
    if (!ctx) {
      console.error('Failed to create wall cache context');
      return;
    }

    this.wallCacheCtx = ctx;
    this.renderWallsToCache();
  }

  private renderWallsToCache(): void {
    if (!this.wallCacheCtx || !this.wallCache) return;

    this.wallCacheCtx.clearRect(0, 0, this.wallCache.width, this.wallCache.height);

    const tiles = this.map.getAllTiles();

    for (let row = 0; row < tiles.length; row++) {
      for (let col = 0; col < tiles[row].length; col++) {
        if (tiles[row][col] === 1) {
          this.drawWallTileToContext(this.wallCacheCtx, row, col);
        }
      }
    }
  }

  private drawWallTileToContext(ctx: CanvasRenderingContext2D, row: number, col: number): void {
    const x = col * TILE_SIZE;
    const y = row * TILE_SIZE;
    const r = 12;

    const roundTL = !this.map.isWall(row - 1, col) && !this.map.isWall(row, col - 1);
    const roundTR = !this.map.isWall(row - 1, col) && !this.map.isWall(row, col + 1);
    const roundBR = !this.map.isWall(row + 1, col) && !this.map.isWall(row, col + 1);
    const roundBL = !this.map.isWall(row + 1, col) && !this.map.isWall(row, col - 1);

    ctx.fillStyle = COLORS.wall;
    ctx.beginPath();
    ctx.moveTo(x + (roundTL ? r : 0), y);
    ctx.lineTo(x + TILE_SIZE - (roundTR ? r : 0), y);

    if (roundTR) {
      ctx.quadraticCurveTo(x + TILE_SIZE, y, x + TILE_SIZE, y + r);
    } else {
      ctx.lineTo(x + TILE_SIZE, y);
    }

    ctx.lineTo(x + TILE_SIZE, y + TILE_SIZE - (roundBR ? r : 0));

    if (roundBR) {
      ctx.quadraticCurveTo(x + TILE_SIZE, y + TILE_SIZE, x + TILE_SIZE - r, y + TILE_SIZE);
    } else {
      ctx.lineTo(x + TILE_SIZE, y + TILE_SIZE);
    }

    ctx.lineTo(x + (roundBL ? r : 0), y + TILE_SIZE);

    if (roundBL) {
      ctx.quadraticCurveTo(x, y + TILE_SIZE, x, y + TILE_SIZE - r);
    } else {
      ctx.lineTo(x, y + TILE_SIZE);
    }

    ctx.lineTo(x, y + (roundTL ? r : 0));

    if (roundTL) {
      ctx.quadraticCurveTo(x, y, x + r, y);
    } else {
      ctx.lineTo(x, y);
    }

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
          const cx = col * TILE_SIZE + TILE_SIZE / 2;
          const cy = row * TILE_SIZE + TILE_SIZE / 2;
          const radius = TILE_SIZE / 8;

          // Move to start of arc to avoid connecting lines between dots
          this.ctx.moveTo(cx + radius, cy);
          this.ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        }
      }
    }

    this.ctx.fill();
  }

  private drawPowerPellet(row: number, col: number, animationFrame: number): void {
    this.ctx.fillStyle = COLORS.dot;
    const pulseSize = Math.sin(animationFrame * 0.1) * 0.2 + 1;
    this.ctx.beginPath();
    this.ctx.arc(
      col * TILE_SIZE + TILE_SIZE / 2,
      row * TILE_SIZE + TILE_SIZE / 2,
      (TILE_SIZE / 3) * pulseSize,
      0,
      Math.PI * 2
    );
    this.ctx.fill();
  }
}
