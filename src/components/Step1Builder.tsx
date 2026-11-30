import {
  ArrowRight,
  Eraser,
  Flag,
  Grid3X3,
  Layers,
  MapPin,
  Shuffle,
  Square,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  generateProceduralMaze,
  generateRandomObstacles,
} from '../maze/generators';
import { clearWalls, countWalls } from '../maze/gridUtils';
import { PRESET_MAZES, buildPresetMaze } from '../maze/presets';
import type { CellType, Coord, MazeGrid, PresetId } from '../types/maze';
import { MazeCanvas } from './MazeCanvas';
import { MazeLegend } from './MazeLegend';

type GenerationTab = 'presets' | 'procedural' | 'random';

const GRID_SIZES = [15, 21, 31] as const;

interface Step1BuilderProps {
  grid: MazeGrid;
  onGridChange: (nextGrid: MazeGrid) => void;
  onProceedToVisualize: () => void;
}

export function Step1Builder({
  grid,
  onGridChange,
  onProceedToVisualize,
}: Step1BuilderProps) {
  const [genTab, setGenTab] = useState<GenerationTab>('presets');
  const [selectedPreset, setSelectedPreset] =
    useState<PresetId>('concave-trap');
  const [braidPercent, setBraidPercent] = useState<number>(15);
  const [densityPercent, setDensityPercent] = useState<number>(30);
  const [activeTool, setActiveTool] = useState<CellType>('wall');
  const [hoveredCoord, setHoveredCoord] = useState<Coord | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if (key === 'w') setActiveTool('wall');
      else if (key === 'p') setActiveTool('path');
      else if (key === 's') setActiveTool('start');
      else if (key === 'g') setActiveTool('goal');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSizeChange = (size: number) => {
    if (size === grid.rows && size === grid.cols) return;
    if (genTab === 'presets') {
      onGridChange(buildPresetMaze(selectedPreset, size, size));
    } else if (genTab === 'procedural') {
      onGridChange(generateProceduralMaze(size, size, braidPercent / 100));
    } else {
      onGridChange(generateRandomObstacles(size, size, densityPercent / 100));
    }
  };

  const handleSelectPreset = (presetId: PresetId) => {
    setSelectedPreset(presetId);
    onGridChange(buildPresetMaze(presetId, grid.rows, grid.cols));
  };

  const handleGenerateProcedural = () => {
    onGridChange(
      generateProceduralMaze(grid.rows, grid.cols, braidPercent / 100)
    );
  };

  const handleGenerateRandom = () => {
    onGridChange(
      generateRandomObstacles(grid.rows, grid.cols, densityPercent / 100)
    );
  };

  const wallCount = countWalls(grid);

  const tools: Array<{
    type: CellType;
    label: string;
    shortcut: string;
    icon: typeof Square;
    activeClass: string;
  }> = [
    {
      type: 'wall',
      label: 'Wall',
      shortcut: 'W',
      icon: Square,
      activeClass: 'border-slate-900 bg-slate-900 text-white',
    },
    {
      type: 'path',
      label: 'Path',
      shortcut: 'P',
      icon: Eraser,
      activeClass: 'border-slate-900 bg-slate-100 text-slate-900',
    },
    {
      type: 'start',
      label: 'Start',
      shortcut: 'S',
      icon: MapPin,
      activeClass: 'border-emerald-700 bg-emerald-600 text-white',
    },
    {
      type: 'goal',
      label: 'Goal',
      shortcut: 'G',
      icon: Flag,
      activeClass: 'border-red-700 bg-red-600 text-white',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Controls Panel */}
      <aside className="flex flex-col gap-5 lg:col-span-5">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              1. Grid Dimensions
            </h2>
            <span className="font-mono text-xs text-slate-500">
              {grid.rows} × {grid.cols}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {GRID_SIZES.map((size) => {
              const selected = grid.rows === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleSizeChange(size)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    selected
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {size} × {size}
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-3 text-sm font-semibold text-slate-900">
            2. Maze Generation
          </h2>

          <div className="mb-4 grid grid-cols-3 rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'presets', label: 'Fixed Presets', icon: Layers },
                { id: 'procedural', label: 'Procedural', icon: Grid3X3 },
                { id: 'random', label: 'Random', icon: Shuffle },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = genTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setGenTab(tab.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {genTab === 'presets' && (
            <div className="flex flex-col gap-2">
              {PRESET_MAZES.map((preset) => {
                const isSelected = selectedPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`rounded-lg border p-3 text-left transition-colors ${
                      isSelected
                        ? 'border-slate-900 bg-slate-50'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-900">
                        {preset.name}
                      </span>
                      {isSelected && (
                        <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-medium text-white">
                          Loaded
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {preset.description}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {genTab === 'procedural' && (
            <div className="space-y-3">
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label
                    htmlFor="braid-slider"
                    className="font-medium text-slate-700"
                  >
                    Loop / Braid Factor
                  </label>
                  <span className="font-mono font-semibold text-slate-900">
                    {braidPercent}%
                  </span>
                </div>
                <input
                  id="braid-slider"
                  type="range"
                  min={0}
                  max={40}
                  step={5}
                  value={braidPercent}
                  onChange={(e) => setBraidPercent(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-slate-900"
                />
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  Recursive Backtracker generator. <strong>0%</strong> creates a
                  single-solution spanning tree; <strong>&gt;0%</strong> opens
                  loops so BFS, DFS, and A* yield distinct path lengths.
                </p>
              </div>
              <button
                type="button"
                onClick={handleGenerateProcedural}
                className="w-full rounded-lg border border-slate-900 bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
              >
                Generate Procedural Maze
              </button>
            </div>
          )}

          {genTab === 'random' && (
            <div className="space-y-3">
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label
                    htmlFor="density-slider"
                    className="font-medium text-slate-700"
                  >
                    Obstacle Density
                  </label>
                  <span className="font-mono font-semibold text-slate-900">
                    {densityPercent}%
                  </span>
                </div>
                <input
                  id="density-slider"
                  type="range"
                  min={10}
                  max={45}
                  step={5}
                  value={densityPercent}
                  onChange={(e) => setDensityPercent(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-slate-900"
                />
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  Scatters random walls across the grid while automatically
                  verifying solvability with BFS.
                </p>
              </div>
              <button
                type="button"
                onClick={handleGenerateRandom}
                className="w-full rounded-lg border border-slate-900 bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
              >
                Generate Random Obstacles
              </button>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              3. Edit Maze Cells
            </h2>
            <button
              type="button"
              onClick={() => onGridChange(clearWalls(grid))}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Walls
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {tools.map((tool) => {
              const Icon = tool.icon;
              const isSelected = activeTool === tool.type;
              return (
                <button
                  key={tool.type}
                  type="button"
                  onClick={() => setActiveTool(tool.type)}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    isSelected
                      ? tool.activeClass
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5" />
                    {tool.label}
                  </span>
                  <kbd
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      isSelected
                        ? 'bg-black/15 text-current'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {tool.shortcut}
                  </kbd>
                </button>
              );
            })}
          </div>
        </section>

        <button
          type="button"
          onClick={onProceedToVisualize}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
        >
          Proceed to Visualize &amp; Compare
          <ArrowRight className="h-4 w-4" />
        </button>
      </aside>

      {/* Right Interactive Grid Canvas */}
      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              Grid:{' '}
              <strong className="font-mono text-slate-900">
                {grid.rows}×{grid.cols}
              </strong>
            </span>
            <span>
              Walls:{' '}
              <strong className="font-mono text-slate-900">{wallCount}</strong>
            </span>
            <span>
              Start:{' '}
              <strong className="font-mono text-emerald-700">
                ({grid.start.row}, {grid.start.col})
              </strong>
            </span>
            <span>
              Goal:{' '}
              <strong className="font-mono text-red-700">
                ({grid.goal.row}, {grid.goal.col})
              </strong>
            </span>
          </div>

          <span className="font-mono text-xs text-slate-500">
            {hoveredCoord
              ? `Cell (${hoveredCoord.row}, ${hoveredCoord.col})`
              : 'Hover grid'}
          </span>
        </div>

        <div className="flex flex-1 items-center justify-center py-1">
          <MazeCanvas
            grid={grid}
            maxWidth={560}
            interactive
            activeTool={activeTool}
            onGridChange={onGridChange}
            onHoverCell={setHoveredCoord}
          />
        </div>

        <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <MazeLegend showSearchStates={false} />
          <p className="text-xs text-slate-500">
            Click &amp; drag to draw walls or paths. Click to relocate Start or
            Goal.
          </p>
        </div>
      </section>
    </div>
  );
}
