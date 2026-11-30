import type { AlgorithmId } from '../types/maze';

export interface AlgorithmReference {
  id: AlgorithmId;
  name: string;
  shortName: string;
  dataStructure: string;
  strategy: string;
  timeComplexity: string;
  spaceComplexity: string;
  complete: string;
  optimal: string;
  evaluationFunction: string;
  strengths: string[];
  limitations: string[];
  accentBadgeClass: string;
}

export const ALGORITHM_INFO: Record<AlgorithmId, AlgorithmReference> = {
  bfs: {
    id: 'bfs',
    name: 'Breadth-First Search',
    shortName: 'BFS',
    dataStructure: 'FIFO Queue',
    strategy:
      'Expands all reachable cells level-by-level in order of distance from Start, guaranteeing the first time Goal is reached is along a shortest path.',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    complete: 'Yes (finite grids)',
    optimal: 'Yes (unweighted steps)',
    evaluationFunction: 'None (uniform step depth)',
    strengths: [
      'Always finds the shortest path in unweighted grid mazes.',
      'Simple, predictable wave-front expansion with no heuristic required.',
    ],
    limitations: [
      'Explores uniformly in all directions, visiting many irrelevant cells away from Goal.',
      'Stores the entire active frontier ring in memory.',
    ],
    accentBadgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  dfs: {
    id: 'dfs',
    name: 'Depth-First Search',
    shortName: 'DFS',
    dataStructure: 'LIFO Stack',
    strategy:
      'Commits deeply down one corridor until hitting a wall or visited cell, then backtracks to the most recent unexplored branch.',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V) worst-case',
    complete: 'Yes (with visited set)',
    optimal: 'No (arbitrary first path found)',
    evaluationFunction: 'None (most recently pushed)',
    strengths: [
      'Can find a valid path quickly with low frontier overhead when branches lead toward Goal.',
      'Forms the basis of recursive-backtracker maze generation.',
    ],
    limitations: [
      'Often produces long, winding, non-optimal paths when loops exist.',
      'Direction order strongly biases which corridors are explored first.',
    ],
    accentBadgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  astar: {
    id: 'astar',
    name: 'A* Search',
    shortName: 'A*',
    dataStructure: 'Min-Heap Priority Queue',
    strategy:
      'Prioritizes nodes minimizing f(n) = g(n) + h(n), balancing exact distance already traveled g(n) with Manhattan distance estimate h(n) to Goal.',
    timeComplexity: 'O(E log V)',
    spaceComplexity: 'O(V)',
    complete: 'Yes (finite grids)',
    optimal: 'Yes (admissible Manhattan h)',
    evaluationFunction: 'f(n) = g(n) + |r₁ - r₂| + |c₁ - c₂|',
    strengths: [
      'Steers directly toward Goal, typically exploring far fewer nodes than BFS.',
      'Retains full shortest-path optimality because Manhattan distance never overestimates 4-way movement.',
    ],
    limitations: [
      'Requires computing a heuristic and maintaining a priority heap per expansion.',
      'Inside deep concave traps facing Goal, still expands pocket cells before routing around.',
    ],
    accentBadgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
};
