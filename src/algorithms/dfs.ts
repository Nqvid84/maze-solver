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

interface StackEntry {
  key: number;
  parentKey: number;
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
 * Depth-First Search (Iterative LIFO Stack).
 * Stores { key, parentKey } on the stack and assigns parent[key] only on pop
 * so the reconstructed path is guaranteed to be contiguous and cycle-free.
 */
export function solveDFS(
  grid: MazeGrid,
  recordSteps = false
): AlgorithmRunResult {
  const { rows, cols, start, goal } = grid;
  const total = rows * cols;
  const startKey = coordToKey(start.row, start.col, cols);
  const goalKey = coordToKey(goal.row, goal.col, cols);

  const visited = new Uint8Array(total);
  const parent = new Int32Array(total).fill(-1);
  // Tracks how many stack entries exist per unvisited cell for accurate open-set size
  const stackRefCount = new Uint16Array(total);

  const stack: StackEntry[] = [{ key: startKey, parentKey: -1 }];
  stackRefCount[startKey] = 1;
  let uniqueFrontierCount = 1;

  let exploredCount = 0;
  let peakFrontier = 1;
  const steps: TraceStep[] = [];

  const buildFrontierPreview = (): FrontierItem[] => {
    const preview: FrontierItem[] = [];
    const seen = new Set<number>();
    for (
      let i = stack.length - 1;
      i >= 0 && preview.length < FRONTIER_PREVIEW_LIMIT;
      i--
    ) {
      const k = stack[i].key;
      if (visited[k] || seen.has(k)) {
        continue;
      }
      seen.add(k);
      preview.push({ coord: keyToCoord(k, cols) });
    }
    return preview;
  };

  while (stack.length > 0) {
    const { key: currentKey, parentKey } = stack.pop()!;
    if (stackRefCount[currentKey] > 0) {
      stackRefCount[currentKey]--;
      if (stackRefCount[currentKey] === 0 && !visited[currentKey]) {
        uniqueFrontierCount--;
      }
    }

    if (visited[currentKey]) {
      continue;
    }

    visited[currentKey] = 1;
    parent[currentKey] = parentKey;
    exploredCount++;

    const currentCoord = keyToCoord(currentKey, cols);

    if (currentKey === goalKey) {
      const path = reconstructPath(parent, startKey, goalKey, cols);
      if (recordSteps) {
        steps.push({
          stepIndex: steps.length,
          current: currentCoord,
          currentKey,
          exploredCount,
          frontierSize: uniqueFrontierCount,
          newlyAddedFrontierKeys: [],
          frontierPreview: buildFrontierPreview(),
          foundGoal: true,
        });
      }

      return {
        algorithm: 'dfs',
        found: true,
        path,
        pathLength: path.length - 1,
        exploredCount,
        peakFrontier,
        steps,
      };
    }

    const newlyAdded: number[] = [];

    // Push neighbors in reverse DIRECTIONS order so top-of-stack explores Up -> Right -> Down -> Left
    for (let i = DIRECTIONS.length - 1; i >= 0; i--) {
      const dir = DIRECTIONS[i];
      const nr = currentCoord.row + dir.row;
      const nc = currentCoord.col + dir.col;
      if (!isWalkable(grid, nr, nc)) {
        continue;
      }
      const nKey = coordToKey(nr, nc, cols);
      if (visited[nKey]) {
        continue;
      }
      if (stackRefCount[nKey] === 0) {
        uniqueFrontierCount++;
        if (recordSteps) {
          newlyAdded.push(nKey);
        }
      }
      stackRefCount[nKey]++;
      stack.push({ key: nKey, parentKey: currentKey });
    }

    if (uniqueFrontierCount > peakFrontier) {
      peakFrontier = uniqueFrontierCount;
    }

    if (recordSteps) {
      steps.push({
        stepIndex: steps.length,
        current: currentCoord,
        currentKey,
        exploredCount,
        frontierSize: uniqueFrontierCount,
        newlyAddedFrontierKeys: newlyAdded,
        frontierPreview: buildFrontierPreview(),
      });
    }
  }

  return {
    algorithm: 'dfs',
    found: false,
    path: [],
    pathLength: 0,
    exploredCount,
    peakFrontier,
    steps,
  };
}
