import type { GameMap } from '../core/Map';
import type { Player } from '../entities/Player';
import type { Ghost } from '../entities/Ghost';
import { MapRenderer } from './MapRenderer';
import { EntityRenderer } from './EntityRenderer';

export class Renderer {
  private mapRenderer: MapRenderer;
  private entityRenderer: EntityRenderer;

  constructor(
    private ctx: CanvasRenderingContext2D,
    private canvas: HTMLCanvasElement,
    map: GameMap
  ) {
    this.mapRenderer = new MapRenderer(ctx, map);
    this.entityRenderer = new EntityRenderer(ctx);
  }

  draw(player: Player, ghosts: Ghost[], powerMode: boolean, animationFrame: number): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.mapRenderer.draw(animationFrame);
    this.entityRenderer.drawPlayer(player);
    ghosts.forEach(ghost => {
      this.entityRenderer.drawGhost(ghost, powerMode, animationFrame);
    });
  }
}
