import type { CellType, Coord, MazeGrid } from '../types/maze';

export const DIRECTIONS: readonly Coord[] = [
  { row: -1, col: 0 }, // Up
  { row: 0, col: 1 },  // Right
  { row: 1, col: 0 },  // Down
  { row: 0, col: -1 }, // Left
] as const;

export function coordToKey(row: number, col: number, cols: number): number {
  return row * cols + col;
}

export function keyToCoord(key: number, cols: number): Coord {
  return {
    row: Math.floor(key / cols),
    col: key % cols,
  };
}

export function manhattanDistance(a: Coord, b: Coord): number {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

export function isInBounds(grid: Pick<MazeGrid, 'rows' | 'cols'>, row: number, col: number): boolean {
  return row >= 0 && row < grid.rows && col >= 0 && col < grid.cols;
}

export function isWalkable(grid: MazeGrid, row: number, col: number): boolean {
  return isInBounds(grid, row, col) && grid.cells[row][col] !== 'wall';
}

export function createEmptyGrid(
  rows: number,
  cols: number,
  start: Coord = { row: 1, col: 1 },
  goal: Coord = { row: rows - 2, col: cols - 2 }
): MazeGrid {
  const cells: CellType[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 'path' as CellType)
  );
  cells[start.row][start.col] = 'start';
  cells[goal.row][goal.col] = 'goal';

  return {
    rows,
    cols,
    cells,
    start: { ...start },
    goal: { ...goal },
  };
}

export function cloneGrid(grid: MazeGrid): MazeGrid {
  return {
    rows: grid.rows,
    cols: grid.cols,
    cells: grid.cells.map((row) => [...row]),
    start: { ...grid.start },
    goal: { ...grid.goal },
  };
}

/**
 * Returns an updated copy of the grid while strictly preserving the invariant
 * that there is always exactly one 'start' cell and one 'goal' cell.
 */
export function setCell(
  grid: MazeGrid,
  row: number,
  col: number,
  type: CellType
): MazeGrid {
  if (!isInBounds(grid, row, col)) {
    return grid;
  }

  const currentType = grid.cells[row][col];
  if (currentType === type) {
    return grid;
  }

  const isStartCell = row === grid.start.row && col === grid.start.col;
  const isGoalCell = row === grid.goal.row && col === grid.goal.col;

  // Never erase Start or Goal directly by painting wall/path or overwriting one with the other
  if (isStartCell || isGoalCell) {
    return grid;
  }

  const next = cloneGrid(grid);

  if (type === 'start') {
    next.cells[next.start.row][next.start.col] = 'path';
    next.start = { row, col };
    next.cells[row][col] = 'start';
    return next;
  }

  if (type === 'goal') {
    next.cells[next.goal.row][next.goal.col] = 'path';
    next.goal = { row, col };
    next.cells[row][col] = 'goal';
    return next;
  }

  next.cells[row][col] = type;
  return next;
}

export function countWalls(grid: MazeGrid): number {
  let count = 0;
  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.cols; c++) {
      if (grid.cells[r][c] === 'wall') {
        count++;
      }
    }
  }
  return count;
}

export function clearWalls(grid: MazeGrid): MazeGrid {
  return createEmptyGrid(grid.rows, grid.cols, grid.start, grid.goal);
}
