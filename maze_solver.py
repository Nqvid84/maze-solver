#!/usr/bin/env python3
"""Maze Solver (terminal version): BFS vs DFS vs A* on a 4-connected grid.

Usage:
    python3 maze_solver.py                 # random 21x21 braided maze
    python3 maze_solver.py --preset        # fixed "concave barrier trap" maze
    python3 maze_solver.py --size 31 --loops 0.2 --seed 7

Legend:  # wall   S start   G goal   * final path   . explored   (space) unexplored
No third-party packages needed (standard library only).
"""
import argparse
import heapq
import random
import time
from collections import deque

DIRS = [(-1, 0), (0, 1), (1, 0), (0, -1)]  # Up, Right, Down, Left

PRESET = [
    "###############",
    "#S............#",
    "#.###########.#",
    "#.#.........#.#",
    "#.#.#######.#.#",
    "#.#.#.....#.#.#",
    "#.#.#.###.#.#.#",
    "#...#.#G#.#...#",
    "#.###.#.#.###.#",
    "#.....#.#.....#",
    "#.#####.#####.#",
    "#.............#",
    "#.###########.#",
    "#.............#",
    "###############",
]


def parse(lines):
    grid = [[ch == "#" for ch in row] for row in lines]
    find = lambda c: next((r, row.index(c)) for r, row in enumerate(lines) if c in row)
    return grid, find("S"), find("G")


def generate(n, loops, rng):
    """Recursive backtracker (iterative) + braid factor to open extra loops."""
    n = n if n % 2 else n + 1
    g = [[True] * n for _ in range(n)]
    stack = [(1, 1)]
    g[1][1] = False
    while stack:
        r, c = stack[-1]
        nbrs = [(r + 2 * dr, c + 2 * dc, dr, dc) for dr, dc in DIRS
                if 0 < r + 2 * dr < n - 1 and 0 < c + 2 * dc < n - 1 and g[r + 2 * dr][c + 2 * dc]]
        if not nbrs:
            stack.pop()
            continue
        nr, nc, dr, dc = rng.choice(nbrs)
        g[r + dr][c + dc] = g[nr][nc] = False
        stack.append((nr, nc))
    for r in range(1, n - 1):
        for c in range(1, n - 1):
            if g[r][c] and rng.random() < loops and (
                (not g[r - 1][c] and not g[r + 1][c]) or (not g[r][c - 1] and not g[r][c + 1])):
                g[r][c] = False
    return g, (1, 1), (n - 2, n - 2)


def neighbors(g, r, c):
    for dr, dc in DIRS:
        nr, nc = r + dr, c + dc
        if 0 <= nr < len(g) and 0 <= nc < len(g[0]) and not g[nr][nc]:
            yield nr, nc


def path_from(parent, goal):
    if goal not in parent:
        return []
    p, cur = [], goal
    while cur is not None:
        p.append(cur)
        cur = parent[cur]
    return p[::-1]


def bfs(g, s, t):
    parent, q, order, peak = {s: None}, deque([s]), [], 1
    while q:
        cur = q.popleft()
        order.append(cur)
        if cur == t:
            break
        for nb in neighbors(g, *cur):
            if nb not in parent:
                parent[nb] = cur
                q.append(nb)
        peak = max(peak, len(q))
    return path_from(parent, t), order, peak


def dfs(g, s, t):
    parent, stack, order, peak = {}, [(s, None)], [], 1
    while stack:
        cur, par = stack.pop()
        if cur in parent:
            continue
        parent[cur] = par
        order.append(cur)
        if cur == t:
            break
        for nb in reversed(list(neighbors(g, *cur))):  # so "Up" is tried first
            if nb not in parent:
                stack.append((nb, cur))
        peak = max(peak, len(stack))
    return path_from(parent, t), order, peak


def astar(g, s, t):
    h = lambda p: abs(p[0] - t[0]) + abs(p[1] - t[1])  # Manhattan distance
    gs, parent, closed, order = {s: 0}, {s: None}, set(), []
    heap, tie, peak = [(h(s), 0, s)], 0, 1
    while heap:
        _, _, cur = heapq.heappop(heap)
        if cur in closed:
            continue
        closed.add(cur)
        order.append(cur)
        if cur == t:
            break
        for nb in neighbors(g, *cur):
            ng = gs[cur] + 1
            if ng < gs.get(nb, 1 << 30):
                gs[nb], parent[nb] = ng, cur
                tie += 1
                heapq.heappush(heap, (ng + h(nb), tie, nb))
        peak = max(peak, len(heap))
    return path_from(parent, t), order, peak


def render(g, s, t, path, order):
    ps, seen = set(path), set(order)
    out = []
    for r, row in enumerate(g):
        line = ""
        for c, wall in enumerate(row):
            p = (r, c)
            line += ("S" if p == s else "G" if p == t else "#" if wall else
                     "*" if p in ps else "." if p in seen else " ")
        out.append(line)
    return out


def main():
    ap = argparse.ArgumentParser(description="BFS / DFS / A* maze solver (terminal)")
    ap.add_argument("--preset", action="store_true", help="use the fixed concave-trap maze")
    ap.add_argument("--size", type=int, default=21, help="grid size for random maze (odd)")
    ap.add_argument("--loops", type=float, default=0.1, help="braid factor 0..1 (extra routes)")
    ap.add_argument("--seed", type=int, default=None, help="random seed")
    a = ap.parse_args()

    if a.preset:
        g, s, t = parse(PRESET)
        title = "Preset: Concave Barrier Trap"
    else:
        seed = a.seed if a.seed is not None else random.randrange(10**6)
        g, s, t = generate(a.size, a.loops, random.Random(seed))
        title = f"Random maze {len(g)}x{len(g)}  loops={a.loops}  seed={seed}"

    algos = [("BFS", bfs), ("DFS", dfs), ("A*", astar)]
    results = []
    for name, fn in algos:
        path, order, peak = fn(g, s, t)
        t0 = time.perf_counter()
        for _ in range(100):
            fn(g, s, t)
        ms = (time.perf_counter() - t0) * 10  # avg ms over 100 runs
        results.append((name, path, order, peak, ms))

    print(f"\n{title}\nLegend: # wall  S start  G goal  * path  . explored\n")
    grids = [render(g, s, t, p, o) for _, p, o, _, _ in results]
    w = len(g[0])
    print("   ".join(n.center(w) for n, *_ in results))
    for rows in zip(*grids):
        print("   ".join(rows))

    best = min((len(p) for _, p, *_ in results if p), default=0)
    print(f"\n{'Algo':<5}{'Found':>7}{'PathLen':>9}{'Explored':>10}{'PeakFrontier':>14}{'AvgMs':>9}{'Optimal':>9}")
    print("-" * 63)
    for name, path, order, peak, ms in results:
        steps = len(path) - 1 if path else "-"
        opt = ("yes" if len(path) == best else "no") if path else "-"
        print(f"{name:<5}{'yes' if path else 'no':>7}{steps:>9}{len(order):>10}{peak:>14}{ms:>9.3f}{opt:>9}")
    print()


if __name__ == "__main__":
    main()
