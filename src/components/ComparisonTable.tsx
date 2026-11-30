import { RefreshCw } from 'lucide-react';
import { formatDuration } from '../algorithms/runner';
import { ALGORITHM_INFO } from '../data/algorithmInfo';
import type { BenchmarkEntry } from '../types/maze';

interface ComparisonTableProps {
  entries: BenchmarkEntry[];
  onRerunBenchmark: () => void;
}

export function ComparisonTable({
  entries,
  onRerunBenchmark,
}: ComparisonTableProps) {
  const solvableEntries = entries.filter((e) => e.found);
  const minPathLength =
    solvableEntries.length > 0
      ? Math.min(...solvableEntries.map((e) => e.pathLength))
      : null;
  const minExplored = Math.min(...entries.map((e) => e.exploredCount));
  const minTime = Math.min(...entries.map((e) => e.avgTimeMs));

  const maxExplored = Math.max(1, ...entries.map((e) => e.exploredCount));
  const maxPath = Math.max(
    1,
    ...entries.map((e) => (e.found ? e.pathLength : 0))
  );

  const barColors: Record<BenchmarkEntry['algorithm'], string> = {
    bfs: 'bg-sky-500',
    dfs: 'bg-violet-500',
    astar: 'bg-amber-500',
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Statistical Performance Comparison
          </h2>
          <p className="text-xs text-slate-500">
            Pure headless execution averaged over {entries[0]?.iterations ?? 100}{' '}
            runs (excluding animation rendering overhead).
          </p>
        </div>

        <button
          type="button"
          onClick={onRerunBenchmark}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:self-auto"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Re-run Benchmark
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <th className="px-3.5 py-2.5 font-semibold">Algorithm</th>
              <th className="px-3.5 py-2.5 font-semibold">Path Found</th>
              <th className="px-3.5 py-2.5 font-semibold">Path Length</th>
              <th className="px-3.5 py-2.5 font-semibold">Explored Nodes</th>
              <th className="px-3.5 py-2.5 font-semibold">Peak Frontier</th>
              <th className="px-3.5 py-2.5 font-semibold">
                Avg Execution Time
              </th>
              <th className="px-3.5 py-2.5 font-semibold">Optimality</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {entries.map((entry) => {
              const info = ALGORITHM_INFO[entry.algorithm];
              const isShortest =
                entry.found &&
                minPathLength !== null &&
                entry.pathLength === minPathLength;
              const isFewestExplored = entry.exploredCount === minExplored;
              const isFastest = entry.avgTimeMs === minTime;

              return (
                <tr key={entry.algorithm} className="hover:bg-slate-50/70">
                  <td className="px-3.5 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${info.accentBadgeClass}`}
                      >
                        {info.shortName}
                      </span>
                      <span className="font-medium text-slate-900">
                        {info.name}
                      </span>
                    </div>
                  </td>

                  <td className="px-3.5 py-3">
                    {entry.found ? (
                      <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                        Yes
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full bg-red-50 px-2 py-0.5 font-medium text-red-700">
                        No
                      </span>
                    )}
                  </td>

                  <td className="px-3.5 py-3 font-mono">
                    {entry.found ? (
                      <span
                        className={
                          isShortest
                            ? 'font-semibold text-emerald-700'
                            : 'text-slate-700'
                        }
                      >
                        {entry.pathLength} steps
                        {isShortest ? ' (Optimal)' : ''}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>

                  <td className="px-3.5 py-3 font-mono">
                    <span
                      className={
                        isFewestExplored
                          ? 'font-semibold text-emerald-700'
                          : 'text-slate-700'
                      }
                    >
                      {entry.exploredCount}
                      {isFewestExplored ? ' (Min)' : ''}
                    </span>
                  </td>

                  <td className="px-3.5 py-3 font-mono text-slate-700">
                    {entry.peakFrontier}
                  </td>

                  <td className="px-3.5 py-3 font-mono">
                    <span
                      className={
                        isFastest
                          ? 'font-semibold text-slate-900'
                          : 'text-slate-700'
                      }
                    >
                      {formatDuration(entry.avgTimeMs)}
                    </span>
                  </td>

                  <td className="px-3.5 py-3 text-slate-600">
                    {entry.guaranteedOptimal ? 'Guaranteed' : 'Not Guaranteed'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Compact Visual Comparison Bars */}
      <div className="mt-5 grid grid-cols-1 gap-5 border-t border-slate-100 pt-4 md:grid-cols-2">
        <div>
          <h3 className="mb-2.5 text-xs font-semibold text-slate-700">
            Explored Nodes (Lower is More Focused)
          </h3>
          <div className="space-y-2">
            {entries.map((entry) => {
              const pct = Math.round((entry.exploredCount / maxExplored) * 100);
              return (
                <div key={entry.algorithm} className="flex items-center gap-3">
                  <span className="w-10 text-xs font-semibold text-slate-700">
                    {ALGORITHM_INFO[entry.algorithm].shortName}
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${barColors[entry.algorithm]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-12 text-right font-mono text-xs text-slate-700">
                    {entry.exploredCount}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="mb-2.5 text-xs font-semibold text-slate-700">
            Path Length (Lower is Shorter)
          </h3>
          <div className="space-y-2">
            {entries.map((entry) => {
              const pct = entry.found
                ? Math.round((entry.pathLength / maxPath) * 100)
                : 0;
              return (
                <div key={entry.algorithm} className="flex items-center gap-3">
                  <span className="w-10 text-xs font-semibold text-slate-700">
                    {ALGORITHM_INFO[entry.algorithm].shortName}
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${barColors[entry.algorithm]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-12 text-right font-mono text-xs text-slate-700">
                    {entry.found ? entry.pathLength : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
