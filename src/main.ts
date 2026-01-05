import { Game } from './Game';

const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
const startButton = document.getElementById('startButton');

if (!canvas) {
  throw new Error('Canvas element not found');
}

const game = new Game(canvas);

startButton?.addEventListener('click', () => {
  game.start();
});
