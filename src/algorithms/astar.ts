import {
  DIRECTIONS,
  coordToKey,
  isWalkable,
  keyToCoord,
  manhattanDistance,
} from '../maze/gridUtils';
import type {
  AlgorithmRunResult,
  Coord,
  FrontierItem,
  MazeGrid,
  TraceStep,
} from '../types/maze';
import { MinHeap } from './priorityQueue';

const FRONTIER_PREVIEW_LIMIT = 12;

interface AStarNode {
  key: number;
  g: number;
  h: number;
  f: number;
  seq: number;
}

function compareAStarNodes(a: AStarNode, b: AStarNode): number {
  if (a.f !== b.f) return a.f - b.f;
  if (a.h !== b.h) return a.h - b.h;
  return a.seq - b.seq;
}

function reconstructPath(
  parent: Int32Array,
  startKey: number,
  goalKey: number,
  cols: number
): Coord[] {
  const path: Coord[] = [];
  let cur = goalKey;
  while (cur !== -1) {
    path.push(keyToCoord(cur, cols));
    if (cur === startKey) {
      break;
    }
    cur = parent[cur];
  }
  path.reverse();
  return path;
}

/**
 * A* Search using Min-Heap Priority Queue and Manhattan distance heuristic.
 * Admissible and consistent on 4-connected grids, guaranteeing optimal shortest paths.
 */
export function solveAStar(
  grid: MazeGrid,
  recordSteps = false
): AlgorithmRunResult {
  const { rows, cols, start, goal } = grid;
  const total = rows * cols;
  const startKey = coordToKey(start.row, start.col, cols);
  const goalKey = coordToKey(goal.row, goal.col, cols);

  const gScore = new Float64Array(total).fill(Infinity);
  const closed = new Uint8Array(total);
  const inOpen = new Uint8Array(total);
  const parent = new Int32Array(total).fill(-1);

  const heap = new MinHeap<AStarNode>(compareAStarNodes);
  let seqCounter = 0;

  const startH = manhattanDistance(start, goal);
  gScore[startKey] = 0;
  inOpen[startKey] = 1;
  heap.push({
    key: startKey,
    g: 0,
    h: startH,
    f: startH,
    seq: seqCounter++,
  });

  let openCount = 1;
  let exploredCount = 0;
  let peakFrontier = 1;
  const steps: TraceStep[] = [];

  const buildFrontierPreview = (): FrontierItem[] => {
    const active: AStarNode[] = [];
    const raw = heap.toArray();
    const seen = new Set<number>();
    for (const item of raw) {
      if (closed[item.key] || !inOpen[item.key] || seen.has(item.key)) {
        continue;
      }
      if (item.g !== gScore[item.key]) {
        continue;
      }
      seen.add(item.key);
      active.push(item);
    }
    active.sort(compareAStarNodes);
    return active.slice(0, FRONTIER_PREVIEW_LIMIT).map((node) => ({
      coord: keyToCoord(node.key, cols),
      g: node.g,
      h: node.h,
      f: node.f,
    }));
  };

  while (heap.size > 0) {
    const current = heap.pop()!;
    if (closed[current.key]) {
      continue;
    }
    // Skip stale heap entries after relaxation
    if (current.g !== gScore[current.key]) {
      continue;
    }

    closed[current.key] = 1;
    if (inOpen[current.key]) {
      inOpen[current.key] = 0;
      openCount--;
    }
    exploredCount++;

    const currentCoord = keyToCoord(current.key, cols);

    if (current.key === goalKey) {
      const path = reconstructPath(parent, startKey, goalKey, cols);
      if (recordSteps) {
        steps.push({
          stepIndex: steps.length,
          current: currentCoord,
          currentKey: current.key,
          exploredCount,
          frontierSize: openCount,
          newlyAddedFrontierKeys: [],
          frontierPreview: buildFrontierPreview(),
          currentScores: { g: current.g, h: current.h, f: current.f },
          foundGoal: true,
        });
      }

      return {
        algorithm: 'astar',
        found: true,
        path,
        pathLength: path.length - 1,
        exploredCount,
        peakFrontier,
        steps,
      };
    }

    const newlyAdded: number[] = [];

    for (const dir of DIRECTIONS) {
      const nr = currentCoord.row + dir.row;
      const nc = currentCoord.col + dir.col;
      if (!isWalkable(grid, nr, nc)) {
        continue;
      }
      const nKey = coordToKey(nr, nc, cols);
      if (closed[nKey]) {
        continue;
      }

      const tentativeG = current.g + 1;
      if (tentativeG < gScore[nKey]) {
        parent[nKey] = current.key;
        gScore[nKey] = tentativeG;
        const h = manhattanDistance({ row: nr, col: nc }, goal);
        const f = tentativeG + h;

        if (!inOpen[nKey]) {
          inOpen[nKey] = 1;
          openCount++;
          if (recordSteps) {
            newlyAdded.push(nKey);
          }
        }

        heap.push({
          key: nKey,
          g: tentativeG,
          h,
          f,
          seq: seqCounter++,
        });
      }
    }

    if (openCount > peakFrontier) {
      peakFrontier = openCount;
    }

    if (recordSteps) {
      steps.push({
        stepIndex: steps.length,
        current: currentCoord,
        currentKey: current.key,
        exploredCount,
        frontierSize: openCount,
        newlyAddedFrontierKeys: newlyAdded,
        frontierPreview: buildFrontierPreview(),
        currentScores: { g: current.g, h: current.h, f: current.f },
      });
    }
  }

  return {
    algorithm: 'astar',
    found: false,
    path: [],
    pathLength: 0,
    exploredCount,
    peakFrontier,
    steps,
  };
}
