import { ArrowLeft, Columns3, Eye } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ALGORITHM_ORDER,
  compareAllAlgorithms,
  materializeStepState,
  runAlgorithm,
} from '../algorithms/runner';
import { ALGORITHM_INFO } from '../data/algorithmInfo';
import type {
  AlgorithmId,
  AlgorithmRunResult,
  MazeGrid,
} from '../types/maze';
import { AlgorithmInfoCards } from './AlgorithmInfoCards';
import { ComparisonTable } from './ComparisonTable';
import { FrontierInspector } from './FrontierInspector';
import { MazeCanvas } from './MazeCanvas';
import { MazeLegend } from './MazeLegend';
import { PlaybackControls, SPEED_OPTIONS } from './PlaybackControls';

type ViewMode = 'single' | 'race';

interface Step2VisualizerProps {
  grid: MazeGrid;
  onBackToEditor: () => void;
}

export function Step2Visualizer({
  grid,
  onBackToEditor,
}: Step2VisualizerProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('single');
  const [selectedAlgo, setSelectedAlgo] = useState<AlgorithmId>('bfs');
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedIndex, setSpeedIndex] = useState<number>(2);
  const [benchmarkNonce, setBenchmarkNonce] = useState<number>(0);

  const traces = useMemo<Record<AlgorithmId, AlgorithmRunResult>>(() => {
    return {
      bfs: runAlgorithm(grid, 'bfs', true),
      dfs: runAlgorithm(grid, 'dfs', true),
      astar: runAlgorithm(grid, 'astar', true),
    };
  }, [grid]);

  const benchmarkEntries = useMemo(() => {
    void benchmarkNonce;
    return compareAllAlgorithms(grid, 100);
  }, [grid, benchmarkNonce]);

  const totalSteps =
    viewMode === 'single'
      ? traces[selectedAlgo].steps.length
      : Math.max(
          traces.bfs.steps.length,
          traces.dfs.steps.length,
          traces.astar.steps.length
        );

  // Reset playback when grid changes
  useEffect(() => {
    setIsPlaying(false);
    setStepIndex(0);
  }, [grid]);

  // Animation loop
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const carryRef = useRef<number>(0);

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const stepsPerSec = SPEED_OPTIONS[speedIndex].stepsPerSec;
    lastTimeRef.current = performance.now();
    carryRef.current = 0;

    const tick = (now: number) => {
      const dtSec = Math.min(0.1, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;
      carryRef.current += dtSec * stepsPerSec;

      const delta = Math.floor(carryRef.current);
      if (delta >= 1) {
        carryRef.current -= delta;
        setStepIndex((prev) => {
          const next = prev + delta;
          if (next >= totalSteps) {
            setIsPlaying(false);
            return totalSteps;
          }
          return next;
        });
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying, speedIndex, totalSteps]);

  const handleChangeViewMode = (mode: ViewMode) => {
    setIsPlaying(false);
    setStepIndex(0);
    setViewMode(mode);
  };

  const handleSelectAlgorithm = (algo: AlgorithmId) => {
    setIsPlaying(false);
    setStepIndex(0);
    setSelectedAlgo(algo);
  };

  const handleTogglePlay = () => {
    if (totalSteps === 0) return;
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (stepIndex >= totalSteps) {
        setStepIndex(0);
      }
      setIsPlaying(true);
    }
  };

  const handleStepBack = () => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.min(totalSteps, prev + 1));
  };

  const handleSkipToEnd = () => {
    setIsPlaying(false);
    setStepIndex(totalSteps);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setStepIndex(0);
  };

  const handleSeek = (step: number) => {
    setIsPlaying(false);
    setStepIndex(Math.max(0, Math.min(totalSteps, step)));
  };

  const activeResult = traces[selectedAlgo];
  const singleCellStates = useMemo(
    () =>
      viewMode === 'single'
        ? materializeStepState(grid, activeResult, stepIndex)
        : undefined,
    [viewMode, grid, activeResult, stepIndex]
  );

  const raceCellStates = useMemo(() => {
    if (viewMode !== 'race') return null;
    return {
      bfs: materializeStepState(grid, traces.bfs, stepIndex),
      dfs: materializeStepState(grid, traces.dfs, stepIndex),
      astar: materializeStepState(grid, traces.astar, stepIndex),
    };
  }, [viewMode, grid, traces, stepIndex]);

  return (
    <div className="flex flex-col gap-6">
      {/* Top Action & View Mode Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => {
            setIsPlaying(false);
            onBackToEditor();
          }}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Maze Editor
        </button>

        <div className="flex flex-wrap items-center gap-3">
          {viewMode === 'single' && (
            <div className="flex items-center rounded-lg border border-slate-200 bg-white p-1 shadow-xs">
              {ALGORITHM_ORDER.map((algo) => {
                const selected = selectedAlgo === algo;
                return (
                  <button
                    key={algo}
                    type="button"
                    onClick={() => handleSelectAlgorithm(algo)}
                    className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                      selected
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {ALGORITHM_INFO[algo].shortName}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center rounded-lg border border-slate-200 bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => handleChangeViewMode('single')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                viewMode === 'single'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Single Algorithm
            </button>
            <button
              type="button"
              onClick={() => handleChangeViewMode('race')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                viewMode === 'race'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" />
              Compare All (Race)
            </button>
          </div>
        </div>
      </div>

      {/* Shared Playback Controls */}
      <PlaybackControls
        currentStep={stepIndex}
        totalSteps={totalSteps}
        isPlaying={isPlaying}
        speedIndex={speedIndex}
        onTogglePlay={handleTogglePlay}
        onStepBack={handleStepBack}
        onStepForward={handleStepForward}
        onSkipToEnd={handleSkipToEnd}
        onReset={handleReset}
        onSeek={handleSeek}
        onChangeSpeed={setSpeedIndex}
      />

      {/* Visualizer Content */}
      {viewMode === 'single' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-xs text-slate-600">
              <span>
                Visualizing:{' '}
                <strong className="text-slate-900">
                  {ALGORITHM_INFO[selectedAlgo].name}
                </strong>
              </span>
              <span className="font-mono text-slate-500">
                {grid.rows}×{grid.cols}
              </span>
            </div>

            <div className="flex flex-1 items-center justify-center py-1">
              <MazeCanvas
                grid={grid}
                maxWidth={540}
                cellStates={singleCellStates}
                solutionPath={activeResult.path}
                showPathLine={
                  stepIndex >= activeResult.steps.length && activeResult.found
                }
              />
            </div>

            <div className="border-t border-slate-100 pt-3">
              <MazeLegend showSearchStates />
            </div>
          </section>

          <div className="lg:col-span-5">
            <FrontierInspector
              algorithm={selectedAlgo}
              result={activeResult}
              stepIndex={stepIndex}
            />
          </div>
        </div>
      ) : (
        <section className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {ALGORITHM_ORDER.map((algo) => {
              const res = traces[algo];
              const info = ALGORITHM_INFO[algo];
              const algoTotal = res.steps.length;
              const localStep = Math.min(stepIndex, algoTotal);
              const isDone = localStep >= algoTotal;
              const activeStepData =
                localStep > 0 ? res.steps[localStep - 1] : null;
              const exploredNow = activeStepData
                ? activeStepData.exploredCount
                : 0;
              const frontierNow = activeStepData
                ? activeStepData.frontierSize
                : 1;

              return (
                <div
                  key={algo}
                  className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded border px-2 py-0.5 text-xs font-semibold ${info.accentBadgeClass}`}
                      >
                        {info.shortName}
                      </span>
                      <span className="text-xs font-semibold text-slate-900">
                        {info.name}
                      </span>
                    </div>
                    {isDone ? (
                      res.found ? (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                          Solved
                        </span>
                      ) : (
                        <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700">
                          No Path
                        </span>
                      )
                    ) : (
                      <span className="font-mono text-[11px] text-slate-500">
                        {localStep}/{algoTotal}
                      </span>
                    )}
                  </div>

                  <MazeCanvas
                    grid={grid}
                    maxWidth={340}
                    cellStates={raceCellStates?.[algo]}
                    solutionPath={res.path}
                    showPathLine={isDone && res.found}
                  />

                  <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-2.5 text-center">
                    <div>
                      <div className="text-[10px] font-medium text-slate-500">
                        Explored
                      </div>
                      <div className="font-mono text-xs font-semibold text-slate-900">
                        {exploredNow}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-medium text-slate-500">
                        Frontier
                      </div>
                      <div className="font-mono text-xs font-semibold text-slate-900">
                        {frontierNow}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-medium text-slate-500">
                        Path Len
                      </div>
                      <div className="font-mono text-xs font-semibold text-slate-900">
                        {isDone ? (res.found ? res.pathLength : '—') : '—'}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
            <MazeLegend showSearchStates />
          </div>
        </section>
      )}

      {/* Statistical Comparison Table */}
      <ComparisonTable
        entries={benchmarkEntries}
        onRerunBenchmark={() => setBenchmarkNonce((n) => n + 1)}
      />

      {/* Educational Algorithm Reference Cards */}
      <AlgorithmInfoCards />
    </div>
  );
}
