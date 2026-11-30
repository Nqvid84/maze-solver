import { useEffect, useRef, useState } from 'react';
import { setCell } from '../maze/gridUtils';
import {
  CELL_STATE,
  type CellType,
  type Coord,
  type MazeGrid,
} from '../types/maze';

interface MazeCanvasProps {
  grid: MazeGrid;
  maxWidth?: number;
  interactive?: boolean;
  activeTool?: CellType;
  onGridChange?: (nextGrid: MazeGrid) => void;
  onHoverCell?: (coord: Coord | null) => void;
  cellStates?: Uint8Array;
  solutionPath?: Coord[];
  showPathLine?: boolean;
}

const COLORS = {
  path: '#ffffff',
  wall: '#1e293b',
  start: '#059669',
  goal: '#dc2626',
  frontier: '#38bdf8',
  visited: '#c7d2fe',
  current: '#f59e0b',
  solutionFill: '#fde68a',
  solutionLine: '#d97706',
  gridLine: '#e2e8f0',
  hoverRing: '#0f172a',
};

function traceBresenham(a: Coord, b: Coord): Coord[] {
  const points: Coord[] = [];
  let r0 = a.row;
  let c0 = a.col;
  const r1 = b.row;
  const c1 = b.col;

  const dr = Math.abs(r1 - r0);
  const dc = Math.abs(c1 - c0);
  const sr = r0 < r1 ? 1 : -1;
  const sc = c0 < c1 ? 1 : -1;
  let err = dr - dc;

  while (true) {
    points.push({ row: r0, col: c0 });
    if (r0 === r1 && c0 === c1) break;
    const e2 = 2 * err;
    if (e2 > -dc) {
      err -= dc;
      r0 += sr;
    }
    if (e2 < dr) {
      err += dr;
      c0 += sc;
    }
  }
  return points;
}

