import type { Position, Direction } from '../types';
import type { GameMap } from './Map';

/**
 * A* pathfinding node storing position, costs, and path history.
 * - g: cost from start to this node
 * - h: heuristic estimate from this node to target
 * - f (implicit): g + h, used to prioritize which nodes to explore
 */
type PathNode = {
  row: number;
  col: number;
  g: number;
  h: number;
  parent: PathNode | null;
  move: Direction | null;
};

export const DIRECTIONS: Direction[] = ['up', 'down', 'left', 'right'];

/** Manhattan distance heuristic - admissible for grid movement (never overestimates) */
function manhattanDistance(pos: Position, target: Position): number {
  return Math.abs(pos.row - target.row) + Math.abs(pos.col - target.col);
}

/**
 * A* pathfinding algorithm - finds shortest path from start to target.
 * Returns array of directions to follow, or null if no path exists.
 */
export function computePath(
  map: GameMap,
  start: Position,
  target: Position,
  avoidReverse: Direction | null = null
): Direction[] | null {
  // openSet: nodes to explore, sorted by f-score (g + h)
  // closedSet: already-explored positions (prevents revisiting)
  const openSet: PathNode[] = [
    { row: start.row, col: start.col, g: 0, h: manhattanDistance(start, target), parent: null, move: null },
  ];
  const closedSet = new Set<string>();

  while (openSet.length > 0) {
    // Pick node with lowest f-score (most promising path)
    openSet.sort((a, b) => a.g + a.h - (b.g + b.h));
    const current = openSet.shift()!;

    // Goal reached - reconstruct path by walking parent chain
    if (current.row === target.row && current.col === target.col) {
      return reconstructPath(current);
    }

    closedSet.add(`${current.row},${current.col}`);

    // Explore all valid neighboring cells
    for (const dir of DIRECTIONS) {
      if (current.parent === null && avoidReverse === dir) continue;
      if (!map.canMove(current.row, current.col, dir)) continue;

      const next = map.getNextCell(current.row, current.col, dir);
      const key = `${next.row},${next.col}`;

      if (closedSet.has(key)) continue;

      const tentativeG = current.g + 1;
      const existing = openSet.find(n => n.row === next.row && n.col === next.col);

      if (!existing) {
        // New node - add to open set
        openSet.push({
          row: next.row,
          col: next.col,
          g: tentativeG,
          h: manhattanDistance(next, target),
          parent: current,
          move: dir,
        });
      } else if (tentativeG < existing.g) {
        // Found better path to existing node - update it
        existing.g = tentativeG;
        existing.parent = current;
        existing.move = dir;
      }
    }
  }

  return null; // No path exists
}

/** Walk parent chain from goal to start, collecting moves, then reverse for correct order */
function reconstructPath(node: PathNode): Direction[] {
  const path: Direction[] = [];
  let current: PathNode | null = node;

  while (current !== null && current.move !== null) {
    path.push(current.move);
    current = current.parent;
  }

  return path.reverse();
}

/** Returns the opposite direction (used for ghost AI to avoid 180-degree turns) */
export function getOppositeDirection(dir: Direction): Direction {
  switch (dir) {
    case 'up': return 'down';
    case 'down': return 'up';
    case 'left': return 'right';
    case 'right': return 'left';
  }
}
