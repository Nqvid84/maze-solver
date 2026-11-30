# Maze Solver — AI Search Visualizer

🌐 **Live demo:** [https://nqvid84.github.io/maze-solver/](https://nqvid84.github.io/maze-solver/)

An interactive university Artificial Intelligence project for designing grid-based mazes and visualizing how **Breadth-First Search (BFS)**, **Depth-First Search (DFS)**, and **A\*** explore state spaces and find paths from **Start** to **Goal**.

---

## Project Requirements Covered

- **Grid Environment & Obstacle Avoidance**: 4-connected grid (`Up`, `Right`, `Down`, `Left`) where an intelligent agent navigates around walls from Start (`S`) to Goal (`G`).
- **Search Algorithms Implemented**:
  - **BFS** (Breadth-First Search using a FIFO Queue)
  - **DFS** (Depth-First Search using an iterative LIFO Stack)
  - **A\*** (Heuristic Best-First Search using a Min-Heap Priority Queue and Manhattan distance `h(n) = |r1 - r2| + |c1 - c2|`)
- **Fixed & Random Maze Generation**:
  - **Fixed Presets**: *Concave Barrier Trap*, *Multi-Route Chambers*, and *Classic Labyrinth*.
  - **Procedural Maze**: Iterative Recursive Backtracker with an adjustable **Loop / Braid Factor** (`0%` single-solution tree vs. `>0%` multi-path loops).
  - **Random Obstacles**: Adjustable obstacle density (`10%`–`45%`) with automatic BFS solvability verification.
- **Interactive Maze Editing**: Draw **Wall** (`W`) or **Path** (`P`) cells with click-and-drag, and relocate **Start** (`S`) or **Goal** (`G`) anywhere on the grid.
- **Step-by-Step Visualization**: Displays explored cells, active frontier (open set), current expanding node, live queue/stack/heap inspection, and the final path in both **Single Algorithm** mode and **Side-by-Side Race** mode.
- **Statistical Comparison & Theory**: Compares **Path Found**, **Path Length**, **Explored Nodes**, **Peak Frontier**, **Average Execution Time** (averaged over 100 headless runs), and **Optimality**, alongside theoretical complexity cards.

---

## Workflow

1. **Step 1 — Build & Edit Maze**
   - Choose grid size (`15×15`, `21×21`, `31×31`).
   - Load a fixed preset, generate a procedural braided maze, or scatter random obstacles.
   - Refine walls, paths, Start, and Goal interactively on the grid canvas.
2. **Step 2 — Visualize & Compare**
   - Watch **BFS**, **DFS**, or **A\*** individually with **Play / Pause / Step Back / Step Forward / Speed / Scrubber** controls and a live **Frontier Inspector** (including `f(n) = g(n) + h(n)` values for A\*).
   - Switch to **Compare All (Race)** to run all three algorithms side-by-side in lockstep.
   - Review the **Statistical Performance Comparison** table and **Algorithm Theory & Reference** cards below.

---

## Algorithm Summary

| Algorithm | Data Structure | Evaluation Function | Complete? | Optimal (Unweighted Grid)? | Time Complexity |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **BFS** | FIFO Queue | Step depth | Yes | Yes | `O(V + E)` |
| **DFS** | LIFO Stack | Most recently pushed | Yes | No | `O(V + E)` |
| **A\*** | Min-Heap Priority Queue | `f(n) = g(n) + h(n)` (Manhattan) | Yes | Yes | `O(E log V)` |

---

## Project Structure

```text
src/
├── algorithms/
│   ├── astar.ts            # A* search with Min-Heap & Manhattan heuristic
│   ├── bfs.ts              # Breadth-First Search with index-pointer queue
│   ├── dfs.ts              # Iterative Depth-First Search with cycle-safe parent tracking
│   ├── priorityQueue.ts    # Binary MinHeap implementation
│   ├── runner.ts           # Trace runner, 100-run benchmark, step state materializer
│   └── algorithms.test.ts  # Unit tests for optimality, contiguity, and unsolvable cases
├── components/
│   ├── AlgorithmInfoCards.tsx
│   ├── ComparisonTable.tsx
│   ├── FrontierInspector.tsx
│   ├── Header.tsx
│   ├── MazeCanvas.tsx      # HiDPI canvas with Bresenham drag drawing & search rendering
│   ├── MazeLegend.tsx
│   ├── PlaybackControls.tsx
│   ├── Step1Builder.tsx
│   └── Step2Visualizer.tsx
├── data/
│   └── algorithmInfo.ts    # Academic reference metadata for BFS, DFS, A*
├── maze/
│   ├── generators.ts       # Recursive Backtracker + braiding & random obstacle generators
│   ├── gridUtils.ts        # Coordinate helpers & Start/Goal invariant enforcement
│   ├── presets.ts          # 3 deterministic benchmark preset mazes
│   └── maze.test.ts        # Unit tests for generators, presets, and cell invariants
├── types/
│   └── maze.ts             # Shared TypeScript interfaces and cell state constants
├── App.tsx
├── index.css
└── main.tsx
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+ and **npm**

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

### Run Unit Tests
```bash
npm test
```

### Build for Production
```bash
npm run build
```
