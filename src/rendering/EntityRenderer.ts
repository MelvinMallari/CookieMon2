import type { Direction } from '../types';
import type { Player } from '../entities/Player';
import type { Ghost } from '../entities/Ghost';
import { TILE_SIZE, COLORS } from '../config';

export class EntityRenderer {
  constructor(private ctx: CanvasRenderingContext2D) {}

  drawPlayer(player: Player): void {
    const { x, y } = player.getPixelPosition();
    const radius = TILE_SIZE / 2 - 2;
    const mouthOpenMax = 0.5;
    const mouthOpenMin = 0.05;

    const mouthAngle =
      mouthOpenMin + (mouthOpenMax - mouthOpenMin) * Math.abs(Math.sin(Date.now() / 150));

    let rotation = 0;
    const currentDirection = player.getCurrentDirection();

    switch (currentDirection) {
      case 'left':
        rotation = Math.PI;
        break;
      case 'up':
        rotation = -Math.PI / 2;
        break;
      case 'down':
        rotation = Math.PI / 2;
        break;
    }

    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.rotate(rotation);

    const startAngle = mouthAngle;
    const endAngle = 2 * Math.PI - mouthAngle;

    this.ctx.beginPath();
    this.ctx.arc(0, 0, radius, startAngle, endAngle, false);
    this.ctx.lineTo(0, 0);
    this.ctx.closePath();
    this.ctx.fillStyle = COLORS.cookieMon;
    this.ctx.fill();

    // Draw eyes
    const eyeOffsetY = -radius / 2;
    const eyeOffsetX = -radius / 3;
    const eyeRadius = radius / 3;
    const pupilRadius = eyeRadius / 2;
    const actualEyeOffsetY = currentDirection === 'left' ? -eyeOffsetY : eyeOffsetY;

    // Left eye
    this.ctx.fillStyle = 'white';
    this.ctx.beginPath();
    this.ctx.arc(eyeOffsetX, actualEyeOffsetY, eyeRadius, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = 'black';
    this.ctx.beginPath();
    this.ctx.arc(eyeOffsetX, actualEyeOffsetY, pupilRadius, 0, Math.PI * 2);
    this.ctx.fill();

    // Right eye
    this.ctx.fillStyle = 'white';
    this.ctx.beginPath();
    this.ctx.arc(-eyeOffsetX, actualEyeOffsetY, eyeRadius, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = 'black';
    this.ctx.beginPath();
    this.ctx.arc(-eyeOffsetX, actualEyeOffsetY, pupilRadius, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.restore();
  }

  drawGhost(ghost: Ghost, powerMode: boolean, animationFrame: number): void {
    const { x, y } = ghost.getPixelPosition();
    const radius = TILE_SIZE / 2 - 2;

    if (powerMode) {
      this.drawVulnerableGhost(x, y, radius, animationFrame);
    } else {
      this.drawNormalGhost(x, y, radius, ghost.color, ghost.direction);
    }
  }

  private drawVulnerableGhost(x: number, y: number, radius: number, animationFrame: number): void {
    // Cookie base
    this.ctx.fillStyle = '#DEB887';
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.strokeStyle = '#DEB887';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    // Chocolate chips
    this.ctx.fillStyle = '#3D1C02';
    const chipRadius = radius / 4;

    const patterns = [
      [
        { x: -0.5, y: -0.5 },
        { x: 0.5, y: -0.5 },
        { x: 0.5, y: 0.5 },
        { x: -0.5, y: 0.5 },
      ],
      [
        { x: -0.6, y: -0.4 },
        { x: 0.6, y: -0.4 },
        { x: 0.6, y: 0.4 },
        { x: -0.6, y: 0.4 },
      ],
    ];

    const pattern = patterns[Math.floor(animationFrame / 30) % 2];

    pattern.forEach(pos => {
      this.ctx.beginPath();
      this.ctx.arc(x + pos.x * radius, y + pos.y * radius, chipRadius, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }

  private drawNormalGhost(
    x: number,
    y: number,
    radius: number,
    color: string,
    direction: Direction
  ): void {
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, Math.PI, 0, false);

    const waveHeight = radius / 4;
    this.ctx.lineTo(x + radius, y + radius - waveHeight);
    this.ctx.lineTo(x + radius - waveHeight, y + radius);
    this.ctx.lineTo(x + radius - waveHeight * 2, y + radius - waveHeight);
    this.ctx.lineTo(x + radius - waveHeight * 3, y + radius);
    this.ctx.lineTo(x - radius + waveHeight * 3, y + radius);
    this.ctx.lineTo(x - radius + waveHeight * 2, y + radius - waveHeight);
    this.ctx.lineTo(x - radius + waveHeight, y + radius);
    this.ctx.lineTo(x - radius, y + radius - waveHeight);
    this.ctx.closePath();
    this.ctx.fill();

    // Eyes
    this.ctx.fillStyle = 'white';
    const eyeRadius = radius / 3;
    const eyeOffsetX = radius / 3;
    const eyeOffsetY = -radius / 5;

    this.ctx.beginPath();
    this.ctx.arc(x - eyeOffsetX, y + eyeOffsetY, eyeRadius, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(x + eyeOffsetX, y + eyeOffsetY, eyeRadius, 0, Math.PI * 2);
    this.ctx.fill();

    // Pupils
    this.ctx.fillStyle = 'black';
    const pupilRadius = eyeRadius / 2;
    let pupilOffsetX = 0;
    let pupilOffsetY = 0;

    switch (direction) {
      case 'left':
        pupilOffsetX = -pupilRadius / 2;
        break;
      case 'right':
        pupilOffsetX = pupilRadius / 2;
        break;
      case 'up':
        pupilOffsetY = -pupilRadius / 2;
        break;
      case 'down':
        pupilOffsetY = pupilRadius / 2;
        break;
    }

    this.ctx.beginPath();
    this.ctx.arc(
      x - eyeOffsetX + pupilOffsetX,
      y + eyeOffsetY + pupilOffsetY,
      pupilRadius,
      0,
      Math.PI * 2
    );
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(
      x + eyeOffsetX + pupilOffsetX,
      y + eyeOffsetY + pupilOffsetY,
      pupilRadius,
      0,
      Math.PI * 2
    );
    this.ctx.fill();
  }
}
