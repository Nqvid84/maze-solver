import { describe, expect, it } from 'vitest';
import {
  createSeededRng,
  generateProceduralMaze,
} from '../maze/generators';
import {
  createEmptyGrid,
  manhattanDistance,
  setCell,
} from '../maze/gridUtils';
import { buildPresetMaze, PRESET_MAZES } from '../maze/presets';
import { CELL_STATE, type Coord, type MazeGrid } from '../types/maze';
import { solveAStar } from './astar';
import { solveBFS } from './bfs';
import { solveDFS } from './dfs';
import {
  compareAllAlgorithms,
  materializeStepState,
  runAlgorithm,
} from './runner';

function assertValidPath(grid: MazeGrid, path: Coord[]) {
  expect(path.length).toBeGreaterThanOrEqual(1);
  expect(path[0]).toEqual(grid.start);
  expect(path[path.length - 1]).toEqual(grid.goal);

  const visited = new Set<string>();
  for (let i = 0; i < path.length; i++) {
    const pt = path[i];
    expect(pt.row).toBeGreaterThanOrEqual(0);
    expect(pt.row).toBeLessThan(grid.rows);
    expect(pt.col).toBeGreaterThanOrEqual(0);
    expect(pt.col).toBeLessThan(grid.cols);
    expect(grid.cells[pt.row][pt.col]).not.toBe('wall');

    const key = `${pt.row},${pt.col}`;
    expect(visited.has(key)).toBe(false);
    visited.add(key);

    if (i > 0) {
      expect(manhattanDistance(path[i - 1], pt)).toBe(1);
    }
  }
}

describe('Search Algorithms (BFS, DFS, A*)', () => {
  it('finds identical optimal path lengths for BFS and A* across all presets', () => {
    for (const preset of PRESET_MAZES) {
      const grid = buildPresetMaze(preset.id, 21, 21);
      const bfs = solveBFS(grid, true);
      const dfs = solveDFS(grid, true);
      const astar = solveAStar(grid, true);

      expect(bfs.found).toBe(true);
      expect(dfs.found).toBe(true);
      expect(astar.found).toBe(true);

      expect(astar.pathLength).toBe(bfs.pathLength);
      expect(dfs.pathLength).toBeGreaterThanOrEqual(bfs.pathLength);

      assertValidPath(grid, bfs.path);
      assertValidPath(grid, dfs.path);
      assertValidPath(grid, astar.path);
    }
  });

  it('produces valid contiguous simple paths on braided procedural mazes', () => {
    const rng = createSeededRng(42);
    const grid = generateProceduralMaze(21, 21, 0.25, rng);

    for (const algo of ['bfs', 'dfs', 'astar'] as const) {
      const res = runAlgorithm(grid, algo, true);
      expect(res.found).toBe(true);
      expect(res.pathLength).toBe(res.path.length - 1);
      assertValidPath(grid, res.path);
    }
  });

  it('A* explores fewer or equal nodes than BFS on open grid and Concave Barrier Trap', () => {
    const openGrid = createEmptyGrid(21, 21, { row: 2, col: 2 }, { row: 18, col: 18 });
    const bfsOpen = solveBFS(openGrid, false);
    const astarOpen = solveAStar(openGrid, false);
    expect(astarOpen.pathLength).toBe(bfsOpen.pathLength);
    expect(astarOpen.exploredCount).toBeLessThanOrEqual(bfsOpen.exploredCount);

    const trap = buildPresetMaze('concave-trap', 21, 21);
    const bfsTrap = solveBFS(trap, false);
    const astarTrap = solveAStar(trap, false);
    expect(astarTrap.pathLength).toBe(bfsTrap.pathLength);
    expect(astarTrap.exploredCount).toBeLessThanOrEqual(bfsTrap.exploredCount);
  });

  it('returns found=false cleanly when goal is completely walled off', () => {
    let grid = createEmptyGrid(11, 11, { row: 1, col: 1 }, { row: 9, col: 9 });
    // Box in goal at (9, 9)
    grid = setCell(grid, 8, 9, 'wall');
    grid = setCell(grid, 9, 8, 'wall');
    grid = setCell(grid, 10, 9, 'wall');
    grid = setCell(grid, 9, 10, 'wall');

    for (const algo of ['bfs', 'dfs', 'astar'] as const) {
      const res = runAlgorithm(grid, algo, true);
      expect(res.found).toBe(false);
      expect(res.path).toEqual([]);
      expect(res.pathLength).toBe(0);
      expect(res.exploredCount).toBeGreaterThan(0);
    }
  });

  it('materializes step states accurately at start, midpoint, and final step', () => {
    const grid = buildPresetMaze('concave-trap', 15, 15);
    const res = solveAStar(grid, true);
    expect(res.steps.length).toBeGreaterThan(2);

    const step0 = materializeStepState(grid, res, 0);
    expect(step0.every((v) => v === CELL_STATE.UNVISITED)).toBe(true);

    const midIdx = Math.floor(res.steps.length / 2);
    const midState = materializeStepState(grid, res, midIdx);
    const midStep = res.steps[midIdx - 1];
    expect(midState[midStep.currentKey]).toBe(CELL_STATE.CURRENT);

    const endState = materializeStepState(grid, res, res.steps.length);
    for (const pt of res.path) {
      expect(endState[pt.row * grid.cols + pt.col]).toBe(CELL_STATE.PATH);
    }
  });

  it('compareAllAlgorithms returns benchmarks for BFS, DFS, and A* with valid timings', () => {
    const grid = buildPresetMaze('multi-route', 21, 21);
    const entries = compareAllAlgorithms(grid, 25);

    expect(entries).toHaveLength(3);
    expect(entries.map((e) => e.algorithm)).toEqual(['bfs', 'dfs', 'astar']);
    for (const entry of entries) {
      expect(entry.found).toBe(true);
      expect(Number.isFinite(entry.avgTimeMs)).toBe(true);
      expect(entry.avgTimeMs).toBeGreaterThanOrEqual(0);
      expect(entry.exploredCount).toBeGreaterThan(0);
    }
  });
});
