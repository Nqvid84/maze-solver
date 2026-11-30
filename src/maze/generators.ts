import { solveBFS } from '../algorithms/bfs';
import type { CellType, Coord, MazeGrid } from '../types/maze';
import { DIRECTIONS, isInBounds } from './gridUtils';

export type RandomFn = () => number;

export function createSeededRng(seed: number): RandomFn {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleInPlace<T>(arr: T[], rng: RandomFn): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

/**
 * Generates a procedural maze using an iterative Recursive Backtracker
 * followed by optional braiding (loop carving).
 *
 * - braidFactor = 0 produces a perfect spanning-tree maze (single unique path).
 * - braidFactor > 0 removes interior separating walls to introduce loops,
 *   allowing BFS, DFS, and A* to diverge in path length and exploration pattern.
 */
export function generateProceduralMaze(
  rows: number,
  cols: number,
  braidFactor = 0.15,
  rng: RandomFn = Math.random
): MazeGrid {
  const cells: CellType[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 'wall' as CellType)
  );

  const start: Coord = { row: 1, col: 1 };
  const goalRow = rows % 2 === 1 ? rows - 2 : rows - 3;
  const goalCol = cols % 2 === 1 ? cols - 2 : cols - 3;
  const goal: Coord = { row: Math.max(1, goalRow), col: Math.max(1, goalCol) };

  const stack: Coord[] = [start];
  cells[start.row][start.col] = 'path';

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const neighbors: Array<{ next: Coord; between: Coord }> = [];

    for (const dir of DIRECTIONS) {
      const nr = current.row + dir.row * 2;
      const nc = current.col + dir.col * 2;
      if (nr > 0 && nr < rows - 1 && nc > 0 && nc < cols - 1 && cells[nr][nc] === 'wall') {
        neighbors.push({
          next: { row: nr, col: nc },
          between: { row: current.row + dir.row, col: current.col + dir.col },
        });
      }
    }

    if (neighbors.length === 0) {
      stack.pop();
    } else {
      const chosen = neighbors[Math.floor(rng() * neighbors.length)];
      cells[chosen.between.row][chosen.between.col] = 'path';
      cells[chosen.next.row][chosen.next.col] = 'path';
      stack.push(chosen.next);
    }
  }

  // Apply braiding (loop carving) when braidFactor > 0
  const clampedBraid = Math.max(0, Math.min(1, braidFactor));
  if (clampedBraid > 0) {
    const deadEndWallKeys = new Set<number>();
    const deadEndWalls: Coord[] = [];
    const otherSeparatingWalls: Coord[] = [];

    // Identify dead-end cells (walkable interior cells with 3 wall neighbors)
    const isDeadEnd = (r: number, c: number): boolean => {
      if (cells[r][c] === 'wall') return false;
      let wallNeighbors = 0;
      for (const dir of DIRECTIONS) {
        const nr = r + dir.row;
        const nc = c + dir.col;
        if (!isInBounds({ rows, cols }, nr, nc) || cells[nr][nc] === 'wall') {
          wallNeighbors++;
        }
      }
      return wallNeighbors >= 3;
    };

    const isSeparatingWall = (r: number, c: number): boolean => {
      if (cells[r][c] !== 'wall') return false;
      const verticalSplit =
        cells[r - 1][c] !== 'wall' &&
        cells[r + 1][c] !== 'wall' &&
        cells[r][c - 1] === 'wall' &&
        cells[r][c + 1] === 'wall';
      const horizontalSplit =
        cells[r][c - 1] !== 'wall' &&
        cells[r][c + 1] !== 'wall' &&
        cells[r - 1][c] === 'wall' &&
        cells[r + 1][c] === 'wall';
      return verticalSplit || horizontalSplit;
    };

    for (let r = 1; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        if (!isSeparatingWall(r, c)) continue;

        const touchesDeadEnd =
          isDeadEnd(r - 1, c) ||
          isDeadEnd(r + 1, c) ||
          isDeadEnd(r, c - 1) ||
          isDeadEnd(r, c + 1);

        if (touchesDeadEnd) {
          deadEndWallKeys.add(r * cols + c);
          deadEndWalls.push({ row: r, col: c });
        } else {
          otherSeparatingWalls.push({ row: r, col: c });
        }
      }
    }

    shuffleInPlace(deadEndWalls, rng);
    shuffleInPlace(otherSeparatingWalls, rng);

    const orderedCandidates = [...deadEndWalls, ...otherSeparatingWalls];
    const wallsToCarve = Math.round(orderedCandidates.length * clampedBraid);

    for (let i = 0; i < wallsToCarve && i < orderedCandidates.length; i++) {
      const w = orderedCandidates[i];
      cells[w.row][w.col] = 'path';
    }
  }

  cells[start.row][start.col] = 'start';
  cells[goal.row][goal.col] = 'goal';

  return {
    rows,
    cols,
    cells,
    start,
    goal,
  };
}

/**
 * Generates an open grid populated with random obstacle walls at the given density.
 * Retries up to 25 times using headless BFS so the generated maze is solvable by default.
 */
export function generateRandomObstacles(
  rows: number,
  cols: number,
  density = 0.3,
  rng: RandomFn = Math.random
): MazeGrid {
  const start: Coord = { row: 1, col: 1 };
  const goal: Coord = { row: rows - 2, col: cols - 2 };
  const clampedDensity = Math.max(0, Math.min(0.8, density));

  let fallbackGrid: MazeGrid | null = null;

  for (let attempt = 0; attempt < 25; attempt++) {
    const cells: CellType[][] = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, (_, c) => {
        if (r === start.row && c === start.col) return 'start';
        if (r === goal.row && c === goal.col) return 'goal';
        return rng() < clampedDensity ? 'wall' : 'path';
      })
    );

    const candidate: MazeGrid = {
      rows,
      cols,
      cells,
      start: { ...start },
      goal: { ...goal },
    };

    fallbackGrid = candidate;

    if (solveBFS(candidate, false).found) {
      return candidate;
    }
  }

  return fallbackGrid!;
}
