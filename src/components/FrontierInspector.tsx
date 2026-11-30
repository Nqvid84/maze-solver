import { ALGORITHM_INFO } from '../data/algorithmInfo';
import type { AlgorithmId, AlgorithmRunResult } from '../types/maze';

interface FrontierInspectorProps {
  algorithm: AlgorithmId;
  result: AlgorithmRunResult;
  stepIndex: number;
}

export function FrontierInspector({
  algorithm,
  result,
  stepIndex,
}: FrontierInspectorProps) {
  const info = ALGORITHM_INFO[algorithm];
  const totalSteps = result.steps.length;
  const activeStep =
    stepIndex > 0 ? result.steps[Math.min(stepIndex - 1, totalSteps - 1)] : null;
  const isFinished = stepIndex >= totalSteps;

  let statusLabel = 'Ready';
  let statusClass = 'bg-slate-100 text-slate-700';

  if (isFinished) {
    if (result.found) {
      statusLabel = `Path Found (${result.pathLength} steps)`;
      statusClass = 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    } else {
      statusLabel = 'No Path Found';
      statusClass = 'bg-red-50 text-red-700 border border-red-200';
    }
  } else if (stepIndex > 0) {
    statusLabel = 'Exploring...';
    statusClass = 'bg-amber-50 text-amber-800 border border-amber-200';
  }

  const exploredNow = activeStep ? activeStep.exploredCount : 0;
  const frontierNow = activeStep ? activeStep.frontierSize : 1;
  const pathLengthDisplay = isFinished
    ? result.found
      ? `${result.pathLength}`
      : '—'
    : '—';

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-slate-900">
              {info.name}
            </h3>
            <span
              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${info.accentBadgeClass}`}
            >
              {info.shortName}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Data Structure: {info.dataStructure}
          </p>
        </div>

        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusClass}`}
        >
          {statusLabel}
        </span>
      </div>

      {/* Live Numeric Metrics */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-lg bg-slate-50 p-2.5">
          <div className="text-[11px] font-medium text-slate-500">Step</div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-slate-900">
            {stepIndex} / {totalSteps}
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 p-2.5">
          <div className="text-[11px] font-medium text-slate-500">
            Explored Nodes
          </div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-slate-900">
            {exploredNow}
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 p-2.5">
          <div className="text-[11px] font-medium text-slate-500">
            Frontier Size
          </div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-slate-900">
            {frontierNow}
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 p-2.5">
          <div className="text-[11px] font-medium text-slate-500">
            Path Length
          </div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-slate-900">
            {pathLengthDisplay}
          </div>
        </div>
      </div>

      {/* A* Current Evaluation Breakdown */}
      {algorithm === 'astar' && (
        <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3">
          <div className="text-xs font-semibold text-amber-900">
            Current Node Evaluation
          </div>
          {activeStep?.currentScores ? (
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-amber-900">
              <span>
                ({activeStep.current.row}, {activeStep.current.col})
              </span>
              <span>
                f = {activeStep.currentScores.g} + {activeStep.currentScores.h}{' '}
                = <strong>{activeStep.currentScores.f}</strong>
              </span>
            </div>
          ) : (
            <p className="mt-1 text-xs text-amber-800">
              f(n) = g(n) + h(n) (Manhattan distance to Goal)
            </p>
          )}
        </div>
      )}

      {/* Frontier Preview */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h4 className="text-xs font-semibold text-slate-800">
            Frontier Peek ({info.dataStructure})
          </h4>
          <span className="text-[11px] text-slate-400">Next up to 12</span>
        </div>

        {activeStep && activeStep.frontierPreview.length > 0 ? (
          <div className="max-h-52 space-y-1 overflow-y-auto pr-1">
            {activeStep.frontierPreview.map((item, idx) => (
              <div
                key={`${item.coord.row}-${item.coord.col}-${idx}`}
                className="flex items-center justify-between rounded-md border border-slate-100 bg-slate-50/80 px-2.5 py-1.5 font-mono text-xs"
              >
                <span className="text-slate-700">
                  #{idx + 1}{' '}
                  <strong className="text-slate-900">
                    ({item.coord.row}, {item.coord.col})
                  </strong>
                </span>
                {item.f !== undefined ? (
                  <span className="text-[11px] text-slate-600">
                    g={item.g} h={item.h}{' '}
                    <strong className="text-amber-700">f={item.f}</strong>
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-400">queued</span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-400">
            {stepIndex === 0
              ? 'Press Play or Step to inspect the active frontier.'
              : 'Frontier is empty.'}
          </div>
        )}
      </div>
    </div>
  );
}
