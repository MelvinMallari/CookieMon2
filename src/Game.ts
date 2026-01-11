import { GameMap } from './core/Map';
import { InputHandler } from './core/Input';
import { Player } from './entities/Player';
import { Ghost } from './entities/Ghost';
import { Renderer } from './rendering/Renderer';
import { GHOST_CONFIGS, POWER_MODE_DURATION, TILE_SIZE, PLAYER_START, COLLISION_RADIUS, SCORE_GHOST } from './config';

export class Game {
  private map: GameMap;
  private input: InputHandler;
  private player: Player;
  private ghosts: Ghost[];
  private blinkyGhost: Ghost;
  private renderer: Renderer;

  private score = 0;
  private lives = 3;
  private powerModeTime = 0;
  private gameRunning = false;
  private lastTime = 0;
  private animationFrame = 0;

  private get powerMode(): boolean {
    return this.powerModeTime > 0;
  }

  private scoreElement: HTMLElement | null;
  private livesElement: HTMLElement | null;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get 2D context');

    this.map = new GameMap();
    this.input = new InputHandler();
    this.player = new Player(this.map);
    this.ghosts = GHOST_CONFIGS.map(config => new Ghost(config, this.map));
    this.blinkyGhost = this.ghosts.find(g => g.name === 'blinky')!;
    this.renderer = new Renderer(ctx, canvas, this.map);

    this.scoreElement = document.getElementById('score');
    this.livesElement = document.getElementById('lives');

    // Remove dot from player starting position
    this.map.setTile(PLAYER_START.row, PLAYER_START.col, 0);
  }

  start(): void {
    this.score = 0;
    this.lives = 3;
    this.powerModeTime = 0;
    this.gameRunning = true;
    this.lastTime = 0;
    this.animationFrame = 0;

    this.map.reset();
    this.map.setTile(PLAYER_START.row, PLAYER_START.col, 0);
    this.player.reset();
    this.ghosts.forEach(ghost => ghost.reset());
    this.input.clearDirection();

    this.updateUI();
    requestAnimationFrame(this.gameLoop.bind(this));
  }

  private gameLoop(timestamp: number): void {
    if (!this.gameRunning) return;

    if (!this.lastTime) this.lastTime = timestamp;
    const deltaTime = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;

    this.update(deltaTime);
    this.draw();

    requestAnimationFrame(this.gameLoop.bind(this));
  }

  private update(deltaTime: number): void {
    this.animationFrame++;

    // Handle power mode timer
    if (this.powerModeTime > 0) {
      this.powerModeTime -= deltaTime * 1000;
    }

    // Handle input
    const nextDir = this.input.getNextDirection();
    if (nextDir) {
      this.player.setNextDirection(nextDir);
    }

    // Update player
    const result = this.player.update(deltaTime);
    if (result.score > 0) {
      this.score += result.score;
      this.updateUI();
    }
    if (result.atePowerPellet) {
      this.powerModeTime = POWER_MODE_DURATION;
    }

    // Update ghosts
    this.ghosts.forEach(ghost => {
      ghost.update(deltaTime, this.player, this.powerMode, this.blinkyGhost);
    });

    // Check collisions
    this.checkCollisions();

    // Check win
    if (!this.map.hasDotsRemaining()) {
      this.gameWin();
    }
  }

  private checkCollisions(): void {
    const playerPos = this.player.getPixelPosition();

    for (const ghost of this.ghosts) {
      const ghostPos = ghost.getPixelPosition();
      const dx = ghostPos.x - playerPos.x;
      const dy = ghostPos.y - playerPos.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < TILE_SIZE * COLLISION_RADIUS) {
        if (this.powerMode) {
          this.score += SCORE_GHOST;
          this.updateUI();
          ghost.reset();
        } else {
          this.lives--;
          this.updateUI();
          if (this.lives <= 0) {
            this.gameOver();
            return;
          }
          this.resetPositions();
        }
      }
    }
  }

  private resetPositions(): void {
    this.player.reset();
    this.ghosts.forEach(ghost => ghost.reset());
    this.input.clearDirection();
  }

  private gameOver(): void {
    this.gameRunning = false;
    alert('Game Over!');
  }

  private gameWin(): void {
    this.gameRunning = false;
    alert('You Win!');
  }

  private updateUI(): void {
    if (this.scoreElement) this.scoreElement.textContent = String(this.score);
    if (this.livesElement) this.livesElement.textContent = String(this.lives);
  }

  private draw(): void {
    this.renderer.draw(this.player, this.ghosts, this.powerMode, this.animationFrame);
  }
}
