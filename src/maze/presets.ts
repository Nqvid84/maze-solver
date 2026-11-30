import type { MazeGrid, PresetId, PresetMeta } from '../types/maze';
import { createSeededRng, generateProceduralMaze } from './generators';
import { createEmptyGrid } from './gridUtils';

export const PRESET_MAZES: readonly PresetMeta[] = [
  {
    id: 'concave-trap',
    name: 'Concave Barrier Trap',
    description:
      'A classic U-shaped pocket obstacle that contrasts A* heuristic guidance, BFS breadth flooding, and DFS deep exploration.',
  },
  {
    id: 'multi-route',
    name: 'Multi-Route Chambers',
    description:
      'Interconnected walled rooms with short central doorways and long perimeter detours, highlighting DFS suboptimality.',
  },
  {
    id: 'classic-labyrinth',
    name: 'Classic Labyrinth',
    description:
      'A fixed, reproducible corridor labyrinth with forks and loops across the entire grid.',
  },
] as const;

function buildConcaveTrap(rows: number, cols: number): MazeGrid {
  const midR = Math.floor(rows / 2);
  const start = { row: midR, col: 2 };
  const goal = { row: midR, col: cols - 3 };
  const grid = createEmptyGrid(rows, cols, start, goal);

  // Outer frame walls for a clean contained arena
  for (let r = 0; r < rows; r++) {
    grid.cells[r][0] = 'wall';
    grid.cells[r][cols - 1] = 'wall';
  }
  for (let c = 0; c < cols; c++) {
    grid.cells[0][c] = 'wall';
    grid.cells[rows - 1][c] = 'wall';
  }

  // Primary C/U-shaped concave pocket facing Start
  const backCol = Math.floor(cols * 0.58);
  const mouthCol = Math.floor(cols * 0.30);
  const topArm = Math.max(2, Math.floor(rows * 0.22));
  const botArm = Math.min(rows - 3, Math.floor(rows * 0.78));

  for (let r = topArm; r <= botArm; r++) {
    grid.cells[r][backCol] = 'wall';
  }
  for (let c = mouthCol; c <= backCol; c++) {
    grid.cells[topArm][c] = 'wall';
    grid.cells[botArm][c] = 'wall';
  }

  // Secondary vertical baffle near Goal with upper & lower openings
  const baffleCol = Math.min(cols - 5, backCol + 3);
  if (baffleCol > backCol + 1 && baffleCol < goal.col) {
    for (let r = 2; r < rows - 2; r++) {
      if (r !== 2 && r !== rows - 3) {
        grid.cells[r][baffleCol] = 'wall';
      }
    }
  }

  // Ensure Start and Goal remain intact
  grid.cells[start.row][start.col] = 'start';
  grid.cells[goal.row][goal.col] = 'goal';
  return grid;
}

function buildMultiRouteChambers(rows: number, cols: number): MazeGrid {
  const start = { row: 1, col: 1 };
  const goal = { row: rows - 2, col: cols - 2 };
  const grid = createEmptyGrid(rows, cols, start, goal);

  // Outer border
  for (let r = 0; r < rows; r++) {
    grid.cells[r][0] = 'wall';
    grid.cells[r][cols - 1] = 'wall';
  }
  for (let c = 0; c < cols; c++) {
    grid.cells[0][c] = 'wall';
    grid.cells[rows - 1][c] = 'wall';
  }

  const col1 = Math.floor(cols * 0.33);
  const col2 = Math.floor(cols * 0.66);
  const rowMid = Math.floor(rows / 2);

  // Two vertical chamber dividers with multiple doorway gaps (top, middle, bottom)
  for (let r = 1; r < rows - 1; r++) {
    if (r !== 2 && r !== rowMid && r !== rows - 3) {
      grid.cells[r][col1] = 'wall';
    }
    if (r !== 3 && r !== rowMid && r !== rows - 4) {
      grid.cells[r][col2] = 'wall';
    }
  }

  // Horizontal chamber dividers creating winding alternative detours
  const upperRow = Math.max(3, Math.floor(rows * 0.28));
  const lowerRow = Math.min(rows - 4, Math.floor(rows * 0.72));

  for (let c = 2; c < cols - 2; c++) {
    if (c !== col1 && c !== col2) {
      if (c % 5 !== 0 && c > 2 && c < col1 - 1) {
        grid.cells[upperRow][c] = 'wall';
      }
      if (c % 4 !== 0 && c > col1 + 1 && c < col2 - 1) {
        grid.cells[lowerRow][c] = 'wall';
      }
      if (c % 5 !== 2 && c > col2 + 1 && c < cols - 3) {
        grid.cells[upperRow][c] = 'wall';
      }
    }
  }

  // Re-open Start & Goal neighborhoods cleanly
  grid.cells[start.row][start.col] = 'start';
  grid.cells[goal.row][goal.col] = 'goal';
  return grid;
}

export function buildPresetMaze(
  presetId: PresetId,
  rows: number,
  cols: number
): MazeGrid {
  switch (presetId) {
    case 'concave-trap':
      return buildConcaveTrap(rows, cols);
    case 'multi-route':
      return buildMultiRouteChambers(rows, cols);
    case 'classic-labyrinth':
      return generateProceduralMaze(rows, cols, 0.18, createSeededRng(20261129));
  }
}
