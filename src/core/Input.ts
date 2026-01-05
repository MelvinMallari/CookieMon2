import type { Direction } from '../types';

export class InputHandler {
  private nextDirection: Direction | null = null;

  constructor() {
    this.handleKeyDown = this.handleKeyDown.bind(this);
    document.addEventListener('keydown', this.handleKeyDown);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    switch (e.key) {
      case 'ArrowUp':
        this.nextDirection = 'up';
        break;
      case 'ArrowDown':
        this.nextDirection = 'down';
        break;
      case 'ArrowLeft':
        this.nextDirection = 'left';
        break;
      case 'ArrowRight':
        this.nextDirection = 'right';
        break;
    }
  }

  getNextDirection(): Direction | null {
    return this.nextDirection;
  }

  consumeDirection(): Direction | null {
    const dir = this.nextDirection;
    this.nextDirection = null;
    return dir;
  }

  clearDirection(): void {
    this.nextDirection = null;
  }

  destroy(): void {
    document.removeEventListener('keydown', this.handleKeyDown);
  }
}
