import type { GameMap } from '../core/Map';
import { TILE_SIZE, COLORS } from '../config';

export class MapRenderer {
  constructor(
    private ctx: CanvasRenderingContext2D,
    private map: GameMap
  ) {}

  draw(animationFrame: number): void {
    const tiles = this.map.getAllTiles();

    for (let row = 0; row < tiles.length; row++) {
      for (let col = 0; col < tiles[row].length; col++) {
        const tile = tiles[row][col];

        if (tile === 1) {
          this.drawWallTile(row, col);
        } else if (tile === 2) {
          this.drawDot(row, col);
        } else if (tile === 3) {
          this.drawPowerPellet(row, col, animationFrame);
        }
      }
    }
  }

  private drawWallTile(row: number, col: number): void {
    const x = col * TILE_SIZE;
    const y = row * TILE_SIZE;
    const r = 12;

    const roundTL = !this.map.isWall(row - 1, col) && !this.map.isWall(row, col - 1);
    const roundTR = !this.map.isWall(row - 1, col) && !this.map.isWall(row, col + 1);
    const roundBR = !this.map.isWall(row + 1, col) && !this.map.isWall(row, col + 1);
    const roundBL = !this.map.isWall(row + 1, col) && !this.map.isWall(row, col - 1);

    this.ctx.fillStyle = COLORS.wall;
    this.ctx.beginPath();
    this.ctx.moveTo(x + (roundTL ? r : 0), y);
    this.ctx.lineTo(x + TILE_SIZE - (roundTR ? r : 0), y);

    if (roundTR) {
      this.ctx.quadraticCurveTo(x + TILE_SIZE, y, x + TILE_SIZE, y + r);
    } else {
      this.ctx.lineTo(x + TILE_SIZE, y);
    }

    this.ctx.lineTo(x + TILE_SIZE, y + TILE_SIZE - (roundBR ? r : 0));

    if (roundBR) {
      this.ctx.quadraticCurveTo(x + TILE_SIZE, y + TILE_SIZE, x + TILE_SIZE - r, y + TILE_SIZE);
    } else {
      this.ctx.lineTo(x + TILE_SIZE, y + TILE_SIZE);
    }

    this.ctx.lineTo(x + (roundBL ? r : 0), y + TILE_SIZE);

    if (roundBL) {
      this.ctx.quadraticCurveTo(x, y + TILE_SIZE, x, y + TILE_SIZE - r);
    } else {
      this.ctx.lineTo(x, y + TILE_SIZE);
    }

    this.ctx.lineTo(x, y + (roundTL ? r : 0));

    if (roundTL) {
      this.ctx.quadraticCurveTo(x, y, x + r, y);
    } else {
      this.ctx.lineTo(x, y);
    }

    this.ctx.closePath();
    this.ctx.fill();
  }

  private drawDot(row: number, col: number): void {
    this.ctx.fillStyle = COLORS.dot;
    this.ctx.beginPath();
    this.ctx.arc(
      col * TILE_SIZE + TILE_SIZE / 2,
      row * TILE_SIZE + TILE_SIZE / 2,
      TILE_SIZE / 8,
      0,
      Math.PI * 2
    );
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