export function MazeCanvas({
  grid,
  maxWidth = 540,
  interactive = false,
  activeTool = 'wall',
  onGridChange,
  onHoverCell,
  cellStates,
  solutionPath,
  showPathLine = false,
}: MazeCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [canvasPx, setCanvasPx] = useState<number>(maxWidth);
  const [hovered, setHovered] = useState<Coord | null>(null);

  const isDrawingRef = useRef(false);
  const lastPaintedRef = useRef<Coord | null>(null);
  const latestGridRef = useRef(grid);
  latestGridRef.current = grid;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const available = el.clientWidth;
      if (available > 0) {
        setCanvasPx(Math.min(maxWidth, Math.floor(available)));
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [maxWidth]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || canvasPx <= 0) return;

    const dpr = window.devicePixelRatio || 1;
    const size = canvasPx;
    const heightPx = Math.round((size * grid.rows) / grid.cols);

    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(heightPx * dpr);
    canvas.style.width = `${size}px`;
    canvas.style.height = `${heightPx}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, heightPx);

    const cellW = size / grid.cols;
    const cellH = heightPx / grid.rows;

    // 1. Draw cells
    for (let r = 0; r < grid.rows; r++) {
      for (let c = 0; c < grid.cols; c++) {
        const cellType = grid.cells[r][c];
        let fill = COLORS.path;

        if (cellType === 'wall') {
          fill = COLORS.wall;
        } else if (cellStates) {
          const state = cellStates[r * grid.cols + c];
          if (state === CELL_STATE.FRONTIER) fill = COLORS.frontier;
          else if (state === CELL_STATE.VISITED) fill = COLORS.visited;
          else if (state === CELL_STATE.CURRENT) fill = COLORS.current;
          else if (state === CELL_STATE.PATH) fill = COLORS.solutionFill;
        }

        const x = c * cellW;
        const y = r * cellH;
        ctx.fillStyle = fill;
        ctx.fillRect(x, y, Math.ceil(cellW), Math.ceil(cellH));
      }
    }

    // 2. Grid lines
    ctx.strokeStyle = COLORS.gridLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let c = 0; c <= grid.cols; c++) {
      const x = Math.round(c * cellW) + 0.5;
      ctx.moveTo(x, 0);
      ctx.lineTo(x, heightPx);
    }
    for (let r = 0; r <= grid.rows; r++) {
      const y = Math.round(r * cellH) + 0.5;
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
    }
    ctx.stroke();

    // 3. Solution path polyline
    if (showPathLine && solutionPath && solutionPath.length > 1) {
      ctx.save();
      ctx.strokeStyle = COLORS.solutionLine;
      ctx.lineWidth = Math.max(2, Math.min(cellW, cellH) * 0.28);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      solutionPath.forEach((pt, idx) => {
        const cx = (pt.col + 0.5) * cellW;
        const cy = (pt.row + 0.5) * cellH;
        if (idx === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      });
      ctx.stroke();
      ctx.restore();
    }

    // 4. Start & Goal markers on top
    const drawMarker = (coord: Coord, bg: string, letter: string) => {
      const x = coord.col * cellW;
      const y = coord.row * cellH;
      const pad = Math.max(1, Math.min(cellW, cellH) * 0.08);

      ctx.fillStyle = bg;
      ctx.fillRect(x + pad, y + pad, cellW - pad * 2, cellH - pad * 2);

      const fontSize = Math.max(9, Math.floor(Math.min(cellW, cellH) * 0.58));
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(letter, x + cellW / 2, y + cellH / 2 + 0.5);
    };

    drawMarker(grid.start, COLORS.start, 'S');
    drawMarker(grid.goal, COLORS.goal, 'G');

    // 5. Interactive hover indicator
    if (interactive && hovered) {
      const x = hovered.col * cellW;
      const y = hovered.row * cellH;
      ctx.strokeStyle = COLORS.hoverRing;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, cellW - 2, cellH - 2);
    }
  }, [
    grid,
    canvasPx,
    cellStates,
    solutionPath,
    showPathLine,
    interactive,
    hovered,
  ]);

  const getCoordFromEvent = (
    e: React.PointerEvent<HTMLCanvasElement>
  ): Coord | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    const col = Math.floor((relX / rect.width) * grid.cols);
    const row = Math.floor((relY / rect.height) * grid.rows);
    if (row < 0 || row >= grid.rows || col < 0 || col >= grid.cols) {
      return null;
    }
    return { row, col };
  };

  const applyPaintSegment = (from: Coord, to: Coord) => {
    if (!onGridChange) return;
    let next = latestGridRef.current;

    if (activeTool === 'start' || activeTool === 'goal') {
      next = setCell(next, to.row, to.col, activeTool);
    } else {
      const points = traceBresenham(from, to);
      for (const pt of points) {
        next = setCell(next, pt.row, pt.col, activeTool);
      }
    }

    if (next !== latestGridRef.current) {
      latestGridRef.current = next;
      onGridChange(next);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const coord = getCoordFromEvent(e);
    if (!coord) return;

    isDrawingRef.current = true;
    lastPaintedRef.current = coord;
    applyPaintSegment(coord, coord);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    const coord = getCoordFromEvent(e);
    setHovered(coord);
    onHoverCell?.(coord);

    if (isDrawingRef.current && coord) {
      const prev = lastPaintedRef.current ?? coord;
      applyPaintSegment(prev, coord);
      lastPaintedRef.current = coord;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    isDrawingRef.current = false;
    lastPaintedRef.current = null;
  };

  const handlePointerLeave = () => {
    if (!interactive) return;
    setHovered(null);
    onHoverCell?.(null);
  };

  return (
    <div ref={containerRef} className="flex w-full justify-center">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        className={`rounded-lg border border-slate-300 bg-white shadow-xs select-none ${
          interactive ? 'cursor-crosshair touch-none' : ''
        }`}
      />
    </div>
  );
}
