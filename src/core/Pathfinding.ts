import type { Position, Direction } from '../types';
import type { GameMap } from './Map';

type PathNode = {
  row: number;
  col: number;
  g: number;
  h: number;
  f: number;
  parent: PathNode | null;
  move: Direction | null;
};

const OPPOSITES: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

export const DIRECTIONS: Direction[] = ['up', 'down', 'left', 'right'];

function heuristic(row: number, col: number, target: Position): number {
  return Math.abs(row - target.row) + Math.abs(col - target.col);
}

export function computePath(
  map: GameMap,
  start: Position,
  target: Position,
  avoidReverse: Direction | null = null
): Direction[] | null {
  const openSet: PathNode[] = [];
  const closedSet = new Set<string>();

  openSet.push({
    row: start.row,
    col: start.col,
    g: 0,
    h: heuristic(start.row, start.col, target),
    f: heuristic(start.row, start.col, target),
    parent: null,
    move: null,
  });

  while (openSet.length > 0) {
    openSet.sort((a, b) => a.f - b.f);
    const current = openSet.shift()!;

    if (current.row === target.row && current.col === target.col) {
      const path: Direction[] = [];
      let node: PathNode | null = current;
      while (node?.parent !== null) {
        if (node.move !== null) {
          path.push(node.move);
        }
        node = node.parent;
      }
      path.reverse();
      return path;
    }

    closedSet.add(`${current.row},${current.col}`);

    for (const dir of DIRECTIONS) {
      if (current.parent === null && avoidReverse && dir === avoidReverse) {
        continue;
      }

      if (!map.canMove(current.row, current.col, dir)) {
        continue;
      }

      const next = map.getNextCell(current.row, current.col, dir);

      if (closedSet.has(`${next.row},${next.col}`)) {
        continue;
      }

      const tentativeG = current.g + 1;
      const existing = openSet.find(n => n.row === next.row && n.col === next.col);

      if (!existing) {
        const h = heuristic(next.row, next.col, target);
        openSet.push({
          row: next.row,
          col: next.col,
          g: tentativeG,
          h,
          f: tentativeG + h,
          parent: current,
          move: dir,
        });
      } else if (tentativeG < existing.g) {
        existing.g = tentativeG;
        existing.f = tentativeG + existing.h;
        existing.parent = current;
        existing.move = dir;
      }
    }
  }

  return null;
}

export function getOppositeDirection(dir: Direction): Direction {
  return OPPOSITES[dir];
}
