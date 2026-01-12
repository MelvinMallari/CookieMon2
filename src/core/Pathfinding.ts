import type { Position, Direction } from '../types';
import type { GameMap } from './Map';

type PathNode = {
  row: number;
  col: number;
  g: number;
  h: number;
  parent: PathNode | null;
  move: Direction | null;
};

export const DIRECTIONS: Direction[] = ['up', 'down', 'left', 'right'];

function manhattanDistance(pos: Position, target: Position): number {
  return Math.abs(pos.row - target.row) + Math.abs(pos.col - target.col);
}

export function computePath(
  map: GameMap,
  start: Position,
  target: Position,
  avoidReverse: Direction | null = null
): Direction[] | null {
  const openSet: PathNode[] = [
    { row: start.row, col: start.col, g: 0, h: manhattanDistance(start, target), parent: null, move: null },
  ];
  const closedSet = new Set<string>();

  while (openSet.length > 0) {
    openSet.sort((a, b) => a.g + a.h - (b.g + b.h));
    const current = openSet.shift()!;

    if (current.row === target.row && current.col === target.col) {
      return reconstructPath(current);
    }

    closedSet.add(`${current.row},${current.col}`);

    for (const dir of DIRECTIONS) {
      if (current.parent === null && avoidReverse === dir) continue;
      if (!map.canMove(current.row, current.col, dir)) continue;

      const next = map.getNextCell(current.row, current.col, dir);
      const key = `${next.row},${next.col}`;

      if (closedSet.has(key)) continue;

      const tentativeG = current.g + 1;
      const existing = openSet.find(n => n.row === next.row && n.col === next.col);

      if (!existing) {
        openSet.push({
          row: next.row,
          col: next.col,
          g: tentativeG,
          h: manhattanDistance(next, target),
          parent: current,
          move: dir,
        });
      } else if (tentativeG < existing.g) {
        existing.g = tentativeG;
        existing.parent = current;
        existing.move = dir;
      }
    }
  }

  return null;
}

function reconstructPath(node: PathNode): Direction[] {
  const path: Direction[] = [];
  let current: PathNode | null = node;

  while (current !== null && current.move !== null) {
    path.push(current.move);
    current = current.parent;
  }

  return path.reverse();
}

export function getOppositeDirection(dir: Direction): Direction {
  switch (dir) {
    case 'up': return 'down';
    case 'down': return 'up';
    case 'left': return 'right';
    case 'right': return 'left';
  }
}
