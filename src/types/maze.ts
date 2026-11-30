export type CellType = 'path' | 'wall' | 'start' | 'goal';

export interface Coord {
  row: number;
  col: number;
}

export interface MazeGrid {
  rows: number;
  cols: number;
  cells: CellType[][];
  start: Coord;
  goal: Coord;
}

export type AlgorithmId = 'bfs' | 'dfs' | 'astar';

export interface FrontierItem {
  coord: Coord;
  g?: number;
  h?: number;
  f?: number;
}

export interface TraceStep {
  stepIndex: number;
  current: Coord;
  currentKey: number;
  exploredCount: number;
  frontierSize: number;
  newlyAddedFrontierKeys: number[];
  frontierPreview: FrontierItem[];
  currentScores?: {
    g: number;
    h: number;
    f: number;
  };
  foundGoal?: boolean;
}

export interface AlgorithmRunResult {
  algorithm: AlgorithmId;
  found: boolean;
  path: Coord[];
  pathLength: number;
  exploredCount: number;
  peakFrontier: number;
  steps: TraceStep[];
}

export interface BenchmarkEntry {
  algorithm: AlgorithmId;
  found: boolean;
  pathLength: number;
  exploredCount: number;
  peakFrontier: number;
  avgTimeMs: number;
  iterations: number;
  guaranteedOptimal: boolean;
}

export type PresetId = 'concave-trap' | 'multi-route' | 'classic-labyrinth';

export interface PresetMeta {
  id: PresetId;
  name: string;
  description: string;
}

/**
 * Cell visual state codes used by materializeStepState:
 * 0 = unvisited, 1 = frontier (open set), 2 = visited (closed/explored),
 * 3 = current expanding cell, 4 = final solution path
 */
export const CELL_STATE = {
  UNVISITED: 0,
  FRONTIER: 1,
  VISITED: 2,
  CURRENT: 3,
  PATH: 4,
} as const;
