import type { Direction } from '../types';

const KEY_TO_DIRECTION: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};

export class InputHandler {
  private nextDirection: Direction | null = null;

  constructor() {
    this.handleKeyDown = this.handleKeyDown.bind(this);
    document.addEventListener('keydown', this.handleKeyDown);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    const direction = KEY_TO_DIRECTION[e.key];
    if (direction) {
      this.nextDirection = direction;
    }
  }

  getNextDirection(): Direction | null {
    return this.nextDirection;
  }

  clearDirection(): void {
    this.nextDirection = null;
  }

  destroy(): void {
    document.removeEventListener('keydown', this.handleKeyDown);
  }
}
