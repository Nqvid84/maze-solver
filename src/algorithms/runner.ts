import { coordToKey } from '../maze/gridUtils';
import {
  CELL_STATE,
  type AlgorithmId,
  type AlgorithmRunResult,
  type BenchmarkEntry,
  type MazeGrid,
} from '../types/maze';
import { solveAStar } from './astar';
import { solveBFS } from './bfs';
import { solveDFS } from './dfs';

export const ALGORITHM_ORDER: readonly AlgorithmId[] = [
  'bfs',
  'dfs',
  'astar',
] as const;

export function runAlgorithm(
  grid: MazeGrid,
  algorithm: AlgorithmId,
  recordSteps = false
): AlgorithmRunResult {
  switch (algorithm) {
    case 'bfs':
      return solveBFS(grid, recordSteps);
    case 'dfs':
      return solveDFS(grid, recordSteps);
    case 'astar':
      return solveAStar(grid, recordSteps);
  }
}

export function benchmarkAlgorithm(
  grid: MazeGrid,
  algorithm: AlgorithmId,
  iterations = 100
): BenchmarkEntry {
  const warmupRuns = 5;
  for (let i = 0; i < warmupRuns; i++) {
    runAlgorithm(grid, algorithm, false);
  }

  const startMs = performance.now();
  let lastResult = runAlgorithm(grid, algorithm, false);
  for (let i = 1; i < iterations; i++) {
    lastResult = runAlgorithm(grid, algorithm, false);
  }
  const elapsedMs = performance.now() - startMs;

  return {
    algorithm,
    found: lastResult.found,
    pathLength: lastResult.pathLength,
    exploredCount: lastResult.exploredCount,
    peakFrontier: lastResult.peakFrontier,
    avgTimeMs: elapsedMs / iterations,
    iterations,
    guaranteedOptimal: algorithm === 'bfs' || algorithm === 'astar',
  };
}

export function compareAllAlgorithms(
  grid: MazeGrid,
  iterations = 100
): BenchmarkEntry[] {
  return ALGORITHM_ORDER.map((algo) =>
    benchmarkAlgorithm(grid, algo, iterations)
  );
}

export function formatDuration(ms: number): string {
  if (ms < 1) {
    const us = ms * 1000;
    return `${ms.toFixed(3)} ms (${us.toFixed(0)} µs)`;
  }
  return `${ms.toFixed(2)} ms`;
}

/**
 * Reconstructs the cell visual state array at a specific stepIndex (0 .. result.steps.length).
 * - stepIndex === 0: initial state (no nodes expanded yet)
 * - 1 <= stepIndex <= result.steps.length: state after executing step (stepIndex - 1)
 * - When stepIndex === result.steps.length and result.found, overlays the final solution path.
 */
export function materializeStepState(
  grid: MazeGrid,
  result: AlgorithmRunResult,
  stepIndex: number
): Uint8Array {
  const total = grid.rows * grid.cols;
  const states = new Uint8Array(total); // initialized to CELL_STATE.UNVISITED (0)

  const clamped = Math.max(0, Math.min(stepIndex, result.steps.length));
  if (clamped === 0) {
    return states;
  }

  for (let i = 0; i < clamped; i++) {
    const step = result.steps[i];
    states[step.currentKey] = CELL_STATE.VISITED;
    for (const fKey of step.newlyAddedFrontierKeys) {
      if (states[fKey] === CELL_STATE.UNVISITED) {
        states[fKey] = CELL_STATE.FRONTIER;
      }
    }
  }

  const lastStep = result.steps[clamped - 1];
  if (lastStep) {
    states[lastStep.currentKey] = CELL_STATE.CURRENT;
  }

  if (clamped === result.steps.length && result.found) {
    for (const coord of result.path) {
      const key = coordToKey(coord.row, coord.col, grid.cols);
      states[key] = CELL_STATE.PATH;
    }
  }

  return states;
}
