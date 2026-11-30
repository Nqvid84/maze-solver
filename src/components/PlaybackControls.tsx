import {
  FastForward,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';

export interface SpeedOption {
  label: string;
  stepsPerSec: number;
}

export const SPEED_OPTIONS: readonly SpeedOption[] = [
  { label: '1×', stepsPerSec: 6 },
  { label: '3×', stepsPerSec: 18 },
  { label: '8×', stepsPerSec: 45 },
  { label: '20×', stepsPerSec: 120 },
  { label: 'Max', stepsPerSec: 360 },
] as const;

interface PlaybackControlsProps {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  speedIndex: number;
  onTogglePlay: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onSkipToEnd: () => void;
  onReset: () => void;
  onSeek: (step: number) => void;
  onChangeSpeed: (index: number) => void;
}

export function PlaybackControls({
  currentStep,
  totalSteps,
  isPlaying,
  speedIndex,
  onTogglePlay,
  onStepBack,
  onStepForward,
  onSkipToEnd,
  onReset,
  onSeek,
  onChangeSpeed,
}: PlaybackControlsProps) {
  const atStart = currentStep <= 0;
  const atEnd = currentStep >= totalSteps;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onTogglePlay}
          disabled={totalSteps === 0}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isPlaying ? (
            <>
              <Pause className="h-3.5 w-3.5" />
              Pause
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              {atEnd ? 'Replay' : 'Play'}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onStepBack}
          disabled={atStart}
          title="Step Back"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <SkipBack className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Back</span>
        </button>

        <button
          type="button"
          onClick={onStepForward}
          disabled={atEnd}
          title="Step Forward"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="hidden md:inline">Step</span>
          <SkipForward className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onSkipToEnd}
          disabled={atEnd}
          title="Skip to End"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <FastForward className="h-3.5 w-3.5" />
          <span className="hidden md:inline">End</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          disabled={atStart && !isPlaying}
          title="Reset Visualization"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Reset</span>
        </button>
      </div>

      <div className="flex flex-1 items-center gap-3 sm:px-3">
        <input
          type="range"
          min={0}
          max={totalSteps}
          value={currentStep}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Search step scrubber"
          className="h-1.5 w-full cursor-pointer accent-slate-900"
        />
        <span className="shrink-0 font-mono text-xs text-slate-600">
          {currentStep}/{totalSteps}
        </span>
      </div>

      <div className="flex items-center gap-1">
        <span className="mr-1 text-xs font-medium text-slate-500">Speed:</span>
        {SPEED_OPTIONS.map((opt, idx) => (
          <button
            key={opt.label}
            type="button"
            onClick={() => onChangeSpeed(idx)}
            className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
              speedIndex === idx
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
