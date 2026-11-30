import {
  DIRECTIONS,
  coordToKey,
  isWalkable,
  keyToCoord,
} from '../maze/gridUtils';
import type {
  AlgorithmRunResult,
  Coord,
  FrontierItem,
  MazeGrid,
  TraceStep,
} from '../types/maze';

const FRONTIER_PREVIEW_LIMIT = 12;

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
 * Breadth-First Search (FIFO Queue).
 * Complete and guaranteed to find the shortest path on unweighted 4-connected grids.
 */
export function solveBFS(
  grid: MazeGrid,
  recordSteps = false
): AlgorithmRunResult {
  const { rows, cols, start, goal } = grid;
  const total = rows * cols;
  const startKey = coordToKey(start.row, start.col, cols);
  const goalKey = coordToKey(goal.row, goal.col, cols);

  const discovered = new Uint8Array(total);
  const parent = new Int32Array(total).fill(-1);

  const queue: number[] = [startKey];
  let head = 0;
  discovered[startKey] = 1;

  let exploredCount = 0;
  let peakFrontier = 1;
  const steps: TraceStep[] = [];

  while (head < queue.length) {
    const currentKey = queue[head++];
    const currentCoord = keyToCoord(currentKey, cols);
    exploredCount++;

    if (currentKey === goalKey) {
      const path = reconstructPath(parent, startKey, goalKey, cols);
      if (recordSteps) {
        const frontierSize = queue.length - head;
        const frontierPreview: FrontierItem[] = [];
        for (
          let i = head;
          i < queue.length && frontierPreview.length < FRONTIER_PREVIEW_LIMIT;
          i++
        ) {
          frontierPreview.push({ coord: keyToCoord(queue[i], cols) });
        }
        steps.push({
          stepIndex: steps.length,
          current: currentCoord,
          currentKey,
          exploredCount,
          frontierSize,
          newlyAddedFrontierKeys: [],
          frontierPreview,
          foundGoal: true,
        });
      }

      return {
        algorithm: 'bfs',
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
      if (discovered[nKey]) {
        continue;
      }
      discovered[nKey] = 1;
      parent[nKey] = currentKey;
      queue.push(nKey);
      if (recordSteps) {
        newlyAdded.push(nKey);
      }
    }

    const frontierSize = queue.length - head;
    if (frontierSize > peakFrontier) {
      peakFrontier = frontierSize;
    }

    if (recordSteps) {
      const frontierPreview: FrontierItem[] = [];
      for (
        let i = head;
        i < queue.length && frontierPreview.length < FRONTIER_PREVIEW_LIMIT;
        i++
      ) {
        frontierPreview.push({ coord: keyToCoord(queue[i], cols) });
      }

      steps.push({
        stepIndex: steps.length,
        current: currentCoord,
        currentKey,
        exploredCount,
        frontierSize,
        newlyAddedFrontierKeys: newlyAdded,
        frontierPreview,
      });
    }
  }

  return {
    algorithm: 'bfs',
    found: false,
    path: [],
    pathLength: 0,
    exploredCount,
    peakFrontier,
    steps,
  };
}
