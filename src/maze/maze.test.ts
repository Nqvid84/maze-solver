import { describe, expect, it } from 'vitest';
import { solveBFS } from '../algorithms/bfs';
import type { MazeGrid } from '../types/maze';
import {
  createSeededRng,
  generateProceduralMaze,
  generateRandomObstacles,
} from './generators';
import { countWalls, createEmptyGrid, setCell } from './gridUtils';
import { PRESET_MAZES, buildPresetMaze } from './presets';

function countSpecialCells(grid: MazeGrid) {
  let starts = 0;
  let goals = 0;
  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.cols; c++) {
      if (grid.cells[r][c] === 'start') starts++;
      if (grid.cells[r][c] === 'goal') goals++;
    }
  }
  return { starts, goals };
}

describe('Maze Generation, Presets, and Grid Invariants', () => {
  it('builds all fixed presets as solvable mazes across 15x15, 21x21, and 31x31', () => {
    for (const size of [15, 21, 31]) {
      for (const preset of PRESET_MAZES) {
        const grid = buildPresetMaze(preset.id, size, size);
        expect(grid.rows).toBe(size);
        expect(grid.cols).toBe(size);
        expect(countSpecialCells(grid)).toEqual({ starts: 1, goals: 1 });
        expect(solveBFS(grid, false).found).toBe(true);
      }
    }
  });

  it('generates solvable procedural mazes and reduces walls as braidFactor increases', () => {
    const perfect = generateProceduralMaze(21, 21, 0, createSeededRng(100));
    const braided = generateProceduralMaze(21, 21, 0.3, createSeededRng(100));

    expect(countSpecialCells(perfect)).toEqual({ starts: 1, goals: 1 });
    expect(countSpecialCells(braided)).toEqual({ starts: 1, goals: 1 });

    expect(solveBFS(perfect, false).found).toBe(true);
    expect(solveBFS(braided, false).found).toBe(true);
    expect(countWalls(braided)).toBeLessThan(countWalls(perfect));
  });

  it('generates random obstacle grids preserving Start and Goal invariants', () => {
    const grid = generateRandomObstacles(21, 21, 0.25, createSeededRng(777));
    expect(grid.rows).toBe(21);
    expect(grid.cols).toBe(21);
    expect(countSpecialCells(grid)).toEqual({ starts: 1, goals: 1 });
    expect(solveBFS(grid, false).found).toBe(true);
  });

  it('maintains single Start and Goal invariant during setCell edits', () => {
    let grid = createEmptyGrid(15, 15, { row: 1, col: 1 }, { row: 13, col: 13 });

    // Moving Start clears old Start to path
    grid = setCell(grid, 3, 4, 'start');
    expect(grid.start).toEqual({ row: 3, col: 4 });
    expect(grid.cells[1][1]).toBe('path');
    expect(grid.cells[3][4]).toBe('start');
    expect(countSpecialCells(grid)).toEqual({ starts: 1, goals: 1 });

    // Moving Goal clears old Goal to path
    grid = setCell(grid, 10, 11, 'goal');
    expect(grid.goal).toEqual({ row: 10, col: 11 });
    expect(grid.cells[13][13]).toBe('path');
    expect(grid.cells[10][11]).toBe('goal');
    expect(countSpecialCells(grid)).toEqual({ starts: 1, goals: 1 });

    // Attempting to paint wall over Start or Goal is ignored
    const afterInvalidWall = setCell(grid, 3, 4, 'wall');
    expect(afterInvalidWall.cells[3][4]).toBe('start');
    const afterInvalidGoalOverwrite = setCell(grid, 10, 11, 'start');
    expect(afterInvalidGoalOverwrite.cells[10][11]).toBe('goal');
  });
});
